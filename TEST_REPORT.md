# Test Report — Event Ticket Booking System

## Summary

| Suite | Runner | Test Files | Tests Passed | Status |
|---|---|---:|---:|---|
| Backend (`backend/tests/unit`) | Vitest + Supertest | 7 | 36 / 36 | Passed |
| Frontend (`frontend/tests`) | Vitest + Testing Library | 3 | 6 / 6 | Passed |
| **Total** | **Vitest** | **10** | **42 / 42** | **All Passed** |

Static checks also passed with zero errors:
- `backend`: `npm run typecheck`, `npm run lint`, `npm run build`
- `frontend`: `npm run typecheck`, `npm run lint`, `npm run build`

---

## Backend Test Breakdown (36 tests)

1. **`tests/unit/auth.service.test.ts` (5 tests)**
   - Registers user with normalized email, bcrypt-hashed password, `USER` role, and signed JWT.
   - Rejects duplicate email registration with `ConflictError` (HTTP 409).
   - Authenticates valid credentials and rejects missing user or invalid password with `UnauthorizedError` (HTTP 401).
2. **`tests/unit/auth.middleware.test.ts` (4 tests)**
   - Rejects missing or invalid `Bearer` token (`UnauthorizedError`).
   - Attaches decoded user payload to `req.user`.
   - `requireAdmin` allows `ADMIN` and rejects `USER` (`ForbiddenError`).
3. **`tests/unit/auth.routes.test.ts` (3 tests)**
   - `POST /api/auth/register` returns `201` with token and user profile.
   - `POST /api/auth/register` rejects invalid payload with `400`.
   - `POST /api/auth/login` returns `200` with token.
4. **`tests/unit/event.service.test.ts` (10 tests)**
   - Creates event when `eventCode` is unique; rejects duplicate `eventCode` (`ConflictError`).
   - Updates event; allows keeping its own `eventCode`; rejects conflicting `eventCode` (`ConflictError`) and missing event (`NotFoundError`).
   - Deletes event and handles missing event (`NotFoundError`).
   - `addSeats` increments seats for whole numbers `>= 1` and rejects `0`, negative, or fractional counts (`ValidationError`).
   - Delegates upcoming events and multi-criteria search filters.
5. **`tests/unit/event.routes.test.ts` (4 tests)**
   - Rejects unauthenticated `GET /api/events` (`401`).
   - Allows authenticated `USER` to list upcoming events and search with filters.
   - Forbids `USER` from admin-only endpoints (`403`).
   - Allows `ADMIN` to create events, rejects duplicate `eventCode` (`409`), and adds seats (`200`).
6. **`tests/unit/booking.service.test.ts` (4 tests)**
   - Rejects `0`, negative, and fractional ticket counts (`ValidationError`).
   - Delegates atomic booking, user booking history, and atomic cancellation.
7. **`tests/unit/booking.routes.test.ts` (6 tests)**
   - Books tickets, computes `totalPrice` snapshot, and decrements `seatsAvailable`.
   - Rejects over-capacity requests (`409`) without mutating `seatsAvailable`.
   - Rejects booking past events (`400`) and invalid ticket counts (`400`).
   - Enforces owner-only cancellation (`403` for other users), restores `seatsAvailable`, and prevents double-cancellation (`409`).
   - `GET /api/bookings/me` isolates bookings per authenticated user.

### Backend Coverage (`npm run test:coverage`)
- `src/services/auth.service.ts`: **100%** statements / branches / functions / lines
- `src/services/booking.service.ts`: **100%** statements / branches / functions / lines
- `src/services/event.service.ts`: **96.42%** statements / **94.73%** branches / **100%** functions
- `src/domain/errors.ts`: **100%**
- `src/routes/*`: **100%** statements
- `src/app.ts`: **97.43%** statements
- *Note:* `src/repositories/prisma-*.repository.ts` require a live PostgreSQL instance (via `docker compose up -d` and `npx prisma migrate deploy`) to exercise end-to-end SQL transactions.

---

## Frontend Test Breakdown (6 tests)

1. **`tests/EventCard.test.tsx` (4 tests)**
   - Enables `Book` button for upcoming events with available seats.
   - Disables `Book` button when sold out (`seatsAvailable === 0`) or when event has already started.
   - Renders Admin controls (`Add Seats`, `Edit`, `Delete`) only for `ADMIN` users.
2. **`tests/BookModal.test.tsx` (1 test)**
   - Dynamically updates total price (`ticketPrice * tickets`) and submits selected ticket count.
3. **`tests/MyBookingsPage.test.tsx` (1 test)**
   - Displays `Cancel` button only for `CONFIRMED` upcoming bookings.
