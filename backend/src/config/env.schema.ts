import { z } from 'zod';

/**
 * Environment contract for the API.
 *
 * Everything optional has a safe default so the demo boots with an empty
 * `.env`: the app degrades (no database, console mail) instead of crashing.
 * Secrets are only enforced when `NODE_ENV=production`, because a developer
 * should not need to generate real secrets to run the project locally.
 */

const emptyToUndefined = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const optionalString = z.preprocess(emptyToUndefined, z.string().trim().min(1).optional());
const optionalUrl = z.preprocess(emptyToUndefined, z.string().url().optional());

const integerWithDefault = (fallback: number, min = 0) =>
  z.preprocess(emptyToUndefined, z.coerce.number().int().min(min).default(fallback));

/** `.env` files store booleans as strings, and `z.coerce.boolean()` maps "false" to true. */
const booleanFlag = (fallback: boolean) =>
  z
    .preprocess(emptyToUndefined, z.string().default(String(fallback)))
    .transform((value) => value.toLowerCase() === 'true' || value === '1');

const secret = z.preprocess(emptyToUndefined, z.string().min(32).optional());

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: integerWithDefault(3001, 1),
    APP_VERSION: z.preprocess(emptyToUndefined, z.string().default('0.1.0')),
    DEMO_MODE: booleanFlag(true),

    // MongoDB is optional at boot (degraded mode) but required for the app to be useful.
    MONGODB_URI: optionalString,

    // Cloudinary stores tour photos. Optional locally: only an admin upload
    // fails (with an actionable message) when these are missing.
    CLOUDINARY_CLOUD_NAME: optionalString,
    CLOUDINARY_API_KEY: optionalString,
    CLOUDINARY_API_SECRET: optionalString,

    JWT_ACCESS_SECRET: secret,
    JWT_REFRESH_SECRET: secret,
    JWT_ACCESS_TTL: z.preprocess(emptyToUndefined, z.string().default('15m')),
    JWT_REFRESH_TTL: z.preprocess(emptyToUndefined, z.string().default('7d')),

    FRONTEND_URL: z.preprocess(emptyToUndefined, z.string().url().default('http://localhost:5173')),
    CORS_ORIGIN: z.preprocess(emptyToUndefined, z.string().default('http://localhost:5173')),

    MAIL_PROVIDER: z.preprocess(
      emptyToUndefined,
      z.enum(['console', 'ethereal', 'brevo']).default('console'),
    ),
    MAIL_FROM: z.preprocess(
      emptyToUndefined,
      z.string().default('Pura Vida Tours <no-reply@localhost>'),
    ),
    MAIL_API_KEY: optionalString,
    MAIL_DAILY_LIMIT_PER_RECIPIENT: integerWithDefault(3, 1),
    MAIL_MIN_INTERVAL_SECONDS: integerWithDefault(60, 0),

    WEATHER_BASE_URL: z.preprocess(
      emptyToUndefined,
      z.string().url().default('https://api.open-meteo.com/v1/forecast'),
    ),
    EXCHANGE_RATE_BASE_URL: z.preprocess(
      emptyToUndefined,
      z.string().url().default('https://open.er-api.com/v6/latest/USD'),
    ),
    EXCHANGE_RATE_FALLBACK_CRC: z.preprocess(
      emptyToUndefined,
      z.coerce.number().positive().default(515),
    ),

    BOOKING_TTL_HOURS: integerWithDefault(24, 1),
    CRON_TOKEN: optionalString,

    THROTTLE_TTL_MS: integerWithDefault(60_000, 1_000),
    THROTTLE_LIMIT: integerWithDefault(20, 1),

    TURNSTILE_SECRET_KEY: optionalString,
    SENTRY_DSN: optionalUrl,
    LOG_LEVEL: z.preprocess(
      emptyToUndefined,
      z.enum(['error', 'warn', 'info', 'debug']).default('info'),
    ),
  })
  .superRefine((value, ctx) => {
    if (value.NODE_ENV !== 'production') {
      return;
    }
    for (const [key, secretValue] of [
      ['JWT_ACCESS_SECRET', value.JWT_ACCESS_SECRET],
      ['JWT_REFRESH_SECRET', value.JWT_REFRESH_SECRET],
    ] as const) {
      if (!secretValue) {
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: `${key} is required in production (min 32 characters).`,
        });
      }
    }
    if (!value.MONGODB_URI) {
      ctx.addIssue({
        code: 'custom',
        path: ['MONGODB_URI'],
        message: 'MONGODB_URI is required in production: the demo has no persistence without it.',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

export type EnvRequirement = 'required' | 'production' | 'optional';

export interface EnvCatalogEntry {
  name: keyof Env;
  requirement: EnvRequirement;
  purpose: string;
  source: string;
}

/**
 * Human-readable metadata consumed by `npm run check:env`. Kept next to the
 * schema so a new variable cannot be added without explaining where it comes from.
 */
export const ENV_CATALOG: readonly EnvCatalogEntry[] = [
  {
    name: 'MONGODB_URI',
    requirement: 'required',
    purpose: 'Persistence for tours, bookings, reviews and audit logs',
    source: 'MongoDB Atlas → Cluster → Connect → Drivers (https://cloud.mongodb.com)',
  },
  {
    name: 'CLOUDINARY_CLOUD_NAME',
    requirement: 'optional',
    purpose: 'Cloudinary cloud that stores the tour gallery photos',
    source: 'Cloudinary Console -> Dashboard -> Cloud name (https://console.cloudinary.com)',
  },
  {
    name: 'CLOUDINARY_API_KEY',
    requirement: 'optional',
    purpose: 'Server-side uploads/deletes of tour photos',
    source: 'Cloudinary Console -> Dashboard -> API Key',
  },
  {
    name: 'CLOUDINARY_API_SECRET',
    requirement: 'optional',
    purpose: 'Signs Cloudinary upload/delete requests',
    source: 'Cloudinary Console -> Dashboard -> API Secret (never expose it to the SPA)',
  },
  {
    name: 'JWT_ACCESS_SECRET',
    requirement: 'production',    purpose: 'Signs short-lived access tokens',
    source: 'Generate locally: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'base64url\'))"',
  },
  {
    name: 'JWT_REFRESH_SECRET',
    requirement: 'production',
    purpose: 'Signs refresh tokens (must differ from the access secret)',
    source: 'Generate locally with the same command, using a fresh random value',
  },
  {
    name: 'MAIL_API_KEY',
    requirement: 'optional',
    purpose: 'Sends real email through Brevo when MAIL_PROVIDER=brevo',
    source: 'Brevo → SMTP & API → API Keys (https://app.brevo.com/settings/keys/api)',
  },
  {
    name: 'CRON_TOKEN',
    requirement: 'optional',
    purpose: 'Protects the endpoint that restores the demo seed',
    source: 'Generate locally: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'base64url\'))"',
  },
  {
    name: 'TURNSTILE_SECRET_KEY',
    requirement: 'optional',
    purpose: 'Server-side verification of the Cloudflare Turnstile captcha',
    source: 'Cloudflare dashboard → Turnstile (https://dash.cloudflare.com/?to=/:account/turnstile)',
  },
  {
    name: 'SENTRY_DSN',
    requirement: 'optional',
    purpose: 'Error tracking in production',
    source: 'Sentry → Project Settings → Client Keys (https://sentry.io)',
  },
  {
    name: 'FRONTEND_URL',
    requirement: 'optional',
    purpose: 'Absolute links inside confirmation emails',
    source: 'The deployed SPA URL (Vercel/Netlify/Cloudflare Pages)',
  },
  {
    name: 'CORS_ORIGIN',
    requirement: 'optional',
    purpose: 'Allowed browser origins (comma-separated)',
    source: 'Same value as FRONTEND_URL, plus localhost during development',
  },
  {
    name: 'MAIL_FROM',
    requirement: 'optional',
    purpose: 'Sender address shown in emails',
    source: 'A sender verified in Brevo',
  },
  {
    name: 'EXCHANGE_RATE_FALLBACK_CRC',
    requirement: 'optional',
    purpose: 'CRC/USD rate used when the FX provider is unreachable',
    source: 'Any reference rate; update manually when it drifts',
  },
  {
    name: 'PORT',
    requirement: 'optional',
    purpose: 'HTTP port (Render injects its own)',
    source: 'Set by the hosting provider, 3001 locally',
  },
] as const;
