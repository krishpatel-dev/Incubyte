import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const daysFromNow = (days: number, hour = 19, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
};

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
    // Concerts (15)
    { eventCode: 'CONC-2026-01', name: 'Midnight Symphony Live', venue: 'Nehru Centre Auditorium, Mumbai', category: 'concert', dateTime: daysFromNow(4, 19, 30), ticketPrice: 1499, seatsAvailable: 120 },
    { eventCode: 'CONC-2026-02', name: 'Arijit Singh: Soulful Nights Tour', venue: 'DY Patil Stadium, Navi Mumbai', category: 'concert', dateTime: daysFromNow(8, 19, 0), ticketPrice: 2999, seatsAvailable: 420 },
    { eventCode: 'CONC-2026-03', name: 'Prateek Kuhad — Silhouettes Tour', venue: 'Sardar Patel Stadium, Ahmedabad', category: 'concert', dateTime: daysFromNow(11, 20, 0), ticketPrice: 1299, seatsAvailable: 85 },
    { eventCode: 'CONC-2026-04', name: 'When Chai Met Toast: Acoustic Evening', venue: 'Jayamahal Palace, Bengaluru', category: 'concert', dateTime: daysFromNow(6, 18, 30), ticketPrice: 899, seatsAvailable: 14 },
    { eventCode: 'CONC-2026-05', name: 'Sunburn Arena: Martin Garrix', venue: 'Mahalaxmi Racecourse, Mumbai', category: 'concert', dateTime: daysFromNow(15, 17, 0), ticketPrice: 3499, seatsAvailable: 600 },
    { eventCode: 'CONC-2026-06', name: 'Ritviz & Nucleya: Bass Yatra', venue: 'JLN Stadium, New Delhi', category: 'concert', dateTime: daysFromNow(19, 18, 0), ticketPrice: 1599, seatsAvailable: 210 },
    { eventCode: 'CONC-2026-07', name: 'The Local Train — Homecoming', venue: 'Phoenix Marketcity, Pune', category: 'concert', dateTime: daysFromNow(9, 19, 30), ticketPrice: 999, seatsAvailable: 64 },
    { eventCode: 'CONC-2026-08', name: 'Zakir Hussain: Masters of Percussion', venue: 'Tata Theatre, NCPA, Mumbai', category: 'concert', dateTime: daysFromNow(14, 19, 0), ticketPrice: 2200, seatsAvailable: 9 },
    { eventCode: 'CONC-2026-09', name: 'Anuv Jain: Guldasta Live', venue: 'Gachibowli Indoor Stadium, Hyderabad', category: 'concert', dateTime: daysFromNow(22, 19, 30), ticketPrice: 1199, seatsAvailable: 175 },
    { eventCode: 'CONC-2026-10', name: 'Coke Studio Bharat Live', venue: 'Sabarmati Riverfront, Ahmedabad', category: 'concert', dateTime: daysFromNow(27, 19, 0), ticketPrice: 1799, seatsAvailable: 320 },
    { eventCode: 'CONC-2026-11', name: 'Indie Folk & Jazz Under the Stars', venue: 'Vagator Hilltop, Goa', category: 'concert', dateTime: daysFromNow(13, 20, 0), ticketPrice: 1099, seatsAvailable: 95 },
    { eventCode: 'CONC-2026-12', name: 'Shreya Ghoshal: All Hearts Tour', venue: 'Netaji Indoor Stadium, Kolkata', category: 'concert', dateTime: daysFromNow(24, 19, 0), ticketPrice: 2499, seatsAvailable: 140 },
    { eventCode: 'CONC-2026-13', name: 'Sitar & Electronica: Rishab Sharma', venue: 'Birla Auditorium, Jaipur', category: 'concert', dateTime: daysFromNow(16, 19, 30), ticketPrice: 1350, seatsAvailable: 52 },
    { eventCode: 'CONC-2026-14', name: 'Bangalore Philharmonic: Winter Gala', venue: 'Chowdiah Memorial Hall, Bengaluru', category: 'concert', dateTime: daysFromNow(21, 18, 30), ticketPrice: 1650, seatsAvailable: 0 },
    { eventCode: 'CONC-2026-15', name: 'AR Rahman: The Wonderment Tour', venue: 'Nehru Indoor Stadium, Chennai', category: 'concert', dateTime: daysFromNow(30, 19, 0), ticketPrice: 3999, seatsAvailable: 310 },

    // Theatre & Comedy (13)
    { eventCode: 'THTR-2026-01', name: 'The Glass Menagerie', venue: 'Prithvi Theatre, Mumbai', category: 'theatre', dateTime: daysFromNow(3, 19, 0), ticketPrice: 650, seatsAvailable: 45 },
    { eventCode: 'THTR-2026-02', name: 'Mughal-e-Azam: The Musical', venue: 'Jamshed Bhabha Theatre, Mumbai', category: 'theatre', dateTime: daysFromNow(7, 19, 30), ticketPrice: 2500, seatsAvailable: 32 },
    { eventCode: 'THTR-2026-03', name: 'Zakir Khan: Papa Yaar Live', venue: 'Tagore Hall, Ahmedabad', category: 'theatre', dateTime: daysFromNow(5, 20, 0), ticketPrice: 999, seatsAvailable: 12 },
    { eventCode: 'THTR-2026-04', name: 'Waiting for Godot', venue: 'Ranga Shankara, Bengaluru', category: 'theatre', dateTime: daysFromNow(10, 19, 30), ticketPrice: 499, seatsAvailable: 70 },
    { eventCode: 'THTR-2026-05', name: 'Abhishek Upmanyu: Toxic Tour', venue: 'Siri Fort Auditorium, New Delhi', category: 'theatre', dateTime: daysFromNow(12, 20, 0), ticketPrice: 799, seatsAvailable: 58 },
    { eventCode: 'THTR-2026-06', name: 'Hamlet: Contemporary Adaptation', venue: 'Kamani Auditorium, New Delhi', category: 'theatre', dateTime: daysFromNow(17, 18, 30), ticketPrice: 550, seatsAvailable: 90 },
    { eventCode: 'THTR-2026-07', name: 'Kenny Sebastian: Professor of Tomfoolery', venue: 'Balgandharva Rangmandir, Pune', category: 'theatre', dateTime: daysFromNow(14, 20, 30), ticketPrice: 899, seatsAvailable: 18 },
    { eventCode: 'THTR-2026-08', name: 'Kala Ghoda Improv Collective', venue: 'G5A Warehouse, Mumbai', category: 'theatre', dateTime: daysFromNow(6, 20, 0), ticketPrice: 399, seatsAvailable: 40 },
    { eventCode: 'THTR-2026-09', name: 'The Phantom of the Opera — Stage Tribute', venue: 'Royal Opera House, Mumbai', category: 'theatre', dateTime: daysFromNow(20, 19, 0), ticketPrice: 1899, seatsAvailable: 28 },
    { eventCode: 'THTR-2026-10', name: 'Biswa Kalyan Rath: Mood Kharab', venue: 'Shilpakala Vedika, Hyderabad', category: 'theatre', dateTime: daysFromNow(23, 19, 30), ticketPrice: 749, seatsAvailable: 110 },
    { eventCode: 'THTR-2026-11', name: 'Ghashiram Kotwal', venue: 'Bharat Bhavan, Bhopal', category: 'theatre', dateTime: daysFromNow(26, 18, 30), ticketPrice: 350, seatsAvailable: 85 },
    { eventCode: 'THTR-2026-12', name: 'Samay Raina: Unfiltered Live', venue: 'Pandit Dindayal Upadhyay Hall, Ahmedabad', category: 'theatre', dateTime: daysFromNow(18, 20, 0), ticketPrice: 1299, seatsAvailable: 6 },
    { eventCode: 'THTR-2026-13', name: 'A Streetcar Named Desire', venue: 'Alliance Francaise, Chennai', category: 'theatre', dateTime: daysFromNow(29, 19, 0), ticketPrice: 450, seatsAvailable: 65 },

    // Sports (11)
    { eventCode: 'SPRT-2026-01', name: 'Premier T20 Night Clash', venue: 'Narendra Modi Stadium, Ahmedabad', category: 'sports', dateTime: daysFromNow(9, 19, 30), ticketPrice: 2499, seatsAvailable: 250 },
    { eventCode: 'SPRT-2026-02', name: 'Mumbai vs Bengaluru: Super Over Showdown', venue: 'Wankhede Stadium, Mumbai', category: 'sports', dateTime: daysFromNow(13, 19, 30), ticketPrice: 3200, seatsAvailable: 190 },
    { eventCode: 'SPRT-2026-03', name: 'ISL Derby: Bengaluru FC vs Kerala Blasters', venue: 'Sree Kanteerava Stadium, Bengaluru', category: 'sports', dateTime: daysFromNow(7, 19, 30), ticketPrice: 599, seatsAvailable: 340 },
    { eventCode: 'SPRT-2026-04', name: 'Pro Kabaddi: Gujarat Giants vs Puneri Paltan', venue: 'EKA Arena, Ahmedabad', category: 'sports', dateTime: daysFromNow(5, 20, 0), ticketPrice: 499, seatsAvailable: 160 },
    { eventCode: 'SPRT-2026-05', name: 'India Open Badminton Finals', venue: 'KD Jadhav Indoor Hall, New Delhi', category: 'sports', dateTime: daysFromNow(16, 15, 0), ticketPrice: 1200, seatsAvailable: 75 },
    { eventCode: 'SPRT-2026-06', name: 'Mumbai Midnight Half Marathon', venue: 'Bandra Kurla Complex, Mumbai', category: 'sports', dateTime: daysFromNow(21, 5, 30), ticketPrice: 1100, seatsAvailable: 500 },
    { eventCode: 'SPRT-2026-07', name: 'Tata Open Tennis Quarterfinals', venue: 'Balewadi Stadium, Pune', category: 'sports', dateTime: daysFromNow(18, 16, 0), ticketPrice: 899, seatsAvailable: 130 },
    { eventCode: 'SPRT-2026-08', name: 'Chennai Super Kings Fan Cup', venue: 'MA Chidambaram Stadium, Chennai', category: 'sports', dateTime: daysFromNow(25, 19, 30), ticketPrice: 1999, seatsAvailable: 22 },
    { eventCode: 'SPRT-2026-09', name: 'Kolkata Football Classic: Mohun Bagan vs East Bengal', venue: 'Salt Lake Stadium, Kolkata', category: 'sports', dateTime: daysFromNow(28, 17, 30), ticketPrice: 450, seatsAvailable: 800 },
    { eventCode: 'SPRT-2026-10', name: 'Formula E Street Exhibition', venue: 'Hussain Sagar Circuit, Hyderabad', category: 'sports', dateTime: daysFromNow(33, 14, 0), ticketPrice: 4999, seatsAvailable: 95 },
    { eventCode: 'SPRT-2026-11', name: 'Jaipur Pink Panthers Home Opener', venue: 'Sawai Mansingh Indoor Stadium, Jaipur', category: 'sports', dateTime: daysFromNow(11, 20, 0), ticketPrice: 550, seatsAvailable: 145 },

    // Conferences (11)
    { eventCode: 'CONF-2026-01', name: 'Software Craftsmanship Summit', venue: 'Tagore Hall, Ahmedabad', category: 'conference', dateTime: daysFromNow(12, 9, 30), ticketPrice: 999, seatsAvailable: 80 },
    { eventCode: 'CONF-2026-02', name: 'React India & Frontend Conf', venue: 'The LaLiT Golf Resort, Goa', category: 'conference', dateTime: daysFromNow(20, 9, 0), ticketPrice: 3999, seatsAvailable: 150 },
    { eventCode: 'CONF-2026-03', name: 'AI Engineering & LLM Systems Forum', venue: 'NIMHANS Convention Centre, Bengaluru', category: 'conference', dateTime: daysFromNow(8, 10, 0), ticketPrice: 2499, seatsAvailable: 19 },
    { eventCode: 'CONF-2026-04', name: 'Cloud Native & Kubernetes Day', venue: 'HICC Novotel, Hyderabad', category: 'conference', dateTime: daysFromNow(15, 9, 30), ticketPrice: 1499, seatsAvailable: 200 },
    { eventCode: 'CONF-2026-05', name: 'Product Design & UX Leadership Summit', venue: 'Jio World Convention Centre, Mumbai', category: 'conference', dateTime: daysFromNow(22, 10, 0), ticketPrice: 2999, seatsAvailable: 110 },
    { eventCode: 'CONF-2026-06', name: 'FinTech & Payments Builders Meet', venue: 'Taj Palace, New Delhi', category: 'conference', dateTime: daysFromNow(19, 9, 30), ticketPrice: 3499, seatsAvailable: 65 },
    { eventCode: 'CONF-2026-07', name: 'TypeScript & Node.js Deep Dive', venue: 'JW Marriott, Pune', category: 'conference', dateTime: daysFromNow(10, 10, 0), ticketPrice: 1299, seatsAvailable: 90 },
    { eventCode: 'CONF-2026-08', name: 'Startup Founders & Seed Summit', venue: 'IIM Ahmedabad Auditorium, Ahmedabad', category: 'conference', dateTime: daysFromNow(24, 9, 30), ticketPrice: 1799, seatsAvailable: 55 },
    { eventCode: 'CONF-2026-09', name: 'Cybersecurity & AppSec Conclave', venue: 'ITC Grand Chola, Chennai', category: 'conference', dateTime: daysFromNow(29, 9, 0), ticketPrice: 2199, seatsAvailable: 125 },
    { eventCode: 'CONF-2026-10', name: 'Open Source India Meetup', venue: 'Science City Auditorium, Kolkata', category: 'conference', dateTime: daysFromNow(17, 10, 0), ticketPrice: 499, seatsAvailable: 240 },
    { eventCode: 'CONF-2026-11', name: 'Data & Distributed Systems Workshop', venue: 'Marriott Convention Centre, Jaipur', category: 'conference', dateTime: daysFromNow(31, 9, 30), ticketPrice: 1599, seatsAvailable: 70 },
  ];

  for (const event of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {
        name: event.name,
        venue: event.venue,
        category: event.category,
        dateTime: event.dateTime,
        ticketPrice: event.ticketPrice,
      },
      create: event,
    });
  }

  console.log(`Seeded admin user (admin@stagepass.dev / Admin@123) and ${sampleEvents.length} upcoming events.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
