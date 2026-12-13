import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FeaturedCarousel } from '../src/components/FeaturedCarousel';
import { EventItem } from '../src/types';

const makeEvent = (id: string, name: string, category: string): EventItem => ({
  id,
  eventCode: `CODE-${id}`,
  name,
  venue: 'Main Arena',
  category,
  dateTime: new Date(Date.now() + 86400_000).toISOString(),
  ticketPrice: 999,
  seatsAvailable: 50,
});

describe('FeaturedCarousel', () => {
  it('renders featured slides, auto-advances, and supports manual navigation', async () => {
    vi.useFakeTimers();
    const events = [
      makeEvent('1', 'Show One', 'concert'),
      makeEvent('2', 'Show Two', 'sports'),
    ];
    const onBook = vi.fn();

    render(<FeaturedCarousel events={events} onBook={onBook} />);

    expect(screen.getByText('Show One')).toBeInTheDocument();
    expect(screen.getByText('Show Two')).toBeInTheDocument();

    // Auto-advance after 4.5s
    act(() => {
      vi.advanceTimersByTime(4500);
    });

    const slide2Dot = screen.getByRole('button', { name: 'Go to slide 2' });
    expect(slide2Dot.className).toContain('w-6');

    vi.useRealTimers();

    await userEvent.click(screen.getByRole('button', { name: 'Previous featured event' }));
    expect(screen.getByRole('button', { name: 'Go to slide 1' }).className).toContain('w-6');
  });
});
