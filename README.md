# Avenue: Life happens out there.

A full-stack Event Ticket Booking System built with **Node.js, TypeScript, Express, Prisma, PostgreSQL, React, and Tailwind CSS**, engineered using **Test-Driven Development (Red → Green → Refactor)** and **SOLID** principles.

---

## Features

- **Cinematic Authentication**: JWT Bearer authentication with `USER` and `ADMIN` roles, split-screen login with an infinite 60fps CSS live-event hero, and a logout confirmation modal.
- **Event Discovery & Search**: Auto-swiping horizontal Featured Experiences carousel, 50 real 2026 events across concerts, theatre/comedy, sports, and conferences, sticky category filter pills, and expandable filters (venue, date range, price range).
- **Concurrency-Safe Ticket Booking**: Atomic PostgreSQL transactions (`prisma.$transaction`) with conditional seat decrements (`seatsAvailable >= tickets`), `totalPrice` snapshot at booking time, and disabled booking states for sold-out or past events.
- **My Bookings & Cancellation**: Ticket-stub booking history with owner-only pre-event cancellation and atomic seat restoration.
- **Admin Controls**: Role-guarded UI and API endpoints to create, edit, delete events (with unique `eventCode` enforcement) and add seats.

---

## Architecture & Tech Stack

- **Backend (`backend/`)**: Node.js + TypeScript + Express + Prisma ORM + PostgreSQL
  - **Layered SOLID Design**: `Routes → Controllers → Services → Repositories` with interface-based Dependency Inversion (`IUserRepository`, `IEventRepository`, `IBookingRepository`).
  - **Security & Validation**: `bcryptjs` password hashing, `jsonwebtoken`, Helmet, CORS, and Zod schema validation.
- **Frontend (`frontend/`)**: React 19 + TypeScript + Vite + Tailwind CSS + React Router + Lucide Icons
- **CI/CD**: GitHub Actions (`.github/workflows/ci.yml`) running typecheck, ESLint, Vitest suites, and production builds with a PostgreSQL 16 service container.

---

## Local Setup & Running

### Prerequisites
- Node.js 20+ (tested on Node v24.14.0)
- A PostgreSQL database (hosted on **Neon** — free serverless Postgres)

### 1. Backend Setup
```bash
cd backend
cp ../.env.example .env   # Paste your Neon DATABASE_URL
npm install
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed       # Seeds admin@stagepass.dev / Admin@123 + 50 real 2026 events
npm run dev               # Runs API on http://localhost:4000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev               # Runs SPA on http://localhost:5173
```

---

## Running Tests

```bash
# Backend unit & route tests + coverage (36 tests)
cd backend
npm test
npm run test:coverage

# Frontend component tests (7 tests)
cd frontend
npm test
```

See [TEST_REPORT.md](./TEST_REPORT.md) for the full test breakdown and coverage metrics.

---

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new `USER` account
- `POST /api/auth/login` — Authenticate and receive a JWT

### Events (JWT Protected)
- `GET /api/events` — List all upcoming events
- `GET /api/events/search` — Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`
- `POST /api/events` — Create event *(Admin only, enforces unique `eventCode`)*
- `PUT /api/events/:id` — Update event *(Admin only)*
- `DELETE /api/events/:id` — Delete event *(Admin only)*
- `POST /api/events/:id/add-seats` — Add seats to event *(Admin only)*

### Bookings (JWT Protected)
- `POST /api/events/:id/book` — Book tickets (`{ "tickets": 2 }`); rejects past events, invalid counts, or insufficient seats atomically
- `GET /api/bookings/me` — View logged-in user's bookings
- `POST /api/bookings/:id/cancel` — Cancel own booking before event starts and restore seats

---

## Live Deployment (Vercel + Neon)

- **Backend API (Vercel Serverless):** https://avenue-api-liart.vercel.app (`GET /api/health` → `{"status":"ok"}`)
- **Database:** Serverless PostgreSQL on **Neon** (`neondb`, Asia Pacific Singapore)

### How This Monorepo Deploys to Vercel
This repository is deployed as two separate Vercel projects from `main`:

1. **Backend Project (`backend/` Root Directory, Preset: `Express`)**
   - Uses [backend/api/index.ts](./backend/api/index.ts), [backend/vercel.json](./backend/vercel.json), and `postinstall: prisma generate`.
   - Required Environment Variables:
     - `DATABASE_URL` (Neon pooled connection string)
     - `JWT_SECRET` (32+ char secret)
     - `JWT_EXPIRES_IN=7d`
     - `CORS_ORIGIN` (Frontend Vercel URL)
2. **Frontend Project (`frontend/` Root Directory, Preset: `Vite`)**
   - Uses [frontend/vercel.json](./frontend/vercel.json) for SPA client-side route rewrites.
   - Required Environment Variable:
     - `VITE_API_URL=https://avenue-api-liart.vercel.app/api`

---

## Screenshots

### 1. Login Page (Cinematic Live-Event Hero)
![Avenue Login Page](./docs/screenshots/01-login.png)

### 2. Events Dashboard & Featured Carousel
![Avenue Events Dashboard](./docs/screenshots/02-dashboard.png)

### 3. Ticket Booking Modal
![Avenue Booking Modal](./docs/screenshots/03-booking-modal.png)

### 4. My Bookings & Cancellation
![Avenue My Bookings](./docs/screenshots/04-my-bookings.png)

### 5. Admin Event Management
**Demo Admin Credentials:** `admin@stagepass.dev` / `Admin@123`

![Avenue Admin Controls](./docs/screenshots/05-admin-controls-1.png)

![Avenue Admin Controls](./docs/screenshots/05-admin-controls-2.png)

![Avenue Admin Controls](./docs/screenshots/05-admin-controls-3.png)

![Avenue Admin Controls](./docs/screenshots/05-admin-controls-4.png)

---

## My AI Usage

### Tools Used
- **Google Antigravity (Gemini)**: Used as an AI pair programmer throughout planning, TDD test authoring, backend/frontend implementation, UI refinement, and debugging.

### How I Used AI
1. **Requirements Analysis & Architecture Planning**: Reviewed the assessment specification and FAQ together to design the PostgreSQL schema, SOLID layered architecture, and Red-Green-Refactor execution plan.
2. **Test-Driven Development (TDD)**: Generated initial failing unit and route test suites (`[RED]`) for Auth, Events, and Bookings business rules before writing implementation code (`[GREEN]`).
3. **Concurrency & Transaction Design**: Collaborated on Prisma `$transaction` + conditional `updateMany` logic to prevent race-condition overbooking and double-cancellations.
4. **Frontend UI, Branding & Component Tests**: Built the React + Tailwind CSS SPA, Avenue logo and cinematic login hero, auto-swiping carousel, and React Testing Library component tests, catching and fixing a controlled number-input UX edge case during verification.

### Reflection
Using AI accelerated boilerplate scaffolding (Prisma schema, Zod validation, Tailwind layouts, and test harnesses) while keeping focus on domain invariants, clean interfaces, and strict Red-Green-Refactor commit discipline. Every generated module was verified via TypeScript strict mode, ESLint, and automated tests.

All raw, unedited AI session logs are stored in [`prompts/`](./prompts/).
