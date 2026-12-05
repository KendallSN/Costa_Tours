import { envSchema } from './env.schema';

describe('envSchema', () => {
  it('applies safe defaults when nothing is provided', () => {
    const parsed = envSchema.safeParse({});

    expect(parsed.success).toBe(true);
    if (!parsed.success) {
      return;
    }
    expect(parsed.data.NODE_ENV).toBe('development');
    expect(parsed.data.PORT).toBe(3001);
    expect(parsed.data.DEMO_MODE).toBe(true);
    expect(parsed.data.MAIL_PROVIDER).toBe('console');
    expect(parsed.data.CORS_ORIGIN).toBe('http://localhost:5173');
    expect(parsed.data.MONGODB_URI).toBeUndefined();
  });

  it('treats an empty string as "unset" instead of a valid value', () => {
    const parsed = envSchema.parse({ MONGODB_URI: '   ', MAIL_API_KEY: '' });

    expect(parsed.MONGODB_URI).toBeUndefined();
    expect(parsed.MAIL_API_KEY).toBeUndefined();
  });

  it('parses DEMO_MODE=false as a real boolean false (not the string "false")', () => {
    expect(envSchema.parse({ DEMO_MODE: 'false' }).DEMO_MODE).toBe(false);
    expect(envSchema.parse({ DEMO_MODE: 'true' }).DEMO_MODE).toBe(true);
  });

  it('coerces PORT from string to number and rejects out-of-range values', () => {
    expect(envSchema.parse({ PORT: '8080' }).PORT).toBe(8080);
    expect(envSchema.safeParse({ PORT: '0' }).success).toBe(false);
  });

  it('requires JWT secrets and a database only in production', () => {
    const development = envSchema.safeParse({ NODE_ENV: 'development' });
    expect(development.success).toBe(true);

    const production = envSchema.safeParse({ NODE_ENV: 'production' });
    expect(production.success).toBe(false);
    if (production.success) {
      return;
    }
    const paths = production.error.issues.map((issue) => issue.path[0]);
    expect(paths).toEqual(
      expect.arrayContaining(['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'MONGODB_URI']),
    );
  });

  it('accepts a fully valid production configuration', () => {
    const parsed = envSchema.safeParse({
      NODE_ENV: 'production',
      MONGODB_URI: 'mongodb+srv://user:pass@cluster.mongodb.net/db',
      JWT_ACCESS_SECRET: 'a'.repeat(48),
      JWT_REFRESH_SECRET: 'b'.repeat(48),
    });

    expect(parsed.success).toBe(true);
  });
});
