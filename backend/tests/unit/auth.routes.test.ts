import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app';
import { IUserRepository, IEventRepository, IBookingRepository, UserEntity } from '../../src/domain/interfaces';

describe('Auth Routes', () => {
  let users: UserEntity[];
  let userRepo: IUserRepository;
  let eventRepo: IEventRepository;
  let bookingRepo: IBookingRepository;

  beforeEach(() => {
    users = [];
    userRepo = {
      findByEmail: vi.fn(async (email) => users.find((u) => u.email === email) ?? null),
      findById: vi.fn(async (id) => users.find((u) => u.id === id) ?? null),
      create: vi.fn(async (data) => {
        const user: UserEntity = {
          id: `user-${users.length + 1}`,
          name: data.name,
          email: data.email,
          passwordHash: data.passwordHash,
          role: data.role ?? 'USER',
          createdAt: new Date(),
        };
        users.push(user);
        return user;
      }),
    };
    eventRepo = {} as IEventRepository;
    bookingRepo = {} as IBookingRepository;
  });

  it('POST /api/auth/register creates user and returns 201 with token', async () => {
    const app = createApp({
      userRepo,
      eventRepo,
      bookingRepo,
      jwtSecret: 'test-jwt-secret-key-at-least-32-chars',
      jwtExpiresIn: '1h',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Krish',
      email: 'krish@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTypeOf('string');
    expect(res.body.user).toEqual({
      id: 'user-1',
      name: 'Krish',
      email: 'krish@example.com',
      role: 'USER',
    });
  });

  it('POST /api/auth/register rejects invalid payload with 400', async () => {
    const app = createApp({
      userRepo,
      eventRepo,
      bookingRepo,
      jwtSecret: 'test-jwt-secret-key-at-least-32-chars',
      jwtExpiresIn: '1h',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });

  it('POST /api/auth/login authenticates existing user and returns 200', async () => {
    const app = createApp({
      userRepo,
      eventRepo,
      bookingRepo,
      jwtSecret: 'test-jwt-secret-key-at-least-32-chars',
      jwtExpiresIn: '1h',
    });

    await request(app).post('/api/auth/register').send({
      name: 'Krish',
      email: 'krish@example.com',
      password: 'Password123!',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'krish@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTypeOf('string');
  });
});
