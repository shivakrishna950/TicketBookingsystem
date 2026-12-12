import { Prisma } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import { ConflictError, NotFoundError } from '../../errors/AppError';
import type { CreateEventInput, SearchEventsInput, UpdateEventInput } from './event.schemas';
import { toEventDto, type EventDto } from './event.serializer';
import { decodeImage } from './event-image';

const duplicateCode = (code: string) => new ConflictError(`An event with code "${code}" already exists`);

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

const insensitive = (value: string) => ({ contains: value, mode: 'insensitive' as const });

/** Translates search filters into a Prisma query. Undefined values are ignored by Prisma. */
export function buildSearchWhere(filters: SearchEventsInput, now: Date): Prisma.EventWhereInput {
  return {
    startsAt: { gt: now, gte: filters.from, lte: filters.to },
    price: { gte: filters.minPrice, lte: filters.maxPrice },
    category: filters.category,
    name: filters.name ? insensitive(filters.name) : undefined,
    venue: filters.venue ? insensitive(filters.venue) : undefined,
    OR: filters.q ? [{ name: insensitive(filters.q) }, { venue: insensitive(filters.q) }] : undefined,
  };
}

/** Business logic for managing events. */
export class EventService {
  constructor(private readonly db: Db) {}

  /** All events that have not started yet, soonest first. */
  async listUpcoming(): Promise<EventDto[]> {
    return this.search({});
  }

  /** Upcoming events matching every given filter. Text filters are partial and case-insensitive. */
  async search(filters: SearchEventsInput): Promise<EventDto[]> {
    const events = await this.db.event.findMany({
      where: buildSearchWhere(filters, new Date()),
      orderBy: { startsAt: 'asc' },
    });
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

  /** Increases seats available atomically. */
  async addSeats(id: string, seats: number): Promise<EventDto> {
    await this.findOrThrow(id);
    const event = await this.db.event.update({ where: { id }, data: { seatsAvailable: { increment: seats } } });
    return toEventDto(event);
  }

  /** Stores (or replaces) the event's picture from a base64 data URL. */
  async setImage(id: string, dataUrl: string): Promise<EventDto> {
    await this.findOrThrow(id);
    const image = decodeImage(dataUrl);
    const event = await this.db.event.update({
      where: { id },
      data: { imageData: new Uint8Array(image.data), imageType: image.type, imageUpdatedAt: new Date() },
    });
    return toEventDto(event);
  }

  async removeImage(id: string): Promise<EventDto> {
    await this.findOrThrow(id);
    const event = await this.db.event.update({
      where: { id },
      data: { imageData: null, imageType: null, imageUpdatedAt: null },
    });
    return toEventDto(event);
  }

  /** The picture's bytes and content type. Throws NotFoundError if the event has no picture. */
  async getImage(id: string): Promise<{ type: string; data: Buffer }> {
    const event = await this.db.event.findUnique({ where: { id }, select: { imageData: true, imageType: true } });
    if (!event?.imageData || !event.imageType) throw new NotFoundError('This event has no picture');
    return { type: event.imageType, data: Buffer.from(event.imageData) };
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
