# Avenue — Life happens out there.

A full-stack Event Ticket Booking System built with **Node.js, TypeScript, Express, Prisma, PostgreSQL, React, and Tailwind CSS**, engineered using **Test-Driven Development (Red → Green → Refactor)** and **SOLID** principles.

## Architecture & Tech Stack

- **Backend (`backend/`)**: Node.js + TypeScript + Express + Prisma ORM + PostgreSQL
  - **Layered SOLID Design**: `Routes → Controllers → Services → Repositories` with interface-based Dependency Inversion (`IUserRepository`, `IEventRepository`, `IBookingRepository`).
  - **Concurrency-Safe Bookings**: Ticket booking and cancellation execute inside PostgreSQL ACID transactions (`prisma.$transaction`) with conditional atomic updates (`seatsAvailable >= tickets`) to prevent overbooking and double-cancellation.
  - **Security & Validation**: JWT Bearer authentication, bcrypt password hashing, role-based access control (`USER` / `ADMIN`), Helmet, CORS, and Zod schema validation.
- **Frontend (`frontend/`)**: React 19 + TypeScript + Vite + Tailwind CSS + React Router + Lucide Icons
- **CI/CD**: GitHub Actions (`.github/workflows/ci.yml`) running typecheck, ESLint, Vitest suites, and production build with a PostgreSQL 16 service container.

---

## Local Setup & Running

### Prerequisites
- Node.js 20+ (tested on Node v24.14.0)
- Docker & Docker Compose (or a running PostgreSQL 16 instance)

### 1. Start PostgreSQL
```bash
docker compose up -d postgres
```

### 2. Backend Setup
```bash
cd backend
cp ../.env.example .env   # Adjust DATABASE_URL / JWT_SECRET if needed
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed       # Seeds admin@stagepass.dev / Admin@123 + sample events
npm run dev               # Runs API on http://localhost:4000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev               # Runs SPA on http://localhost:5173
```

---

## Running Tests

```bash
# Backend unit & route tests + coverage
cd backend
npm test
npm run test:coverage

# Frontend component tests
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

## Deploying to Vercel

This monorepo is ready for two separate Vercel projects (Frontend SPA + Backend Serverless API) backed by a managed PostgreSQL database (e.g. Neon or Supabase):

1. **Backend (`backend/` root directory on Vercel)**:
   - Set environment variables: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CORS_ORIGIN=https://<your-frontend>.vercel.app`.
   - Run `npx prisma migrate deploy` and `npm run prisma:seed` once against your production `DATABASE_URL`.
2. **Frontend (`frontend/` root directory on Vercel)**:
   - Framework Preset: **Vite**
   - Set environment variable: `VITE_API_URL=https://<your-backend>.vercel.app/api`.

---

## Screenshots

> Add screenshots of the running application (Login, Events Dashboard, Booking Modal, My Bookings, Admin Controls) in `docs/screenshots/` once PostgreSQL is started locally.

---

## My AI Usage

### Tools Used
- **Google Antigravity (Gemini)**: Used as an AI pair programmer throughout planning, TDD test authoring, backend/frontend implementation, and debugging.

### How I Used AI
1. **Requirements Analysis & Architecture Planning**: Reviewed the assessment specification and FAQ together to design the PostgreSQL schema, SOLID layered architecture, and Red-Green-Refactor execution plan.
2. **Test-Driven Development (TDD)**: Generated initial failing unit and route test suites (`[RED]`) for Auth, Events, and Bookings business rules before writing implementation code (`[GREEN]`).
3. **Concurrency & Transaction Design**: Collaborated on Prisma `$transaction` + conditional `updateMany` logic to prevent race-condition overbooking and double-cancellations.
4. **Frontend UI & Component Tests**: Built the React + Tailwind CSS SPA and React Testing Library component tests, catching and fixing a controlled number-input UX edge case during test verification.

### Reflection
Using AI accelerated boilerplate scaffolding (Prisma schema, Zod validation, Tailwind layouts, and test harnesses) while keeping focus on domain invariants, clean interfaces, and strict Red-Green-Refactor commit discipline. Every generated module was verified via TypeScript strict mode, ESLint, and automated tests.

All raw, unedited AI session logs are stored in [`prompts/`](./prompts/).
