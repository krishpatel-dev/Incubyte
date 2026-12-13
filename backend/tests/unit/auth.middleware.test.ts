import { describe, it, expect, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authenticate, requireAdmin } from '../../src/middleware/auth.middleware';
import { UnauthorizedError, ForbiddenError } from '../../src/domain/errors';

const SECRET = 'test-jwt-secret-key-at-least-32-chars';

function createMockRes(): Response {
  return {} as Response;
}

describe('Auth Middleware', () => {
  it('calls next with UnauthorizedError when Authorization header is missing', () => {
    const req = { headers: {} } as Request;
    const next = vi.fn() as NextFunction;

    authenticate(SECRET)(req, createMockRes(), next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('calls next with UnauthorizedError when token is invalid', () => {
    const req = { headers: { authorization: 'Bearer invalid.token.here' } } as Request;
    const next = vi.fn() as NextFunction;

    authenticate(SECRET)(req, createMockRes(), next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('attaches user payload to req.user when token is valid', () => {
    const token = jwt.sign({ sub: 'u1', email: 'a@b.com', role: 'USER' }, SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } } as Request;
    const next = vi.fn() as NextFunction;

    authenticate(SECRET)(req, createMockRes(), next);

    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({ id: 'u1', email: 'a@b.com', role: 'USER' });
  });

  it('requireAdmin allows ADMIN role and rejects USER role with ForbiddenError', () => {
    const nextUser = vi.fn() as NextFunction;
    requireAdmin({ user: { id: 'u1', email: 'a@b.com', role: 'USER' } } as Request, createMockRes(), nextUser);
    expect(nextUser).toHaveBeenCalledWith(expect.any(ForbiddenError));

    const nextAdmin = vi.fn() as NextFunction;
    requireAdmin({ user: { id: 'a1', email: 'admin@b.com', role: 'ADMIN' } } as Request, createMockRes(), nextAdmin);
    expect(nextAdmin).toHaveBeenCalledWith();
  });
});
