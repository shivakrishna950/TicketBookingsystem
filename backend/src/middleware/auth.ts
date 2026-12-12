import type { RequestHandler, Response } from 'express';
import type { Role } from '@prisma/client';
import type { Db } from '../lib/prisma';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError';
import { verifyToken } from '../lib/tokens';

/** The authenticated user, stored on res.locals.user by `authenticate`. */
export interface AuthUser {
  id: string;
  role: Role;
}

/**
 * Requires a valid "Authorization: Bearer <token>" header.
 * The user is re-loaded from the database so deleted accounts and role changes take effect immediately.
 */
export function authenticate(db: Db): RequestHandler {
  return async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) return next(new UnauthorizedError());

    let userId: string;
    try {
      userId = verifyToken(header.slice('Bearer '.length)).sub;
    } catch {
      return next(new UnauthorizedError('Invalid or expired token'));
    }

    const user = await db.user.findUnique({ where: { id: userId }, select: { id: true, role: true } });
    if (!user) return next(new UnauthorizedError('Invalid or expired token'));

    res.locals.user = user satisfies AuthUser;
    next();
  };
}

/** Allows the request through only if the authenticated user has one of the given roles. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (_req, res, next) => {
    if (!roles.includes(currentUser(res).role)) return next(new ForbiddenError());
    next();
  };
}

/** The user set by `authenticate`. Only call this in handlers that run after it. */
export function currentUser(res: Response): AuthUser {
  const user = res.locals.user as AuthUser | undefined;
  if (!user) throw new UnauthorizedError();
  return user;
}
