import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, Search, SlidersHorizontal, RotateCcw, Sparkles, Calendar, MapPin } from 'lucide-react';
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

const categoryTabs = [
  { label: 'All Shows', value: '' },
  { label: 'Concerts', value: 'concert' },
  { label: 'Theatre & Comedy', value: 'theatre' },
  { label: 'Sports', value: 'sports' },
  { label: 'Conferences', value: 'conference' },
];

export function DashboardPage() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventSearchParams>(emptyFilters);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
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

  const handleCategoryClick = (category: string) => {
    const next = { ...filters, category };
    setFilters(next);
    loadEvents(next);
  };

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
    setBanner({ type: 'success', text: `Booking confirmed for ${tickets} ticket(s)! Check My Bookings.` });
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

  const hasActiveFilters = Object.values(filters).some((v) => v !== undefined && v !== '');
  const spotlightEvent = !hasActiveFilters
    ? events.find((e) => e.seatsAvailable > 0 && new Date(e.dateTime) > new Date())
    : undefined;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {banner && (
        <div
          className={`mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
            banner.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Spotlight Hero Banner (BookMyShow / District style) */}
      {spotlightEvent && !loading && (
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#141418] via-[#261224] to-[#4C132D] p-6 text-white shadow-xl sm:p-8">
          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#FF7B93] backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Featured Experience
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
                {spotlightEvent.name}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-zinc-300">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#FF7B93]" />
                  {spotlightEvent.venue}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#FF7B93]" />
                  {new Date(spotlightEvent.dateTime).toLocaleString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-left md:text-right">
                <p className="text-xs text-zinc-400">Starting from</p>
                <p className="text-2xl font-extrabold text-white">
                  ₹{Number(spotlightEvent.ticketPrice).toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingTarget(spotlightEvent)}
                className="rounded-xl bg-[#F84464] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#F84464]/30 transition hover:bg-[#e13454]"
              >
                Book Now
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Header + Admin Add */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">
            Recommended Shows &amp; Events
          </h2>
          <p className="text-sm text-zinc-500">
            {loading ? 'Loading live events...' : `${events.length} upcoming event${events.length === 1 ? '' : 's'} available`}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setEditingEvent(null)}
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
            Add Event
          </button>
        )}
      </div>

      {/* Category Pills + Search Bar */}
      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {categoryTabs.map((tab) => {
              const active = (filters.category ?? '') === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => handleCategoryClick(tab.value)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-[#F84464] text-white shadow-sm'
                      : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowMoreFilters((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {showMoreFilters ? 'Hide Filters' : 'More Filters'}
          </button>
        </div>

        <form onSubmit={handleSearch} className="rounded-2xl border border-zinc-200/90 bg-white p-3 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="Search for concerts, plays, matches, or conferences..."
                value={filters.name ?? ''}
                onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pr-3 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#F84464] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-xl bg-zinc-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                Search
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {showMoreFilters && (
            <div className="mt-3 grid grid-cols-1 gap-3 border-t border-zinc-100 pt-3 sm:grid-cols-2 lg:grid-cols-5">
              <input
                type="text"
                placeholder="Venue or City..."
                value={filters.venue ?? ''}
                onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#F84464] focus:bg-white focus:outline-none"
              />
              <input
                type="date"
                aria-label="Start date"
                value={filters.startDate ?? ''}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 focus:border-[#F84464] focus:bg-white focus:outline-none"
              />
              <input
                type="date"
                aria-label="End date"
                value={filters.endDate ?? ''}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 focus:border-[#F84464] focus:bg-white focus:outline-none"
              />
              <input
                type="number"
                min={0}
                placeholder="Min ₹"
                value={filters.minPrice ?? ''}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#F84464] focus:bg-white focus:outline-none"
              />
              <input
                type="number"
                min={0}
                placeholder="Max ₹"
                value={filters.maxPrice ?? ''}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#F84464] focus:bg-white focus:outline-none"
              />
            </div>
          )}
        </form>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center text-zinc-500">
          No upcoming events match your criteria. Try clearing filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
