import { FormEvent, useState } from 'react';
import { X, Calendar, MapPin, Ticket } from 'lucide-react';
import { EventItem } from '../types';

interface BookModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: string, tickets: number) => Promise<void>;
}

export function BookModal({ event, onClose, onConfirm }: BookModalProps) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalPrice = (Number(event.ticketPrice) * tickets).toFixed(2);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onConfirm(event.id, tickets);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-zinc-100 bg-zinc-50 px-6 py-4">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#F84464]">
              <Ticket className="h-3.5 w-3.5" />
              Select Tickets
            </span>
            <h2 className="mt-0.5 text-lg font-bold text-zinc-900">{event.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="space-y-1 text-xs text-zinc-500">
            <p className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-zinc-400" />
              {event.venue}
            </p>
            <p className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-zinc-400" />
              {new Date(event.dateTime).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          </div>

          <div>
            <label htmlFor="ticket-count" className="block text-sm font-medium text-zinc-700">
              Number of Tickets (Max {event.seatsAvailable})
            </label>
            <input
              id="ticket-count"
              type="number"
              min={1}
              max={event.seatsAvailable}
              step={1}
              value={tickets || ''}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                setTickets(Number.isNaN(parsed) ? 0 : parsed);
              }}
              className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-zinc-900 focus:border-[#F84464] focus:outline-none"
              required
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
            <span className="text-sm font-medium text-zinc-600">Total Payable</span>
            <span className="text-xl font-extrabold text-zinc-900">₹{totalPrice}</span>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || tickets < 1 || tickets > event.seatsAvailable}
              className="rounded-xl bg-[#F84464] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#e13454] disabled:opacity-50"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
