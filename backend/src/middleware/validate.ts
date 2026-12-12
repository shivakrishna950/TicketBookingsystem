import type { RequestHandler } from 'express';
import { z } from 'zod';
import { ValidationError } from '../errors/AppError';

type Source = 'body' | 'query' | 'params';

/** Turns zod issues into a readable message plus a field -> message map. */
export function toValidationError(error: z.ZodError): ValidationError {
  const details = Object.fromEntries(error.issues.map((i) => [i.path.join('.') || 'body', i.message]));
  const message = error.issues.map((i) => (i.path.length ? `${i.path.join('.')}: ${i.message}` : i.message)).join('; ');
  return new ValidationError(message, details);
}

/**
 * Validates and parses a part of the request with a zod schema.
 * The parsed value is stored on res.locals[source] so handlers receive clean, typed data.
 */
export function validate(schema: z.ZodType, source: Source = 'body'): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) return next(toValidationError(result.error));
    res.locals[source] = result.data;
    next();
  };
}
