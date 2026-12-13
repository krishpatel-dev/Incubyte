import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../../src/app';
import {
  BookingEntity,
  EventEntity,
  IBookingRepository,
  IEventRepository,
  IUserRepository,
} from '../../src/domain/interfaces';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../src/domain/errors';

const SECRET = 'test-jwt-secret-key-at-least-32-chars';

describe('Booking Routes & Business Rules', () => {
  let events: EventEntity[];
  let bookings: BookingEntity[];
  let userRepo: IUserRepository;
  let eventRepo: IEventRepository;
  let bookingRepo: IBookingRepository;

  const user1Token = jwt.sign({ sub: 'u1', email: 'u1@example.com', role: 'USER' }, SECRET);
  const user2Token = jwt.sign({ sub: 'u2', email: 'u2@example.com', role: 'USER' }, SECRET);

  beforeEach(() => {
    events = [
      {
        id: 'evt-future',
        eventCode: 'FUT-01',
        name: 'Future Concert',
        venue: 'Main Hall',
        category: 'concert',
        dateTime: new Date(Date.now() + 86400_000),
        ticketPrice: 50,
        seatsAvailable: 5,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'evt-past',
        eventCode: 'PAST-01',
        name: 'Past Show',
        venue: 'Old Hall',
        category: 'theatre',
        dateTime: new Date(Date.now() - 86400_000),
        ticketPrice: 30,
        seatsAvailable: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    bookings = [];
    userRepo = {} as IUserRepository;
    eventRepo = {
      findById: async (id) => events.find((e) => e.id === id) ?? null,
      findByEventCode: async () => null,
      findUpcoming: async () => events,
      search: async () => events,
      create: async () => events[0],
      update: async () => events[0],
      delete: async () => {},
      addSeats: async () => events[0],
    };
    bookingRepo = {
      findByUserId: async (userId) => bookings.filter((b) => b.userId === userId),
      findById: async (id) => bookings.find((b) => b.id === id) ?? null,
      createBookingAtomic: async ({ userId, eventId, tickets, now }) => {
        const event = events.find((e) => e.id === eventId);
        if (!event) throw new NotFoundError('Event not found');
        if (event.dateTime <= now) {
          throw new ValidationError('Cannot book tickets for an event that has already passed');
        }
        if (tickets > event.seatsAvailable) {
          throw new ConflictError('Not enough seats available');
        }
        event.seatsAvailable -= tickets;
        const booking: BookingEntity = {
          id: `bk-${bookings.length + 1}`,
          userId,
          eventId,
          tickets,
          totalPrice: event.ticketPrice * tickets,
          status: 'CONFIRMED',
          bookedAt: now,
          cancelledAt: null,
          event,
        };
        bookings.push(booking);
        return booking;
      },
      cancelBookingAtomic: async ({ bookingId, userId, now }) => {
        const booking = bookings.find((b) => b.id === bookingId);
        if (!booking) throw new NotFoundError('Booking not found');
        if (booking.userId !== userId) {
          throw new ForbiddenError('You can only cancel your own bookings');
        }
        if (booking.status === 'CANCELLED') {
          throw new ConflictError('Booking is already cancelled');
        }
        const event = events.find((e) => e.id === booking.eventId);
        if (!event || event.dateTime <= now) {
          throw new ValidationError('Cannot cancel booking after the event has started');
        }
        booking.status = 'CANCELLED';
        booking.cancelledAt = now;
        event.seatsAvailable += booking.tickets;
        return booking;
      },
    };
  });

  const buildApp = () =>
    createApp({ userRepo, eventRepo, bookingRepo, jwtSecret: SECRET });

  it('books tickets, calculates totalPrice, and decrements seatsAvailable', async () => {
    const app = buildApp();
    const res = await request(app)
      .post('/api/events/evt-future/book')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body.tickets).toBe(2);
    expect(res.body.totalPrice).toBe(100);
    expect(res.body.status).toBe('CONFIRMED');
    expect(events[0].seatsAvailable).toBe(3);
  });

  it('rejects booking more tickets than available without changing seatsAvailable', async () => {
    const app = buildApp();
    const res = await request(app)
      .post('/api/events/evt-future/book')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 10 });

    expect(res.status).toBe(409);
    expect(events[0].seatsAvailable).toBe(5);
  });

  it('rejects booking for past events', async () => {
    const app = buildApp();
    const res = await request(app)
      .post('/api/events/evt-past/book')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 1 });

    expect(res.status).toBe(400);
    expect(events[1].seatsAvailable).toBe(10);
  });

  it('rejects invalid ticket counts (0, negative, float)', async () => {
    const app = buildApp();
    for (const bad of [0, -1, 1.5]) {
      const res = await request(app)
        .post('/api/events/evt-future/book')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: bad });
      expect(res.status).toBe(400);
    }
    expect(events[0].seatsAvailable).toBe(5);
  });

  it('allows owner to cancel booking, restores seats, and prevents double-cancel or other-user cancel', async () => {
    const app = buildApp();
    const bookRes = await request(app)
      .post('/api/events/evt-future/book')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 3 });
    const bookingId = bookRes.body.id;
    expect(events[0].seatsAvailable).toBe(2);

    // Other user cannot cancel
    const otherRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user2Token}`);
    expect(otherRes.status).toBe(403);

    // Owner cancels successfully
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe('CANCELLED');
    expect(events[0].seatsAvailable).toBe(5);

    // Cannot cancel twice
    const doubleRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(doubleRes.status).toBe(409);
  });

  it('GET /api/bookings/me returns only logged-in user bookings', async () => {
    const app = buildApp();
    await request(app)
      .post('/api/events/evt-future/book')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 1 });

    const u1Res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`);
    expect(u1Res.status).toBe(200);
    expect(u1Res.body).toHaveLength(1);

    const u2Res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user2Token}`);
    expect(u2Res.status).toBe(200);
    expect(u2Res.body).toHaveLength(0);
  });
});
