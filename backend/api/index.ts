import { PrismaClient } from '@prisma/client';
import { loadEnv } from '../src/config/env';
import { createApp } from '../src/app';
import { PrismaUserRepository } from '../src/repositories/prisma-user.repository';
import { PrismaEventRepository } from '../src/repositories/prisma-event.repository';
import { PrismaBookingRepository } from '../src/repositories/prisma-booking.repository';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

const env = loadEnv();

const app = createApp({
  userRepo: new PrismaUserRepository(prisma),
  eventRepo: new PrismaEventRepository(prisma),
  bookingRepo: new PrismaBookingRepository(prisma),
  jwtSecret: env.JWT_SECRET,
  jwtExpiresIn: env.JWT_EXPIRES_IN,
  corsOrigin: env.CORS_ORIGIN,
});

export default app;
