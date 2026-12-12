import { z } from 'zod';

export const bookTicketsSchema = z.object({
  tickets: z
    .number({ error: 'must be a number' })
    .int('must be a whole number')
    .min(1, 'must be at least 1')
    .max(1000, 'cannot exceed 1000 in one booking'),
});

export type BookTicketsInput = z.infer<typeof bookTicketsSchema>;
