import { config as loadDotenv } from 'dotenv';
import { envSchema, type Env } from './env.schema';

/**
 * Single source of truth for environment values inside the API.
 *
 * `dotenv` runs as an import side effect so that modules evaluated before Nest's
 * DI container (for example `DatabaseModule.forRoot()`) already see the file.
 * Any module that reads `env` must import this file first in its import list.
 */
loadDotenv({ quiet: true });

const DEV_ACCESS_SECRET = 'dev-only-access-secret-do-not-ship-32';
const DEV_REFRESH_SECRET = 'dev-only-refresh-secret-do-not-ship-31';

function applyDevelopmentFallbacks(config: Env): Env {
  if (config.NODE_ENV === 'production') {
    return config;
  }

  const resolved = { ...config };

  if (!resolved.JWT_ACCESS_SECRET) {
    resolved.JWT_ACCESS_SECRET = DEV_ACCESS_SECRET;
    console.warn('[config] JWT_ACCESS_SECRET missing — using a development-only value.');
  }
  if (!resolved.JWT_REFRESH_SECRET) {
    resolved.JWT_REFRESH_SECRET = DEV_REFRESH_SECRET;
    console.warn('[config] JWT_REFRESH_SECRET missing — using a development-only value.');
  }

  return resolved;
}

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('\n');
  throw new Error(`Invalid environment configuration:\n${details}`);
}

export const env: Env = applyDevelopmentFallbacks(parsed.data);

if (env.DEMO_MODE !== true) {
  console.warn(
    '[config] DEMO_MODE is false. This project is a simulation and expects DEMO_MODE=true.',
  );
}
