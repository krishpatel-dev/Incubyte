import { Router, RequestHandler } from 'express';
import { z } from 'zod';
import { EventController } from '../controllers/event.controller';
import { BookingController } from '../controllers/booking.controller';
import { validateBody } from '../middleware/validate.middleware';
import { requireAdmin } from '../middleware/auth.middleware';

const createEventSchema = z.object({
  eventCode: z.string().trim().min(1, 'Event code is required').max(50),
  name: z.string().trim().min(1, 'Name is required').max(200),
  venue: z.string().trim().min(1, 'Venue is required').max(200),
  category: z.string().trim().min(1, 'Category is required').max(50),
  dateTime: z.coerce.date(),
  ticketPrice: z.number().min(0, 'Ticket price must be non-negative'),
  seatsAvailable: z.number().int('Seats must be a whole number').min(0),
  posterUrl: z.string().trim().min(1).nullable().optional(),
});

const updateEventSchema = createEventSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' },
);

const addSeatsSchema = z.object({
  seats: z.number().int('Seats must be a whole number').min(1, 'Seats must be at least 1'),
});

const bookTicketsSchema = z.object({
  tickets: z.number().int('Ticket count must be a whole number').min(1, 'Ticket count must be at least 1'),
});

export function createEventRouter(
  controller: EventController,
  bookingController: BookingController,
  authMiddleware: RequestHandler,
): Router {
  const router = Router();

  router.use(authMiddleware);

  router.get('/', controller.listUpcoming);
  router.get('/search', controller.search);
  router.post('/', requireAdmin, validateBody(createEventSchema), controller.create);
  router.put('/:id', requireAdmin, validateBody(updateEventSchema), controller.update);
  router.delete('/:id', requireAdmin, controller.delete);
  router.post('/:id/add-seats', requireAdmin, validateBody(addSeatsSchema), controller.addSeats);
  router.post('/:id/book', validateBody(bookTicketsSchema), bookingController.book);

  return router;
}
