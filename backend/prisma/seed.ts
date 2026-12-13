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
    // Concerts — Real 2026 Tours & Festivals (15)
    { eventCode: 'CONC-2026-01', name: 'Diljit Dosanjh: AURA India Tour', venue: 'DY Patil Stadium, Navi Mumbai', category: 'concert', dateTime: daysFromNow(4, 19, 30), ticketPrice: 2999, seatsAvailable: 420 },
    { eventCode: 'CONC-2026-02', name: 'Shreya Ghoshal: The Unstoppable Tour', venue: 'Sardar Patel Stadium, Ahmedabad', category: 'concert', dateTime: daysFromNow(8, 19, 0), ticketPrice: 2499, seatsAvailable: 140 },
    { eventCode: 'CONC-2026-03', name: 'Fred again.. Live in India', venue: 'Mahalaxmi Racecourse, Mumbai', category: 'concert', dateTime: daysFromNow(11, 18, 30), ticketPrice: 3499, seatsAvailable: 310 },
    { eventCode: 'CONC-2026-04', name: 'Lollapalooza India 2026', venue: 'Mahalaxmi Racecourse, Mumbai', category: 'concert', dateTime: daysFromNow(15, 16, 0), ticketPrice: 4999, seatsAvailable: 600 },
    { eventCode: 'CONC-2026-05', name: 'Sunburn Festival 2026', venue: 'Vagator Hilltop, Goa', category: 'concert', dateTime: daysFromNow(19, 17, 0), ticketPrice: 3999, seatsAvailable: 520 },
    { eventCode: 'CONC-2026-06', name: 'Darshan Raval: Love Letters Tour', venue: 'Dome SVP Stadium, Mumbai', category: 'concert', dateTime: daysFromNow(6, 19, 30), ticketPrice: 1499, seatsAvailable: 14 },
    { eventCode: 'CONC-2026-07', name: 'Arijit Singh Live in Concert', venue: 'NICE Grounds, Bengaluru', category: 'concert', dateTime: daysFromNow(9, 19, 0), ticketPrice: 2799, seatsAvailable: 210 },
    { eventCode: 'CONC-2026-08', name: 'Prateek Kuhad: Silhouettes Tour', venue: 'Leisure Valley Ground, Gurugram', category: 'concert', dateTime: daysFromNow(14, 19, 30), ticketPrice: 1299, seatsAvailable: 85 },
    { eventCode: 'CONC-2026-09', name: 'AR Rahman: The Wonderment Tour', venue: 'Nehru Indoor Stadium, Chennai', category: 'concert', dateTime: daysFromNow(30, 19, 0), ticketPrice: 3999, seatsAvailable: 290 },
    { eventCode: 'CONC-2026-10', name: 'Zakir Hussain: Masters of Percussion', venue: 'Tata Theatre, NCPA, Mumbai', category: 'concert', dateTime: daysFromNow(13, 19, 0), ticketPrice: 2200, seatsAvailable: 9 },
    { eventCode: 'CONC-2026-11', name: 'Anuv Jain: Guldasta India Tour', venue: 'Gachibowli Stadium, Hyderabad', category: 'concert', dateTime: daysFromNow(22, 19, 30), ticketPrice: 1199, seatsAvailable: 175 },
    { eventCode: 'CONC-2026-12', name: 'Ritviz & Nucleya: Bass Yatra', venue: 'JLN Stadium, New Delhi', category: 'concert', dateTime: daysFromNow(24, 18, 0), ticketPrice: 1599, seatsAvailable: 190 },
    { eventCode: 'CONC-2026-13', name: 'When Chai Met Toast: Acoustic Live', venue: 'Jayamahal Palace, Bengaluru', category: 'concert', dateTime: daysFromNow(16, 18, 30), ticketPrice: 899, seatsAvailable: 64 },
    { eventCode: 'CONC-2026-14', name: 'Coke Studio Bharat Live', venue: 'Sabarmati Riverfront, Ahmedabad', category: 'concert', dateTime: daysFromNow(27, 19, 0), ticketPrice: 1799, seatsAvailable: 0 },
    { eventCode: 'CONC-2026-15', name: 'The Local Train: Homecoming', venue: 'Phoenix Marketcity, Pune', category: 'concert', dateTime: daysFromNow(21, 19, 30), ticketPrice: 999, seatsAvailable: 75 },

    // Theatre & Comedy — Real 2026 Shows & Tours (13)
    { eventCode: 'THTR-2026-01', name: 'Mere Krishn: The Musical', venue: 'The Grand Theatre, NMACC, Mumbai', category: 'theatre', dateTime: daysFromNow(3, 19, 0), ticketPrice: 1999, seatsAvailable: 45 },
    { eventCode: 'THTR-2026-02', name: 'Gaurav Gupta Live — India Tour', venue: 'Siri Fort Auditorium, New Delhi', category: 'theatre', dateTime: daysFromNow(7, 20, 0), ticketPrice: 999, seatsAvailable: 32 },
    { eventCode: 'THTR-2026-03', name: 'Samay Raina: Unfiltered Live', venue: 'Pandit Dindayal Upadhyay Hall, Ahmedabad', category: 'theatre', dateTime: daysFromNow(5, 20, 0), ticketPrice: 1299, seatsAvailable: 12 },
    { eventCode: 'THTR-2026-04', name: 'Jimmy Carr: Laughs Funny India Tour', venue: 'Shanmukhananda Hall, Mumbai', category: 'theatre', dateTime: daysFromNow(10, 20, 0), ticketPrice: 2499, seatsAvailable: 70 },
    { eventCode: 'THTR-2026-05', name: 'Mughal-e-Azam: The Musical', venue: 'Jamshed Bhabha Theatre, Mumbai', category: 'theatre', dateTime: daysFromNow(12, 19, 30), ticketPrice: 2500, seatsAvailable: 58 },
    { eventCode: 'THTR-2026-06', name: 'Zakir Khan: Papa Yaar Live', venue: 'Tagore Hall, Ahmedabad', category: 'theatre', dateTime: daysFromNow(17, 20, 0), ticketPrice: 999, seatsAvailable: 90 },
    { eventCode: 'THTR-2026-07', name: 'Rahul Subramanian: Who Are You?', venue: 'Good Shepherd Auditorium, Bengaluru', category: 'theatre', dateTime: daysFromNow(14, 20, 30), ticketPrice: 899, seatsAvailable: 18 },
    { eventCode: 'THTR-2026-08', name: 'Kunal Kamra: Fresh Material', venue: 'Jagriti Theatre, Bengaluru', category: 'theatre', dateTime: daysFromNow(6, 20, 0), ticketPrice: 799, seatsAvailable: 40 },
    { eventCode: 'THTR-2026-09', name: 'The Glass Menagerie', venue: 'Prithvi Theatre, Mumbai', category: 'theatre', dateTime: daysFromNow(20, 19, 0), ticketPrice: 650, seatsAvailable: 28 },
    { eventCode: 'THTR-2026-10', name: 'Waiting for Godot', venue: 'Ranga Shankara, Bengaluru', category: 'theatre', dateTime: daysFromNow(23, 19, 30), ticketPrice: 499, seatsAvailable: 110 },
    { eventCode: 'THTR-2026-11', name: 'Abhishek Upmanyu: Toxic Tour', venue: 'Kamani Auditorium, New Delhi', category: 'theatre', dateTime: daysFromNow(26, 20, 0), ticketPrice: 899, seatsAvailable: 85 },
    { eventCode: 'THTR-2026-12', name: 'Kenny Sebastian: Professor of Tomfoolery', venue: 'Balgandharva Rangmandir, Pune', category: 'theatre', dateTime: daysFromNow(18, 20, 0), ticketPrice: 899, seatsAvailable: 6 },
    { eventCode: 'THTR-2026-13', name: 'Biswa Kalyan Rath: Mood Kharab', venue: 'Shilpakala Vedika, Hyderabad', category: 'theatre', dateTime: daysFromNow(29, 19, 30), ticketPrice: 749, seatsAvailable: 65 },

    // Sports — Real 2026 Tournaments & Fixtures (11)
    { eventCode: 'SPRT-2026-01', name: 'ICC T20 World Cup: India vs Australia', venue: 'Narendra Modi Stadium, Ahmedabad', category: 'sports', dateTime: daysFromNow(9, 19, 30), ticketPrice: 3499, seatsAvailable: 250 },
    { eventCode: 'SPRT-2026-02', name: 'IPL 2026: Mumbai Indians vs RCB', venue: 'Wankhede Stadium, Mumbai', category: 'sports', dateTime: daysFromNow(13, 19, 30), ticketPrice: 3200, seatsAvailable: 190 },
    { eventCode: 'SPRT-2026-03', name: 'WPL 2026: Championship Final', venue: 'M. Chinnaswamy Stadium, Bengaluru', category: 'sports', dateTime: daysFromNow(7, 19, 30), ticketPrice: 999, seatsAvailable: 340 },
    { eventCode: 'SPRT-2026-04', name: 'Yonex-Sunrise India Open 2026', venue: 'KD Jadhav Indoor Hall, New Delhi', category: 'sports', dateTime: daysFromNow(5, 15, 0), ticketPrice: 1200, seatsAvailable: 160 },
    { eventCode: 'SPRT-2026-05', name: 'ISL 2026: Bengaluru FC vs Kerala Blasters', venue: 'Sree Kanteerava Stadium, Bengaluru', category: 'sports', dateTime: daysFromNow(16, 19, 30), ticketPrice: 599, seatsAvailable: 275 },
    { eventCode: 'SPRT-2026-06', name: 'Pro Kabaddi 2026: Gujarat vs Puneri Paltan', venue: 'EKA Arena, Ahmedabad', category: 'sports', dateTime: daysFromNow(21, 20, 0), ticketPrice: 499, seatsAvailable: 180 },
    { eventCode: 'SPRT-2026-07', name: 'Bengaluru Open ATP 125 Tennis', venue: 'KSLTA Stadium, Bengaluru', category: 'sports', dateTime: daysFromNow(18, 16, 0), ticketPrice: 899, seatsAvailable: 130 },
    { eventCode: 'SPRT-2026-08', name: 'Davis Cup Qualifiers: India Tie', venue: 'DLTA Complex, New Delhi', category: 'sports', dateTime: daysFromNow(25, 14, 0), ticketPrice: 1100, seatsAvailable: 22 },
    { eventCode: 'SPRT-2026-09', name: 'Syed Modi International Badminton', venue: 'BBD Indoor Stadium, Lucknow', category: 'sports', dateTime: daysFromNow(28, 16, 0), ticketPrice: 650, seatsAvailable: 210 },
    { eventCode: 'SPRT-2026-10', name: 'Kolkata Derby: Mohun Bagan vs East Bengal', venue: 'Salt Lake Stadium, Kolkata', category: 'sports', dateTime: daysFromNow(33, 17, 30), ticketPrice: 450, seatsAvailable: 800 },
    { eventCode: 'SPRT-2026-11', name: 'IPL 2026: CSK vs KKR', venue: 'MA Chidambaram Stadium, Chennai', category: 'sports', dateTime: daysFromNow(11, 19, 30), ticketPrice: 2499, seatsAvailable: 145 },

    // Conferences — Real 2026 Tech & Developer Summits (11)
    { eventCode: 'CONF-2026-01', name: 'Bengaluru Tech Summit 2026 (BTS)', venue: 'BIEC, Bengaluru', category: 'conference', dateTime: daysFromNow(12, 9, 30), ticketPrice: 1999, seatsAvailable: 180 },
    { eventCode: 'CONF-2026-02', name: 'WeAreDevelopers Conference India 2026', venue: 'KTPO Convention Centre, Bengaluru', category: 'conference', dateTime: daysFromNow(20, 9, 0), ticketPrice: 3999, seatsAvailable: 150 },
    { eventCode: 'CONF-2026-03', name: 'Black Hat India 2026', venue: 'Sheraton Grand, Brigade Gateway, Bengaluru', category: 'conference', dateTime: daysFromNow(8, 9, 30), ticketPrice: 4999, seatsAvailable: 19 },
    { eventCode: 'CONF-2026-04', name: 'KubeCon + CloudNativeCon India 2026', venue: 'Jio World Convention Centre, Mumbai', category: 'conference', dateTime: daysFromNow(15, 9, 0), ticketPrice: 2999, seatsAvailable: 200 },
    { eventCode: 'CONF-2026-05', name: 'AWS Summit Bengaluru 2026', venue: 'BIEC, Bengaluru', category: 'conference', dateTime: daysFromNow(22, 9, 30), ticketPrice: 999, seatsAvailable: 310 },
    { eventCode: 'CONF-2026-06', name: 'AWS Summit Mumbai 2026', venue: 'Jio World Convention Centre, Mumbai', category: 'conference', dateTime: daysFromNow(19, 9, 30), ticketPrice: 999, seatsAvailable: 265 },
    { eventCode: 'CONF-2026-07', name: 'Cypher 2026: AI & Data Conference', venue: 'Radisson Blu, Bengaluru', category: 'conference', dateTime: daysFromNow(10, 10, 0), ticketPrice: 3499, seatsAvailable: 90 },
    { eventCode: 'CONF-2026-08', name: 'DevFest Hyderabad 2026', venue: 'JRC Convention Centre, Hyderabad', category: 'conference', dateTime: daysFromNow(24, 9, 30), ticketPrice: 499, seatsAvailable: 255 },
    { eventCode: 'CONF-2026-09', name: 'DevNext 2026: AI Engineering', venue: 'HICC Novotel, Hyderabad', category: 'conference', dateTime: daysFromNow(29, 9, 0), ticketPrice: 1499, seatsAvailable: 125 },
    { eventCode: 'CONF-2026-10', name: 'India AI Impact Summit 2026', venue: 'Bharat Mandapam, New Delhi', category: 'conference', dateTime: daysFromNow(17, 10, 0), ticketPrice: 1299, seatsAvailable: 240 },
    { eventCode: 'CONF-2026-11', name: 'DevSparks 2026: Delhi Edition', venue: 'The Lalit, New Delhi', category: 'conference', dateTime: daysFromNow(31, 9, 30), ticketPrice: 799, seatsAvailable: 140 },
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

  console.log(`Seeded admin user (admin@stagepass.dev / Admin@123) and ${sampleEvents.length} real 2026 events.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
