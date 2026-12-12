import bcrypt from 'bcryptjs';
import { seed, sampleEvents } from '../prisma/seed';
import { prisma, resetDatabase } from './helpers/db';

const options = { adminEmail: 'Boss@Example.com', adminPassword: 'Sup3rSecret!' };

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe('seed', () => {
  it('creates the admin account and the sample events', async () => {
    await seed(prisma, options);

    const admin = await prisma.user.findUniqueOrThrow({ where: { email: 'boss@example.com' } });
    expect(admin.role).toBe('ADMIN');
    expect(await bcrypt.compare('Sup3rSecret!', admin.passwordHash)).toBe(true);
    expect(await prisma.event.count()).toBe(sampleEvents().length);
  });

  it('can run again on every start without duplicating or resetting data', async () => {
    await seed(prisma, options);
    const event = await prisma.event.findFirstOrThrow({ where: { seatsAvailable: { gt: 5 } } });
    await prisma.event.update({ where: { id: event.id }, data: { seatsAvailable: 3, name: 'Renamed by admin' } });

    await seed(prisma, options);

    expect(await prisma.event.count()).toBe(sampleEvents().length);
    expect(await prisma.user.count()).toBe(1);
    const after = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(after.seatsAvailable).toBe(3);
    expect(after.name).toBe('Renamed by admin');
  });

  it('does not bring back sample events that an admin deleted', async () => {
    await seed(prisma, options);
    await prisma.event.delete({ where: { code: sampleEvents()[0].code } });

    await seed(prisma, options);

    expect(await prisma.event.count()).toBe(sampleEvents().length - 1);
  });
});
