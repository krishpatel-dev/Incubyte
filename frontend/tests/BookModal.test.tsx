import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BookModal } from '../src/components/BookModal';
import { EventItem } from '../src/types';

const sampleEvent: EventItem = {
  id: 'e1',
  eventCode: 'CONF-01',
  name: 'Craft Conf',
  venue: 'Ahmedabad',
  category: 'conference',
  dateTime: new Date(Date.now() + 86400_000).toISOString(),
  ticketPrice: 250,
  seatsAvailable: 5,
};

describe('BookModal', () => {
  it('updates total price and calls onConfirm with selected ticket count', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(<BookModal event={sampleEvent} onClose={onClose} onConfirm={onConfirm} />);

    expect(screen.getByText('₹250.00')).toBeInTheDocument();

    const input = screen.getByLabelText(/Number of Tickets/i);
    await userEvent.clear(input);
    await userEvent.type(input, '3');

    expect(screen.getByText('₹750.00')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Confirm Booking' }));

    expect(onConfirm).toHaveBeenCalledWith('e1', 3);
    expect(onClose).toHaveBeenCalled();
  });
});
