import { useEffect, useState } from 'react';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { api } from '../api/client';
import { BookingItem } from '../types';

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await api.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    setError(null);
    try {
      const updated = await api.cancelBooking(bookingId);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">My Bookings</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Your confirmed passes and booking history.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center text-zinc-500">
          You haven&apos;t booked any tickets yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventDate = booking.event ? new Date(booking.event.dateTime) : null;
            const canCancel =
              booking.status === 'CONFIRMED' &&
              eventDate !== null &&
              eventDate > new Date();

            return (
              <article
                key={booking.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm sm:flex-row"
              >
                {/* Left Stub */}
                <div className="flex-1 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        booking.status === 'CONFIRMED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {booking.status}
                    </span>
                    {booking.event && (
                      <span className="font-mono text-xs text-zinc-400">
                        {booking.event.eventCode}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 text-lg font-bold text-zinc-900">
                    {booking.event?.name ?? `Event ${booking.eventId}`}
                  </h2>

                  {booking.event && (
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                        {booking.event.venue}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                        {new Date(booking.event.dateTime).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                  )}

                  <p className="mt-3 text-[11px] text-zinc-400">
                    Booked on {new Date(booking.bookedAt).toLocaleString()}
                  </p>
                </div>

                {/* Right Perforated Ticket Stub */}
                <div className="flex items-center justify-between gap-5 border-t border-dashed border-zinc-200 bg-zinc-50/70 px-5 py-4 sm:w-64 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:border-l">
                  <div className="text-left sm:text-right">
                    <p className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600">
                      <Ticket className="h-3.5 w-3.5 text-[#F84464]" />
                      {booking.tickets} {booking.tickets === 1 ? 'Ticket' : 'Tickets'}
                    </p>
                    <p className="text-xl font-extrabold text-zinc-900">
                      ₹{Number(booking.totalPrice).toLocaleString('en-IN')}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                    >
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
