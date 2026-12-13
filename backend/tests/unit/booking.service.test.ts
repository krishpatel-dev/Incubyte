import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BookingService } from '../../src/services/booking.service';
import { BookingEntity, IBookingRepository } from '../../src/domain/interfaces';
import { ValidationError } from '../../src/domain/errors';

describe('BookingService', () => {
  let bookingRepo: IBookingRepository;
  let bookingService: BookingService;

  const sampleBooking: BookingEntity = {
    id: 'bk-1',
    userId: 'user-1',
    eventId: 'evt-1',
    tickets: 2,
    totalPrice: 100,
    status: 'CONFIRMED',
    bookedAt: new Date(),
    cancelledAt: null,
  };

  beforeEach(() => {
    bookingRepo = {
      findByUserId: vi.fn(),
      findById: vi.fn(),
      createBookingAtomic: vi.fn(),
      cancelBookingAtomic: vi.fn(),
    };
    bookingService = new BookingService(bookingRepo);
  });

  describe('bookTickets', () => {
    it('rejects zero, negative, or fractional ticket counts with ValidationError', async () => {
      await expect(bookingService.bookTickets('user-1', 'evt-1', 0)).rejects.toThrow(ValidationError);
      await expect(bookingService.bookTickets('user-1', 'evt-1', -2)).rejects.toThrow(ValidationError);
      await expect(bookingService.bookTickets('user-1', 'evt-1', 1.5)).rejects.toThrow(ValidationError);
      expect(bookingRepo.createBookingAtomic).not.toHaveBeenCalled();
    });

    it('delegates valid atomic booking creation to repository', async () => {
      vi.mocked(bookingRepo.createBookingAtomic).mockResolvedValue(sampleBooking);

      const booking = await bookingService.bookTickets('user-1', 'evt-1', 2);

      expect(booking).toEqual(sampleBooking);
      expect(bookingRepo.createBookingAtomic).toHaveBeenCalledWith({
        userId: 'user-1',
        eventId: 'evt-1',
        tickets: 2,
        now: expect.any(Date),
      });
    });
  });

  describe('getMyBookings', () => {
    it('returns bookings for the authenticated user', async () => {
      vi.mocked(bookingRepo.findByUserId).mockResolvedValue([sampleBooking]);

      const bookings = await bookingService.getMyBookings('user-1');

      expect(bookings).toEqual([sampleBooking]);
      expect(bookingRepo.findByUserId).toHaveBeenCalledWith('user-1');
    });
  });

  describe('cancelBooking', () => {
    it('delegates atomic cancellation to repository', async () => {
      const cancelled: BookingEntity = {
        ...sampleBooking,
        status: 'CANCELLED',
        cancelledAt: new Date(),
      };
      vi.mocked(bookingRepo.cancelBookingAtomic).mockResolvedValue(cancelled);

      const result = await bookingService.cancelBooking('user-1', 'bk-1');

      expect(result.status).toBe('CANCELLED');
      expect(bookingRepo.cancelBookingAtomic).toHaveBeenCalledWith({
        bookingId: 'bk-1',
        userId: 'user-1',
        now: expect.any(Date),
      });
    });
  });
});
