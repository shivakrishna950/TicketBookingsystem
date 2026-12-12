import { PrismaClient } from '@prisma/client';

/**
 * Creates the Prisma client used across the app.
 * Event pictures can be up to 2 MB, so their bytes are omitted from every query by default;
 * only the image endpoint asks for them explicitly. This keeps event lists and bookings small.
 */
export function createPrismaClient() {
  return new PrismaClient({ omit: { event: { imageData: true } } });
}

/** The database client type used by services (Prisma client with the global omit applied). */
export type Db = ReturnType<typeof createPrismaClient>;

/** Single shared client for the process. */
export const prisma = createPrismaClient();
