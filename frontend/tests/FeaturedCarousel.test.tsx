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
  it('renders featured slides, auto-advances, and wraps seamlessly from last to first', async () => {
    vi.useFakeTimers();
    const events = [
      makeEvent('1', 'Show One', 'concert'),
      makeEvent('2', 'Show Two', 'sports'),
    ];
    const onBook = vi.fn();

    render(<FeaturedCarousel events={events} onBook={onBook} />);

    expect(screen.getAllByText('Show One').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Show Two')).toBeInTheDocument();

    // Auto-advance to slide 2
    act(() => {
      vi.advanceTimersByTime(4500);
    });
    expect(screen.getByRole('button', { name: 'Go to slide 2' }).className).toContain('w-6');

    // Auto-advance past last slide -> wraps dot back to slide 1 while sliding right-to-left
    act(() => {
      vi.advanceTimersByTime(4500);
    });
    expect(screen.getByRole('button', { name: 'Go to slide 1' }).className).toContain('w-6');

    vi.useRealTimers();

    await userEvent.click(screen.getByRole('button', { name: 'Next featured event' }));
    expect(screen.getByRole('button', { name: 'Go to slide 2' }).className).toContain('w-6');
  });
});
