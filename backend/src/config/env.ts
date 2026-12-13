import dotenv from 'dotenv';

dotenv.config({ quiet: true });

/** Reads a required environment variable or fails fast at start-up. */
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

/** Parses a comma-separated list of allowed browser origins (e.g. the Vercel URL and localhost). */
export function parseOrigins(value: string | undefined): string[] {
  const origins = (value ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return origins.length > 0 ? origins : ['http://localhost:5173'];
}

/** Reads a whole number above zero, or returns the fallback for anything missing or invalid. */
export function positiveInt(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return value && Number.isInteger(n) && n > 0 ? n : fallback;
}

/** Typed, validated application configuration. */
export const env = {
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  port: Number(process.env.PORT ?? 4000),
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
  /** Failed logins allowed per account within the window before it is temporarily blocked. */
  loginMaxAttempts: positiveInt(process.env.LOGIN_MAX_ATTEMPTS, 5),
  loginWindowMinutes: positiveInt(process.env.LOGIN_WINDOW_MINUTES, 15),
};
