import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { IBookingRepository, IEventRepository, IUserRepository } from './domain/interfaces';
import { AuthService } from './services/auth.service';
import { AuthController } from './controllers/auth.controller';
import { createAuthRouter } from './routes/auth.routes';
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
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  const authService = new AuthService(
    deps.userRepo,
    deps.jwtSecret,
    deps.jwtExpiresIn ?? '7d',
  );
  const authController = new AuthController(authService);
  app.use('/api/auth', createAuthRouter(authController));

  app.use(errorHandler);

  return app;
}
