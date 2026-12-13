import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@stagepass.dev';
  const passwordHash = await bcrypt.hash('Admin@123', 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'StagePass Admin',
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
    },
  });

  const sampleEvents = [
    {
      eventCode: 'CONC-2026-01',
      name: 'Midnight Symphony Live',
      venue: 'Nehru Centre Auditorium, Mumbai',
      category: 'concert',
      dateTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      ticketPrice: 1499.0,
      seatsAvailable: 120,
    },
    {
      eventCode: 'CONF-2026-02',
      name: 'Software Craftsmanship Summit',
      venue: 'Tagore Hall, Ahmedabad',
      category: 'conference',
      dateTime: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
      ticketPrice: 999.0,
      seatsAvailable: 80,
    },
    {
      eventCode: 'SPRT-2026-03',
      name: 'Premier T20 Night Clash',
      venue: 'Narendra Modi Stadium, Ahmedabad',
      category: 'sports',
      dateTime: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      ticketPrice: 2499.0,
      seatsAvailable: 250,
    },
    {
      eventCode: 'THTR-2026-04',
      name: 'The Glass Menagerie',
      venue: 'Prithvi Theatre, Mumbai',
      category: 'theatre',
      dateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      ticketPrice: 650.0,
      seatsAvailable: 45,
    },
  ];

  for (const event of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: event,
    });
  }

  console.log('Seeded admin user (admin@stagepass.dev / Admin@123) and sample upcoming events.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
