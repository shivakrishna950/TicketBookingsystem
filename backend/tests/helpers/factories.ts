import type { Category, Role } from '@prisma/client';
import { prisma } from './db';
import { signToken } from '../../src/lib/tokens';

let counter = 0;
const next = () => ++counter;

/** Creates a user directly in the database and returns it with a valid token. */
export async function createUserWithToken(role: Role = 'USER') {
  const n = next();
  const user = await prisma.user.create({
    data: { name: `User ${n}`, email: `user${n}@example.com`, passwordHash: 'not-used', role },
  });
  return { user, token: signToken({ sub: user.id, role: user.role }), auth: `Bearer ${signToken({ sub: user.id, role: user.role })}` };
}

/** Returns a date the given number of days from now. */
export function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

/** A valid request body for creating an event. */
export function eventPayload(overrides: Record<string, unknown> = {}) {
  const n = next();
  return {
    code: `EVT-${n}`,
    name: `Event ${n}`,
    venue: 'City Arena',
    category: 'CONCERT',
    startsAt: daysFromNow(10).toISOString(),
    price: 499.5,
    seatsAvailable: 100,
    ...overrides,
  };
}

/** Inserts an event directly in the database (bypasses API validation, e.g. for past events). */
export async function createEvent(
  overrides: Partial<{
    code: string;
    name: string;
    venue: string;
    category: Category;
    startsAt: Date;
    price: number;
    seatsAvailable: number;
  }> = {},
) {
  const n = next();
  return prisma.event.create({
    data: {
      code: `DB-${n}`,
      name: `Stored Event ${n}`,
      venue: 'City Arena',
      category: 'CONCERT',
      startsAt: daysFromNow(10),
      price: 500,
      seatsAvailable: 100,
      ...overrides,
    },
  });
}
