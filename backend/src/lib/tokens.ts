import jwt, { type SignOptions } from 'jsonwebtoken';
import type { Role } from '@prisma/client';
import { env } from '../config/env';

export interface TokenPayload {
  sub: string;
  role: Role;
}

/** Issues a signed access token for a user. */
export function signToken(payload: TokenPayload): string {
  return jwt.sign({ role: payload.role }, env.jwtSecret, {
    subject: payload.sub,
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
}

/** Verifies a token and returns its payload; throws if invalid or expired. */
export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
  return { sub: decoded.sub as string, role: decoded.role as Role };
}
