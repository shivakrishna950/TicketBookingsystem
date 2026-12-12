import { Prisma, type PrismaClient } from '@prisma/client';
import { ConflictError, NotFoundError } from '../../errors/AppError';
import type { CreateEventInput, SearchEventsInput, UpdateEventInput } from './event.schemas';
import { toEventDto, type EventDto } from './event.serializer';

const duplicateCode = (code: string) => new ConflictError(`An event with code "${code}" already exists`);

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

/** Business logic for managing events. */
export class EventService {
  constructor(private readonly db: PrismaClient) {}

  /** All events that have not started yet, soonest first. */
  async listUpcoming(): Promise<EventDto[]> {
    const events = await this.db.event.findMany({
      where: { startsAt: { gt: new Date() } },
      orderBy: { startsAt: 'asc' },
    });
    return events.map(toEventDto);
  }

  /** Upcoming events matching every given filter. Text filters are partial and case-insensitive. */
  async search(filters: SearchEventsInput): Promise<EventDto[]> {
    const contains = (value: string) => ({ contains: value, mode: 'insensitive' as const });
    const now = new Date();
    const from = filters.from && filters.from > now ? filters.from : now;

    const where: Prisma.EventWhereInput = {
      startsAt: { gt: from === now ? now : undefined, gte: from === now ? undefined : from, lte: filters.to },
      price: { gte: filters.minPrice, lte: filters.maxPrice },
      category: filters.category,
      name: filters.name ? contains(filters.name) : undefined,
      venue: filters.venue ? contains(filters.venue) : undefined,
      OR: filters.q ? [{ name: contains(filters.q) }, { venue: contains(filters.q) }] : undefined,
    };

    const events = await this.db.event.findMany({ where, orderBy: { startsAt: 'asc' } });
    return events.map(toEventDto);
  }

  async getById(id: string): Promise<EventDto> {
    return toEventDto(await this.findOrThrow(id));
  }

  async create(input: CreateEventInput): Promise<EventDto> {
    await this.assertCodeAvailable(input.code);
    try {
      return toEventDto(await this.db.event.create({ data: input }));
    } catch (error) {
      // A concurrent request may have taken the code between the check and the insert.
      if (isUniqueViolation(error)) throw duplicateCode(input.code);
      throw error;
    }
  }

  async update(id: string, input: UpdateEventInput): Promise<EventDto> {
    await this.findOrThrow(id);
    if (input.code) await this.assertCodeAvailable(input.code, id);
    try {
      return toEventDto(await this.db.event.update({ where: { id }, data: input }));
    } catch (error) {
      if (isUniqueViolation(error) && input.code) throw duplicateCode(input.code);
      throw error;
    }
  }

  /**
   * Deletes an event. Events with confirmed bookings are protected so customers never lose a
   * booking silently; cancelled bookings carry no obligation and are removed with the event.
   */
  async delete(id: string): Promise<void> {
    await this.findOrThrow(id);
    const confirmed = await this.db.booking.count({ where: { eventId: id, status: 'CONFIRMED' } });
    if (confirmed > 0) {
      throw new ConflictError(`This event has ${confirmed} confirmed bookings and cannot be deleted`);
    }
    await this.db.$transaction([
      this.db.booking.deleteMany({ where: { eventId: id } }),
      this.db.event.delete({ where: { id } }),
    ]);
  }

  private async findOrThrow(id: string) {
    const event = await this.db.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundError('Event not found');
    return event;
  }

  private async assertCodeAvailable(code: string, exceptId?: string) {
    const existing = await this.db.event.findUnique({ where: { code }, select: { id: true } });
    if (existing && existing.id !== exceptId) throw duplicateCode(code);
  }
}
