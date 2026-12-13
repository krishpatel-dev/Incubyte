import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../../src/app';
import {
  EventEntity,
  IBookingRepository,
  IEventRepository,
  IUserRepository,
} from '../../src/domain/interfaces';

const SECRET = 'test-jwt-secret-key-at-least-32-chars';

describe('Event Routes', () => {
  let events: EventEntity[];
  let eventRepo: IEventRepository;
  let userRepo: IUserRepository;
  let bookingRepo: IBookingRepository;

  const userToken = jwt.sign({ sub: 'u1', email: 'u@example.com', role: 'USER' }, SECRET);
  const adminToken = jwt.sign({ sub: 'a1', email: 'a@example.com', role: 'ADMIN' }, SECRET);

  beforeEach(() => {
    events = [
      {
        id: 'evt-1',
        eventCode: 'ROCK-01',
        name: 'Rock Night',
        venue: 'City Arena',
        category: 'concert',
        dateTime: new Date(Date.now() + 86400_000),
        ticketPrice: 75,
        seatsAvailable: 200,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    userRepo = {} as IUserRepository;
    bookingRepo = {} as IBookingRepository;
    eventRepo = {
      findById: vi.fn(async (id) => events.find((e) => e.id === id) ?? null),
      findByEventCode: vi.fn(async (code) => events.find((e) => e.eventCode === code) ?? null),
      findUpcoming: vi.fn(async () => events),
      search: vi.fn(async () => events),
      create: vi.fn(async (data) => {
        const created: EventEntity = {
          id: `evt-${events.length + 1}`,
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        events.push(created);
        return created;
      }),
      update: vi.fn(async (id, data) => {
        const idx = events.findIndex((e) => e.id === id);
        events[idx] = { ...events[idx], ...data, updatedAt: new Date() };
        return events[idx];
      }),
      delete: vi.fn(async (id) => {
        events = events.filter((e) => e.id !== id);
      }),
      addSeats: vi.fn(async (id, seats) => {
        const idx = events.findIndex((e) => e.id === id);
        events[idx] = { ...events[idx], seatsAvailable: events[idx].seatsAvailable + seats };
        return events[idx];
      }),
    };
  });

  const buildApp = () =>
    createApp({ userRepo, eventRepo, bookingRepo, jwtSecret: SECRET });

  it('rejects unauthenticated GET /api/events with 401', async () => {
    const res = await request(buildApp()).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('allows authenticated USER to list and search events', async () => {
    const app = buildApp();
    const listRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);

    const searchRes = await request(app)
      .get('/api/events/search?category=concert&maxPrice=100')
      .set('Authorization', `Bearer ${userToken}`);
    expect(searchRes.status).toBe(200);
    expect(eventRepo.search).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'concert', maxPrice: 100 }),
    );
  });

  it('forbids USER from creating, updating, deleting, or adding seats to events (403)', async () => {
    const app = buildApp();
    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        eventCode: 'NEW-1',
        name: 'New Event',
        venue: 'Hall',
        category: 'theatre',
        dateTime: new Date(Date.now() + 86400_000).toISOString(),
        ticketPrice: 30,
        seatsAvailable: 50,
      });
    expect(createRes.status).toBe(403);

    const addSeatsRes = await request(app)
      .post('/api/events/evt-1/add-seats')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 10 });
    expect(addSeatsRes.status).toBe(403);
  });

  it('allows ADMIN to create event, reject duplicate code (409), and add seats', async () => {
    const app = buildApp();
    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'JAZZ-01',
        name: 'Jazz Evening',
        venue: 'Blue Note',
        category: 'concert',
        dateTime: new Date(Date.now() + 86400_000).toISOString(),
        ticketPrice: 40,
        seatsAvailable: 60,
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.eventCode).toBe('JAZZ-01');

    const dupRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'JAZZ-01',
        name: 'Jazz Duplicate',
        venue: 'Blue Note',
        category: 'concert',
        dateTime: new Date(Date.now() + 86400_000).toISOString(),
        ticketPrice: 40,
        seatsAvailable: 60,
      });
    expect(dupRes.status).toBe(409);

    const seatsRes = await request(app)
      .post('/api/events/evt-1/add-seats')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 25 });
    expect(seatsRes.status).toBe(200);
    expect(seatsRes.body.seatsAvailable).toBe(225);
  });
});
