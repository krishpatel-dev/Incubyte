import { Prisma, PrismaClient } from '@prisma/client';
import {
  CreateEventInput,
  EventEntity,
  EventSearchFilters,
  IEventRepository,
  UpdateEventInput,
} from '../domain/interfaces';

function mapPrismaEvent(record: {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: Prisma.Decimal;
  seatsAvailable: number;
  posterUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}): EventEntity {
  return {
    ...record,
    ticketPrice: Number(record.ticketPrice),
  };
}

/** Prisma-backed implementation of IEventRepository. */
export class PrismaEventRepository implements IEventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<EventEntity | null> {
    const record = await this.prisma.event.findUnique({ where: { id } });
    return record ? mapPrismaEvent(record) : null;
  }

  async findByEventCode(eventCode: string): Promise<EventEntity | null> {
    const record = await this.prisma.event.findUnique({ where: { eventCode } });
    return record ? mapPrismaEvent(record) : null;
  }

  async findUpcoming(now: Date): Promise<EventEntity[]> {
    const records = await this.prisma.event.findMany({
      where: { dateTime: { gt: now } },
      orderBy: { dateTime: 'asc' },
    });
    return records.map(mapPrismaEvent);
  }

  async search(filters: EventSearchFilters): Promise<EventEntity[]> {
    const where: Prisma.EventWhereInput = {};

    if (filters.name) {
      where.name = { contains: filters.name, mode: 'insensitive' };
    }
    if (filters.venue) {
      where.venue = { contains: filters.venue, mode: 'insensitive' };
    }
    if (filters.category) {
      where.category = { equals: filters.category.toLowerCase(), mode: 'insensitive' };
    }
    if (filters.startDate || filters.endDate) {
      where.dateTime = {
        ...(filters.startDate ? { gte: filters.startDate } : {}),
        ...(filters.endDate ? { lte: filters.endDate } : {}),
      };
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.ticketPrice = {
        ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}),
        ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {}),
      };
    }

    const records = await this.prisma.event.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });
    return records.map(mapPrismaEvent);
  }

  async create(data: CreateEventInput): Promise<EventEntity> {
    const record = await this.prisma.event.create({
      data: {
        eventCode: data.eventCode,
        name: data.name,
        venue: data.venue,
        category: data.category,
        dateTime: data.dateTime,
        ticketPrice: data.ticketPrice,
        seatsAvailable: data.seatsAvailable,
        posterUrl: data.posterUrl ?? null,
      },
    });
    return mapPrismaEvent(record);
  }

  async update(id: string, data: UpdateEventInput): Promise<EventEntity> {
    const record = await this.prisma.event.update({
      where: { id },
      data,
    });
    return mapPrismaEvent(record);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.event.delete({ where: { id } });
  }

  async addSeats(id: string, seats: number): Promise<EventEntity> {
    const record = await this.prisma.event.update({
      where: { id },
      data: {
        seatsAvailable: { increment: seats },
      },
    });
    return mapPrismaEvent(record);
  }
}
