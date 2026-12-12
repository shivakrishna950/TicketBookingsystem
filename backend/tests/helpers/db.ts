import { prisma } from '../../src/lib/prisma';

/** Removes all rows so every test starts from a clean database. */
export async function resetDatabase() {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "Booking", "Event", "User" RESTART IDENTITY CASCADE');
}

export { prisma };
