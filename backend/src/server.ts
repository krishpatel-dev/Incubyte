import { PrismaClient } from '@prisma/client';
import { loadEnv } from './config/env';
import { createApp } from './app';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { PrismaEventRepository } from './repositories/prisma-event.repository';
import { PrismaBookingRepository } from './repositories/prisma-booking.repository';

const env = loadEnv();
const prisma = new PrismaClient();

const app = createApp({
  userRepo: new PrismaUserRepository(prisma),
  eventRepo: new PrismaEventRepository(prisma),
  bookingRepo: new PrismaBookingRepository(prisma),
  jwtSecret: env.JWT_SECRET,
  jwtExpiresIn: env.JWT_EXPIRES_IN,
  corsOrigin: env.CORS_ORIGIN,
});

const server = app.listen(env.PORT, () => {
  console.log(`Event Booking API running on http://localhost:${env.PORT}`);
});

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
