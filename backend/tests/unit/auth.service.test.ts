import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from '../../src/services/auth.service';
import { IUserRepository, UserEntity } from '../../src/domain/interfaces';
import { ConflictError, UnauthorizedError } from '../../src/domain/errors';

describe('AuthService', () => {
  let userRepo: IUserRepository;
  let authService: AuthService;

  const sampleUser: UserEntity = {
    id: 'user-1',
    name: 'Alice',
    email: 'alice@example.com',
    passwordHash: '',
    role: 'USER',
    createdAt: new Date('2026-01-01T00:00:00Z'),
  };

  beforeEach(() => {
    userRepo = {
      findByEmail: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
    };
    authService = new AuthService(userRepo, 'test-jwt-secret-key-at-least-32-chars', '1h');
  });

  describe('register', () => {
    it('creates a new user with hashed password, USER role, and returns a JWT token', async () => {
      vi.mocked(userRepo.findByEmail).mockResolvedValue(null);
      vi.mocked(userRepo.create).mockImplementation(async (data) => ({
        ...sampleUser,
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role ?? 'USER',
      }));

      const result = await authService.register({
        name: 'Alice',
        email: 'Alice@Example.com',
        password: 'Password123!',
      });

      expect(userRepo.findByEmail).toHaveBeenCalledWith('alice@example.com');
      expect(userRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Alice',
          email: 'alice@example.com',
          role: 'USER',
        }),
      );
      const createCall = vi.mocked(userRepo.create).mock.calls[0][0];
      expect(createCall.passwordHash).not.toBe('Password123!');
      expect(result.token).toBeTruthy();
      expect(result.user).toEqual({
        id: 'user-1',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'USER',
      });
    });

    it('throws ConflictError when email is already registered', async () => {
      vi.mocked(userRepo.findByEmail).mockResolvedValue(sampleUser);

      await expect(
        authService.register({
          name: 'Alice',
          email: 'alice@example.com',
          password: 'Password123!',
        }),
      ).rejects.toThrow(ConflictError);

      expect(userRepo.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('returns token and user profile when credentials are valid', async () => {
      vi.mocked(userRepo.findByEmail).mockResolvedValue(null);
      let storedHash = '';
      vi.mocked(userRepo.create).mockImplementation(async (data) => {
        storedHash = data.passwordHash;
        return { ...sampleUser, passwordHash: storedHash };
      });
      await authService.register({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      vi.mocked(userRepo.findByEmail).mockResolvedValue({
        ...sampleUser,
        passwordHash: storedHash,
      });

      const result = await authService.login({
        email: 'ALICE@example.com',
        password: 'Password123!',
      });

      expect(result.token).toBeTruthy();
      expect(result.user.email).toBe('alice@example.com');
    });

    it('throws UnauthorizedError when user does not exist', async () => {
      vi.mocked(userRepo.findByEmail).mockResolvedValue(null);

      await expect(
        authService.login({ email: 'missing@example.com', password: 'Password123!' }),
      ).rejects.toThrow(UnauthorizedError);
    });

    it('throws UnauthorizedError when password is incorrect', async () => {
      vi.mocked(userRepo.findByEmail).mockResolvedValue({
        ...sampleUser,
        passwordHash: '$2a$10$invalidhashplaceholdervalue00000000000000000000000000',
      });

      await expect(
        authService.login({ email: 'alice@example.com', password: 'WrongPassword!' }),
      ).rejects.toThrow(UnauthorizedError);
    });
  });
});
