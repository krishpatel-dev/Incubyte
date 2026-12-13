import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { EventItem } from '../types';

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: string, seats: number) => Promise<void>;
}

export function AddSeatsModal({ event, onClose, onConfirm }: AddSeatsModalProps) {
  const [seats, setSeats] = useState(25);
  const [confirmStep, setConfirmStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!confirmStep) {
      setConfirmStep(true);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onConfirm(event.id, seats);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats');
      setConfirmStep(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-zinc-900">Add Seats</h2>
            <p className="text-sm text-zinc-500">{event.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {!confirmStep ? (
            <div>
              <label htmlFor="seats-to-add" className="block text-sm font-medium text-zinc-700">
                Seats to Add (Current: {event.seatsAvailable})
              </label>
              <input
                id="seats-to-add"
                type="number"
                min={1}
                step={1}
                required
                value={seats || ''}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  setSeats(Number.isNaN(parsed) ? 0 : parsed);
                }}
                className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-zinc-900 focus:border-[#F84464] focus:outline-none"
              />
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 text-sm text-emerald-900">
              Confirm adding <strong>+{seats}</strong> seat(s) to <strong>{event.name}</strong>? New total will be{' '}
              <strong>{event.seatsAvailable + seats}</strong>.
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={confirmStep ? () => setConfirmStep(false) : onClose}
              className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              {confirmStep ? 'Back' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={submitting || seats < 1}
              className="rounded-xl border border-emerald-700 bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {submitting ? 'Adding...' : confirmStep ? 'Confirm Add Seats' : 'Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
