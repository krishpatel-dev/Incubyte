import { Request, Response, NextFunction } from 'express';
import { BookingService } from '../services/booking.service';

/** HTTP controller for ticket booking and cancellation endpoints. */
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  book = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const booking = await this.bookingService.bookTickets(
        req.user!.id,
        String(req.params.id),
        req.body.tickets,
      );
      res.status(201).json(booking);
    } catch (err) {
      next(err);
    }
  };

  myBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const bookings = await this.bookingService.getMyBookings(req.user!.id);
      res.status(200).json(bookings);
    } catch (err) {
      next(err);
    }
  };

  cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const booking = await this.bookingService.cancelBooking(
        req.user!.id,
        String(req.params.id),
      );
      res.status(200).json(booking);
    } catch (err) {
      next(err);
    }
  };
}
