/**
 * Seeds the database with the admin account and a set of sample events.
 * Safe to run repeatedly: existing rows are updated, not duplicated.
 * Admins can only be created here, never through the public register endpoint.
 */
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { PrismaClient, type Category } from '@prisma/client';

dotenv.config({ quiet: true });
const prisma = new PrismaClient();

const inDays = (days: number, hour = 19) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const events: Array<{
  code: string; name: string; venue: string; category: Category; startsAt: Date; price: number; seatsAvailable: number; description: string;
}> = [
  { code: 'CONC-001', name: 'Indie Nights Live', venue: 'Phoenix Arena, Mumbai', category: 'CONCERT', startsAt: inDays(5), price: 1499, seatsAvailable: 250, description: 'Five indie bands, one stage and a night you will not forget.' },
  { code: 'CONC-002', name: 'Symphony Under the Stars', venue: 'Lalbagh Gardens, Bengaluru', category: 'CONCERT', startsAt: inDays(12, 18), price: 999, seatsAvailable: 400, description: 'An open-air orchestral evening featuring film classics.' },
  { code: 'CONF-001', name: 'DevCon India 2027', venue: 'HICC, Hyderabad', category: 'CONFERENCE', startsAt: inDays(20, 9), price: 4999, seatsAvailable: 800, description: 'Two days of talks on cloud, AI and developer experience.' },
  { code: 'CONF-002', name: 'Design Systems Summit', venue: 'Jio World Centre, Mumbai', category: 'CONFERENCE', startsAt: inDays(35, 10), price: 2999, seatsAvailable: 300, description: 'Practitioners share how they scale design across teams.' },
  { code: 'SPRT-001', name: 'City Derby Football Final', venue: 'Salt Lake Stadium, Kolkata', category: 'SPORTS', startsAt: inDays(8, 17), price: 599, seatsAvailable: 5000, description: 'The season decider between the two city rivals.' },
  { code: 'SPRT-002', name: 'T20 Exhibition Match', venue: 'Wankhede Stadium, Mumbai', category: 'SPORTS', startsAt: inDays(3, 19), price: 1200, seatsAvailable: 4, description: 'Legends vs. rising stars. Very few seats left!' },
  { code: 'THTR-001', name: 'Hamlet Reimagined', venue: 'Prithvi Theatre, Mumbai', category: 'THEATRE', startsAt: inDays(15, 20), price: 799, seatsAvailable: 120, description: 'A modern take on the classic tragedy.' },
  { code: 'THTR-002', name: 'Comedy of Errors', venue: 'Ranga Shankara, Bengaluru', category: 'THEATRE', startsAt: inDays(25, 19), price: 650, seatsAvailable: 0, description: 'Shakespeare at his silliest. Sold out!' },
];

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? 'admin@eventra.dev').toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? 'Admin@12345';
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: { role: 'ADMIN', passwordHash },
    create: { name: 'Eventra Admin', email, passwordHash, role: 'ADMIN' },
  });

  for (const event of events) {
    await prisma.event.upsert({ where: { code: event.code }, update: event, create: event });
  }
  console.log(`Seeded admin ${email} and ${events.length} events.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
