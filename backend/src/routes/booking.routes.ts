import { Router, RequestHandler } from 'express';
import { BookingController } from '../controllers/booking.controller';

export function createBookingRouter(
  controller: BookingController,
  authMiddleware: RequestHandler,
): Router {
  const router = Router();

  router.use(authMiddleware);

  router.get('/me', controller.myBookings);
  router.post('/:id/cancel', controller.cancel);

  return router;
}
