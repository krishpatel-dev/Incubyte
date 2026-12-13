import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { IBookingRepository, IEventRepository, IUserRepository } from './domain/interfaces';
import { AuthService } from './services/auth.service';
import { AuthController } from './controllers/auth.controller';
import { createAuthRouter } from './routes/auth.routes';
import { EventService } from './services/event.service';
import { EventController } from './controllers/event.controller';
import { createEventRouter } from './routes/event.routes';
import { BookingService } from './services/booking.service';
import { BookingController } from './controllers/booking.controller';
import { createBookingRouter } from './routes/booking.routes';
import { authenticate } from './middleware/auth.middleware';
import { errorHandler } from './middleware/error.middleware';

export interface AppDependencies {
  userRepo: IUserRepository;
  eventRepo: IEventRepository;
  bookingRepo: IBookingRepository;
  jwtSecret: string;
  jwtExpiresIn?: string;
  corsOrigin?: string;
}

/** Express application factory decoupled from server startup for testability. */
export function createApp(deps: AppDependencies): Express {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: deps.corsOrigin ?? '*' }));
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  const authMiddleware = authenticate(deps.jwtSecret);

  const authService = new AuthService(
    deps.userRepo,
    deps.jwtSecret,
    deps.jwtExpiresIn ?? '7d',
  );
  const authController = new AuthController(authService);
  app.use('/api/auth', createAuthRouter(authController));

  const eventService = new EventService(deps.eventRepo);
  const eventController = new EventController(eventService);

  const bookingService = new BookingService(deps.bookingRepo);
  const bookingController = new BookingController(bookingService);

  app.use('/api/events', createEventRouter(eventController, bookingController, authMiddleware));
  app.use('/api/bookings', createBookingRouter(bookingController, authMiddleware));

  app.use(errorHandler);

  return app;
}
