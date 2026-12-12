import { z } from 'zod';
import { Category } from '@prisma/client';

const code = z
  .string()
  .trim()
  .min(2, 'must be at least 2 characters')
  .max(30)
  .regex(/^[A-Za-z0-9_-]+$/, 'may only contain letters, numbers, "-" and "_"')
  .transform((value) => value.toUpperCase());

const text = (max: number) => z.string().trim().min(1, 'is required').max(max);

const futureDate = z.coerce
  .date({ error: 'must be a valid date and time' })
  .refine((d) => d.getTime() > Date.now(), 'must be in the future');

const price = z.number({ error: 'must be a number' }).min(0, 'cannot be negative').max(10_000_000).multipleOf(0.01, 'can have at most 2 decimal places');

const seats = z.number({ error: 'must be a number' }).int('must be a whole number').min(0, 'cannot be negative').max(1_000_000);

export const createEventSchema = z.object({
  code,
  name: text(150),
  venue: text(150),
  category: z.enum(Category, { error: `must be one of ${Object.values(Category).join(', ')}` }),
  startsAt: futureDate,
  price,
  seatsAvailable: seats,
  description: z.string().trim().max(2000).optional(),
});

/**
 * Partial update. Seats are deliberately excluded: they only change through bookings,
 * cancellations and the add-seats endpoint, so the count can never drift.
 */
export const updateEventSchema = createEventSchema
  .omit({ seatsAvailable: true })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update');

/** Body of POST /api/events/:id/add-seats. */
export const addSeatsSchema = z.object({
  seats: z.number({ error: 'must be a number' }).int('must be a whole number').min(1, 'must be at least 1').max(100_000),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

const optionalText = z.string().trim().max(150).optional().transform((v) => v || undefined);
const optionalNumber = z.coerce.number({ error: 'must be a number' }).min(0, 'cannot be negative').optional();
const optionalDate = z.coerce.date({ error: 'must be a valid date' }).optional();

/** Query-string filters for GET /api/events/search. All are optional and combined with AND. */
export const searchEventsSchema = z
  .object({
    q: optionalText,
    name: optionalText,
    venue: optionalText,
    category: z
      .string()
      .trim()
      .toUpperCase()
      .pipe(z.enum(Category, { error: `must be one of ${Object.values(Category).join(', ')}` }))
      .optional(),
    from: optionalDate,
    to: optionalDate,
    minPrice: optionalNumber,
    maxPrice: optionalNumber,
  })
  .refine((f) => f.minPrice === undefined || f.maxPrice === undefined || f.minPrice <= f.maxPrice, {
    message: 'minPrice cannot be greater than maxPrice',
    path: ['minPrice'],
  })
  .refine((f) => !f.from || !f.to || f.from <= f.to, { message: 'from cannot be after to', path: ['from'] });

export type SearchEventsInput = Partial<z.infer<typeof searchEventsSchema>>;
