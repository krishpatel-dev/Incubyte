import { Calendar, MapPin, Pencil, Trash2, PlusCircle } from 'lucide-react';
import { EventItem } from '../types';
import { getEventPosterUrl, getFallbackPosterUrl } from '../utils/poster';

interface EventCardProps {
  event: EventItem;
  isAdmin: boolean;
  onBook: (event: EventItem) => void;
  onEdit?: (event: EventItem) => void;
  onDelete?: (event: EventItem) => void;
  onAddSeats?: (event: EventItem) => void;
}

export function EventCard({
  event,
  isAdmin,
  onBook,
  onEdit,
  onDelete,
  onAddSeats,
}: EventCardProps) {
  const dateObj = new Date(event.dateTime);
  const isPast = dateObj <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isFillingFast = !isSoldOut && !isPast && event.seatsAvailable <= 20;
  const isBookDisabled = isPast || isSoldOut;

  const posterUrl = event.posterUrl || getEventPosterUrl(event.category, event.eventCode);

  const formattedDate = dateObj.toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const formattedTime = dateObj.toLocaleString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <article className="group flex flex-col">
      {/* Vertical BookMyShow-style Poster */}
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl bg-zinc-900 shadow-md transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
        <img
          src={posterUrl}
          alt={event.name}
          loading="lazy"
          onError={(e) => {
            const fallback = getFallbackPosterUrl(event.category);
            if (!e.currentTarget.src.endsWith(fallback)) {
              e.currentTarget.src = fallback;
            }
          }}
          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
        />

        {/* Subtle top-to-bottom vignette + show-poster title treatment */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-black/35" />

        {/* Show Poster Title & Edition Overlay (BookMyShow / District poster style) */}
        <div className="pointer-events-none absolute right-3 bottom-10 left-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#FF7B93]">
            {event.category === 'concert'
              ? 'Live In Concert'
              : event.category === 'theatre'
                ? 'Live On Stage'
                : event.category === 'sports'
                  ? 'Official Matchday'
                  : '2026 Summit'}
          </p>
          <p className="mt-0.5 line-clamp-2 text-sm font-black uppercase leading-tight tracking-tight text-white drop-shadow">
            {event.name}
          </p>
        </div>

        {/* Top Badges */}
        <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2">
          <span className="rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/95 backdrop-blur-sm">
            {event.category}
          </span>

          {isSoldOut ? (
            <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow">
              Sold Out
            </span>
          ) : isFillingFast ? (
            <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-zinc-950 shadow">
              {event.seatsAvailable} Left
            </span>
          ) : (
            <span className="rounded-md bg-black/55 px-2 py-0.5 font-mono text-[10px] text-white/90 backdrop-blur-sm">
              {event.eventCode}
            </span>
          )}
        </div>

        {/* Bottom Poster Bar (BookMyShow date & seats strip) */}
        <div className="absolute right-0 bottom-0 left-0 bg-zinc-950/90 px-3 py-2 text-white backdrop-blur-sm">
          <div className="flex items-center justify-between text-[11px] font-medium">
            <span className="inline-flex items-center gap-1 text-zinc-200">
              <Calendar className="h-3 w-3 text-[#F84464]" />
              {formattedDate} · {formattedTime}
            </span>
          </div>
        </div>
      </div>

      {/* Card Details Below Poster */}
      <div className="flex flex-1 flex-col justify-between pt-2.5">
        <div>
          <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-zinc-900">
            {event.name}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500">
            <MapPin className="h-3 w-3 shrink-0 text-zinc-400" />
            <span className="truncate">{event.venue}</span>
          </p>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-extrabold text-zinc-900">
              ₹{Number(event.ticketPrice).toLocaleString('en-IN')}
              <span className="text-[11px] font-normal text-zinc-400"> onwards</span>
            </p>
            <p className="text-[11px] text-zinc-400">
              {isSoldOut ? 'No seats left' : `${event.seatsAvailable} seats`}
            </p>
          </div>

          <button
            type="button"
            disabled={isBookDisabled}
            onClick={() => onBook(event)}
            className="rounded-lg bg-[#F84464] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#e13454] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500 disabled:shadow-none"
          >
            {isPast ? 'Ended' : isSoldOut ? 'Sold Out' : 'Book'}
          </button>
        </div>

        {isAdmin && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-zinc-200/70 pt-2.5">
            <button
              type="button"
              onClick={() => onAddSeats?.(event)}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <PlusCircle className="h-3 w-3" />
              Add Seats
            </button>
            <button
              type="button"
              onClick={() => onEdit?.(event)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-400 bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-800 transition hover:bg-zinc-200"
            >
              <Pencil className="h-3 w-3" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(event)}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-400 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <Trash2 className="h-3 w-3" />
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
