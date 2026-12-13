import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, Search, RotateCcw } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { EventItem, EventPayload, EventSearchParams } from '../types';
import { EventCard } from '../components/EventCard';
import { BookModal } from '../components/BookModal';
import { AdminEventModal } from '../components/AdminEventModal';
import { AddSeatsModal } from '../components/AddSeatsModal';

const emptyFilters: EventSearchParams = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export function DashboardPage() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventSearchParams>(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [bookingTarget, setBookingTarget] = useState<EventItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null | undefined>(undefined);
  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);

  const loadEvents = useCallback(async (activeFilters: EventSearchParams) => {
    setLoading(true);
    try {
      const hasFilters = Object.values(activeFilters).some((v) => v !== undefined && v !== '');
      const data = hasFilters
        ? await api.searchEvents(activeFilters)
        : await api.getEvents();
      setEvents(data);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load events',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents(emptyFilters);
  }, [loadEvents]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    loadEvents(filters);
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    loadEvents(emptyFilters);
  };

  const handleBookConfirm = async (eventId: string, tickets: number) => {
    await api.bookTickets(eventId, tickets);
    setBanner({ type: 'success', text: `Successfully booked ${tickets} ticket(s)!` });
    await loadEvents(filters);
  };

  const handleSaveEvent = async (payload: EventPayload, eventId?: string) => {
    if (eventId) {
      await api.updateEvent(eventId, payload);
      setBanner({ type: 'success', text: 'Event updated successfully.' });
    } else {
      await api.createEvent(payload);
      setBanner({ type: 'success', text: 'New event created successfully.' });
    }
    await loadEvents(filters);
  };

  const handleDeleteEvent = async (event: EventItem) => {
    if (!window.confirm(`Delete "${event.name}" (${event.eventCode})?`)) return;
    try {
      await api.deleteEvent(event.id);
      setBanner({ type: 'success', text: `Deleted "${event.name}".` });
      await loadEvents(filters);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete event',
      });
    }
  };

  const handleAddSeatsConfirm = async (eventId: string, seats: number) => {
    await api.addSeats(eventId, seats);
    setBanner({ type: 'success', text: `Added ${seats} seat(s) to event.` });
    await loadEvents(filters);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Upcoming Events</h1>
          <p className="mt-1 text-sm text-slate-400">
            Discover live concerts, conferences, sports, and theatre near you.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setEditingEvent(null)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Add Event
          </button>
        )}
      </div>

      {banner && (
        <div
          className={`mb-6 flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            banner.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      <form
        onSubmit={handleSearch}
        className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-lg"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Search by event name..."
            value={filters.name ?? ''}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Venue..."
            value={filters.venue ?? ''}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <select
            value={filters.category ?? ''}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>

          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              placeholder="Min ₹"
              value={filters.minPrice ?? ''}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              className="w-1/2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              placeholder="Max ₹"
              value={filters.maxPrice ?? ''}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="w-1/2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <input
            type="date"
            aria-label="Start date"
            value={filters.startDate ?? ''}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="date"
            aria-label="End date"
            value={filters.endDate ?? ''}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />

          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <Search className="h-4 w-4" />
              Search & Filter
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>
      </form>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 py-16 text-center text-slate-400">
          No upcoming events match your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isAdmin={isAdmin}
              onBook={setBookingTarget}
              onEdit={(ev) => setEditingEvent(ev)}
              onDelete={handleDeleteEvent}
              onAddSeats={setSeatsTarget}
            />
          ))}
        </div>
      )}

      {bookingTarget && (
        <BookModal
          event={bookingTarget}
          onClose={() => setBookingTarget(null)}
          onConfirm={handleBookConfirm}
        />
      )}

      {editingEvent !== undefined && (
        <AdminEventModal
          initialEvent={editingEvent}
          onClose={() => setEditingEvent(undefined)}
          onSave={handleSaveEvent}
        />
      )}

      {seatsTarget && (
        <AddSeatsModal
          event={seatsTarget}
          onClose={() => setSeatsTarget(null)}
          onConfirm={handleAddSeatsConfirm}
        />
      )}
    </main>
  );
}
