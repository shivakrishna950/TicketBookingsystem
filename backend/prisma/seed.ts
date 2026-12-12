/**
 * Seeds the admin account and, on an empty database, a set of sample events.
 *
 * Safe to run on every start (the production start script does so):
 *  - the admin account is upserted from ADMIN_EMAIL / ADMIN_PASSWORD;
 *  - sample events are inserted only when there are no events at all,
 *    so admin edits, bookings and deletions are never overwritten or undone.
 *
 * Admins can only be created here, never through the public register endpoint.
 */
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import type { Category } from '@prisma/client';
import { createPrismaClient, type Db } from '../src/lib/prisma';

export interface SeedOptions {
  adminEmail: string;
  adminPassword: string;
}

interface SampleEvent {
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: Date;
  price: number;
  seatsAvailable: number;
  description: string;
}

/** A date the given number of days from now, at the given local hour. */
function inDays(days: number, hour = 19): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

/** Demo events covering every category, incl. an almost-sold-out and a sold-out one. */
export function sampleEvents(): SampleEvent[] {
  return [
    { code: 'CONC-001', name: 'Indie Nights Live', venue: 'Phoenix Arena, Mumbai', category: 'CONCERT', startsAt: inDays(5), price: 1499, seatsAvailable: 250, description: 'Five indie bands, one stage and a night you will not forget.' },
    { code: 'CONC-002', name: 'Symphony Under the Stars', venue: 'Lalbagh Gardens, Bengaluru', category: 'CONCERT', startsAt: inDays(12, 18), price: 999, seatsAvailable: 400, description: 'An open-air orchestral evening featuring film classics.' },
    { code: 'CONF-001', name: 'DevCon India 2027', venue: 'HICC, Hyderabad', category: 'CONFERENCE', startsAt: inDays(20, 9), price: 4999, seatsAvailable: 800, description: 'Two days of talks on cloud, AI and developer experience.' },
    { code: 'CONF-002', name: 'Design Systems Summit', venue: 'Jio World Centre, Mumbai', category: 'CONFERENCE', startsAt: inDays(35, 10), price: 2999, seatsAvailable: 300, description: 'Practitioners share how they scale design across teams.' },
    { code: 'SPRT-001', name: 'City Derby Football Final', venue: 'Salt Lake Stadium, Kolkata', category: 'SPORTS', startsAt: inDays(8, 17), price: 599, seatsAvailable: 5000, description: 'The season decider between the two city rivals.' },
    { code: 'SPRT-002', name: 'T20 Exhibition Match', venue: 'Wankhede Stadium, Mumbai', category: 'SPORTS', startsAt: inDays(3, 19), price: 1200, seatsAvailable: 4, description: 'Legends vs. rising stars. Very few seats left!' },
    { code: 'THTR-001', name: 'Hamlet Reimagined', venue: 'Prithvi Theatre, Mumbai', category: 'THEATRE', startsAt: inDays(15, 20), price: 799, seatsAvailable: 120, description: 'A modern take on the classic tragedy.' },
    { code: 'THTR-002', name: 'Comedy of Errors', venue: 'Ranga Shankara, Bengaluru', category: 'THEATRE', startsAt: inDays(25, 19), price: 650, seatsAvailable: 0, description: 'Shakespeare at his silliest. Sold out!' },
  ];
}

export async function seed(db: Db, { adminEmail, adminPassword }: SeedOptions): Promise<void> {
  const email = adminEmail.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await db.user.upsert({
    where: { email },
    update: { role: 'ADMIN', passwordHash },
    create: { name: 'Eventra Admin', email, passwordHash, role: 'ADMIN' },
  });

  if ((await db.event.count()) === 0) {
    await db.event.createMany({ data: sampleEvents() });
  }
}

if (require.main === module) {
  dotenv.config({ quiet: true });
  const db = createPrismaClient();
  const options = {
    adminEmail: process.env.ADMIN_EMAIL ?? 'admin@eventra.dev',
    adminPassword: process.env.ADMIN_PASSWORD ?? 'Admin@12345',
  };
  seed(db, options)
    .then(() => console.log(`Seed complete (admin: ${options.adminEmail.toLowerCase()}).`))
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
}
