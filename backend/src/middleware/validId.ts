import type { RequestHandler } from 'express';
import { z } from 'zod';
import { NotFoundError } from '../errors/AppError';

const idParams = z.object({ id: z.uuid() });

/**
 * Validates the ":id" route parameter. A malformed id can never match a row,
 * so it is reported as "not found" rather than as a validation error.
 */
export function validId(resourceName: string): RequestHandler {
  return (req, res, next) => {
    const result = idParams.safeParse(req.params);
    if (!result.success) return next(new NotFoundError(`${resourceName} not found`));
    res.locals.params = result.data;
    next();
  };
}
