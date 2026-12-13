import { Prisma, PrismaClient } from '@prisma/client';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../domain/errors';
import { BookingEntity, IBookingRepository } from '../domain/interfaces';

type BookingWithEvent = {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: Prisma.Decimal;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedAt: Date;
  cancelledAt: Date | null;
  event?: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: Date;
    ticketPrice: Prisma.Decimal;
  };
};

function mapPrismaBooking(record: BookingWithEvent): BookingEntity {
  return {
    id: record.id,
    userId: record.userId,
    eventId: record.eventId,
    tickets: record.tickets,
    totalPrice: Number(record.totalPrice),
    status: record.status,
    bookedAt: record.bookedAt,
    cancelledAt: record.cancelledAt,
    event: record.event
      ? {
          ...record.event,
          ticketPrice: Number(record.event.ticketPrice),
        }
      : undefined,
  };
}

const eventSummarySelect = {
  id: true,
  eventCode: true,
  name: true,
  venue: true,
  category: true,
  dateTime: true,
  ticketPrice: true,
} as const;

/** Prisma-backed implementation of IBookingRepository using ACID transactions. */
export class PrismaBookingRepository implements IBookingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByUserId(userId: string): Promise<BookingEntity[]> {
    const records = await this.prisma.booking.findMany({
      where: { userId },
      include: { event: { select: eventSummarySelect } },
      orderBy: { bookedAt: 'desc' },
    });
    return records.map(mapPrismaBooking);
  }

  async findById(id: string): Promise<BookingEntity | null> {
    const record = await this.prisma.booking.findUnique({
      where: { id },
      include: { event: { select: eventSummarySelect } },
    });
    return record ? mapPrismaBooking(record) : null;
  }

  async createBookingAtomic(params: {
    userId: string;
    eventId: string;
    tickets: number;
    now: Date;
  }): Promise<BookingEntity> {
    const { userId, eventId, tickets, now } = params;

    return this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) {
        throw new NotFoundError('Event not found');
      }
      if (event.dateTime <= now) {
        throw new ValidationError('Cannot book tickets for an event that has already passed');
      }

      // Conditional atomic decrement prevents race-condition overselling
      const updated = await tx.event.updateMany({
        where: {
          id: eventId,
          seatsAvailable: { gte: tickets },
          dateTime: { gt: now },
        },
        data: {
          seatsAvailable: { decrement: tickets },
        },
      });

      if (updated.count === 0) {
        throw new ConflictError('Not enough seats available');
      }

      const totalPrice = Number(event.ticketPrice) * tickets;

      const booking = await tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          totalPrice,
          status: 'CONFIRMED',
          bookedAt: now,
        },
        include: { event: { select: eventSummarySelect } },
      });

      return mapPrismaBooking(booking);
    });
  }

  async cancelBookingAtomic(params: {
    bookingId: string;
    userId: string;
    now: Date;
  }): Promise<BookingEntity> {
    const { bookingId, userId, now } = params;

    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: { select: eventSummarySelect } },
      });

      if (!existing) {
        throw new NotFoundError('Booking not found');
      }
      if (existing.userId !== userId) {
        throw new ForbiddenError('You can only cancel your own bookings');
      }
      if (existing.status === 'CANCELLED') {
        throw new ConflictError('Booking is already cancelled');
      }
      if (existing.event.dateTime <= now) {
        throw new ValidationError('Cannot cancel booking after the event has started');
      }

      // Guard against concurrent double-cancellation
      const transitioned = await tx.booking.updateMany({
        where: { id: bookingId, status: 'CONFIRMED' },
        data: { status: 'CANCELLED', cancelledAt: now },
      });

      if (transitioned.count === 0) {
        throw new ConflictError('Booking is already cancelled');
      }

      await tx.event.update({
        where: { id: existing.eventId },
        data: { seatsAvailable: { increment: existing.tickets } },
      });

      const updated = await tx.booking.findUniqueOrThrow({
        where: { id: bookingId },
        include: { event: { select: eventSummarySelect } },
      });

      return mapPrismaBooking(updated);
    });
  }
}
