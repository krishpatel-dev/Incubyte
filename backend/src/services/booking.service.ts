import { ValidationError } from '../domain/errors';
import { BookingEntity, IBookingRepository } from '../domain/interfaces';

/** Business logic for ticket booking, user booking history, and cancellation. */
export class BookingService {
  constructor(private readonly bookingRepo: IBookingRepository) {}

  async bookTickets(userId: string, eventId: string, tickets: number): Promise<BookingEntity> {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new ValidationError('Ticket count must be a whole number of at least 1');
    }

    return this.bookingRepo.createBookingAtomic({
      userId,
      eventId,
      tickets,
      now: new Date(),
    });
  }

  async getMyBookings(userId: string): Promise<BookingEntity[]> {
    return this.bookingRepo.findByUserId(userId);
  }

  async cancelBooking(userId: string, bookingId: string): Promise<BookingEntity> {
    return this.bookingRepo.cancelBookingAtomic({
      bookingId,
      userId,
      now: new Date(),
    });
  }
}
