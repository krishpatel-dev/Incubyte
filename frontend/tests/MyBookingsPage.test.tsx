import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MyBookingsPage } from '../src/pages/MyBookingsPage';
import { api } from '../src/api/client';

vi.mock('../src/api/client', () => ({
  api: {
    getMyBookings: vi.fn(),
    cancelBooking: vi.fn(),
  },
}));

describe('MyBookingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows Cancel button only for CONFIRMED upcoming bookings', async () => {
    vi.mocked(api.getMyBookings).mockResolvedValue([
      {
        id: 'b1',
        userId: 'u1',
        eventId: 'e1',
        tickets: 2,
        totalPrice: 1000,
        status: 'CONFIRMED',
        bookedAt: new Date().toISOString(),
        cancelledAt: null,
        event: {
          id: 'e1',
          eventCode: 'FUT-01',
          name: 'Upcoming Concert',
          venue: 'Arena',
          category: 'concert',
          dateTime: new Date(Date.now() + 86400_000).toISOString(),
          ticketPrice: 500,
        },
      },
      {
        id: 'b2',
        userId: 'u1',
        eventId: 'e2',
        tickets: 1,
        totalPrice: 300,
        status: 'CANCELLED',
        bookedAt: new Date().toISOString(),
        cancelledAt: new Date().toISOString(),
        event: {
          id: 'e2',
          eventCode: 'FUT-02',
          name: 'Cancelled Show',
          venue: 'Hall',
          category: 'theatre',
          dateTime: new Date(Date.now() + 86400_000).toISOString(),
          ticketPrice: 300,
        },
      },
    ]);

    render(<MyBookingsPage />);

    await waitFor(() => {
      expect(screen.getByText('Upcoming Concert')).toBeInTheDocument();
    });
    expect(screen.getByText('Cancelled Show')).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole('button', { name: 'Cancel' });
    expect(cancelButtons).toHaveLength(1);
  });
});
