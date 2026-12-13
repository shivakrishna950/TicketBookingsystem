import type { Request, RequestHandler } from 'express';
import { rateLimit, type RateLimitInfo } from 'express-rate-limit';

export interface LoginRateLimitOptions {
  /** Failed attempts allowed per account within the window. */
  maxAttempts: number;
  windowMs: number;
}

export interface LoginLimiter {
  /** Counts every login attempt for the account and answers 429 once the limit is reached. */
  middleware: RequestHandler;
  /** Clears the account's counter (called after a successful login). */
  reset(email: string): Promise<void>;
}

/** One counter per account; the email is normalised the same way the auth service does. */
const keyFor = (email: unknown) => `login:${typeof email === 'string' ? email.trim().toLowerCase() : ''}`;

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

/**
 * Brute-force protection for POST /api/auth/login.
 *
 * Attempts are counted per account (email), not per IP: behind Vercel's proxy and Render's load
 * balancer every visitor can share a few IP addresses, so an IP limit would block real users.
 * A successful login resets the counter, so only consecutive failures lead to a block.
 * The in-memory store suits a single API instance; several instances would need a shared store (Redis).
 */
export function loginRateLimit({ maxAttempts, windowMs }: LoginRateLimitOptions): LoginLimiter {
  const limiter = rateLimit({
    windowMs,
    limit: maxAttempts,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => keyFor(req.body?.email),
    // We do not key on the IP address, so the proxy-related IP checks do not apply.
    validate: { xForwardedForHeader: false, trustProxy: false, keyGeneratorIpFallback: false },
    handler: (req, res) => {
      const { rateLimit: info } = req as Request & { rateLimit?: RateLimitInfo };
      const resetTime = info?.resetTime?.getTime() ?? Date.now() + windowMs;
      const minutes = Math.max(1, Math.ceil((resetTime - Date.now()) / 60_000));
      res.status(429).json({ error: { message: `Too many failed login attempts. Try again in ${plural(minutes, 'minute')}.` } });
    },
  });

  return { middleware: limiter, reset: (email) => Promise.resolve(limiter.resetKey(keyFor(email))) };
}
