import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EventCard } from '../src/components/EventCard';
import { EventItem } from '../src/types';

const baseEvent: EventItem = {
  id: 'e1',
  eventCode: 'CONC-01',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  dateTime: new Date(Date.now() + 86400_000).toISOString(),
  ticketPrice: 500,
  seatsAvailable: 20,
};

describe('EventCard', () => {
  it('enables Book button for upcoming event with available seats', async () => {
    const onBook = vi.fn();
    render(<EventCard event={baseEvent} isAdmin={false} onBook={onBook} />);

    const btn = screen.getByRole('button', { name: 'Book' });
    expect(btn).toBeEnabled();
    await userEvent.click(btn);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  it('disables Book button when event is sold out', () => {
    render(
      <EventCard
        event={{ ...baseEvent, seatsAvailable: 0 }}
        isAdmin={false}
        onBook={vi.fn()}
      />,
    );

    const btn = screen.getByRole('button', { name: 'Sold Out' });
    expect(btn).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    render(
      <EventCard
        event={{ ...baseEvent, dateTime: new Date(Date.now() - 86400_000).toISOString() }}
        isAdmin={false}
        onBook={vi.fn()}
      />,
    );

    const btn = screen.getByRole('button', { name: 'Ended' });
    expect(btn).toBeDisabled();
  });

  it('renders Admin controls only when isAdmin is true', () => {
    const { rerender } = render(
      <EventCard event={baseEvent} isAdmin={false} onBook={vi.fn()} />,
    );
    expect(screen.queryByRole('button', { name: /Add Seats/i })).not.toBeInTheDocument();

    rerender(<EventCard event={baseEvent} isAdmin={true} onBook={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Add Seats/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Edit/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Delete/i })).toBeInTheDocument();
  });
});
