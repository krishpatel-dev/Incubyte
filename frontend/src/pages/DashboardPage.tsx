import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { EventItem, EventPayload, EventSearchParams } from '../types';
import { EventCard } from '../components/EventCard';
import { FeaturedCarousel } from '../components/FeaturedCarousel';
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
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteEvent(deleteTarget.id);
      setBanner({ type: 'success', text: `Deleted "${deleteTarget.name}".` });
      setDeleteTarget(null);
      await loadEvents(filters);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete event',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleAddSeatsConfirm = async (eventId: string, seats: number) => {
    await api.addSeats(eventId, seats);
    setBanner({ type: 'success', text: `Added ${seats} seat(s) to event.` });
    await loadEvents(filters);
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== undefined && v !== '');

  // Pick up to 6 diverse upcoming available events for the Featured Carousel
  const featuredEvents = useMemo(() => {
    if (hasActiveFilters) return [];
    const available = events.filter(
      (e) => e.seatsAvailable > 0 && new Date(e.dateTime) > new Date(),
    );
    const seenCategories = new Set<string>();
    const diverse: EventItem[] = [];
    for (const ev of available) {
      if (!seenCategories.has(ev.category) && diverse.length < 6) {
        seenCategories.add(ev.category);
        diverse.push(ev);
      }
    }
    for (const ev of available) {
      if (diverse.length >= 6) break;
      if (!diverse.some((d) => d.id === ev.id)) {
        diverse.push(ev);
      }
    }
    return diverse;
  }, [events, hasActiveFilters]);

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

      {/* Auto-Swiping Featured Experiences Carousel */}
      {!loading && featuredEvents.length > 0 && (
        <FeaturedCarousel events={featuredEvents} onBook={setBookingTarget} />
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

      {/* Sticky Category Pills + Search Bar */}
      <div className="sticky top-[61px] z-20 -mx-4 mb-6 space-y-3 bg-[#F5F5F7]/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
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

      {/* Events Grid (5-column vertical poster grid like BookMyShow) */}
      {loading ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <div key={n} className="aspect-[2/3] animate-pulse rounded-2xl bg-zinc-200" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center text-zinc-500">
          No upcoming events match your criteria. Try clearing filters.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isAdmin={isAdmin}
              onBook={setBookingTarget}
              onEdit={(ev) => setEditingEvent(ev)}
              onDelete={(ev) => setDeleteTarget(ev)}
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
          existingEvents={events}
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

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-zinc-900">Delete Event?</h2>
            <p className="mt-1.5 text-sm text-zinc-600">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong> ({deleteTarget.eventCode})? This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="rounded-xl border border-rose-700 bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
