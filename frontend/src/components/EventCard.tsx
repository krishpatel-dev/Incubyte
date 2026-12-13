import { Calendar, MapPin, Pencil, Trash2, PlusCircle, Music, Trophy, Theater, Mic2 } from 'lucide-react';
import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  isAdmin: boolean;
  onBook: (event: EventItem) => void;
  onEdit?: (event: EventItem) => void;
  onDelete?: (event: EventItem) => void;
  onAddSeats?: (event: EventItem) => void;
}

const posterThemes: Record<string, { gradient: string; pill: string }> = {
  concert: {
    gradient: 'from-[#2D1038] via-[#6D1B4B] to-[#C82353]',
    pill: 'bg-pink-500/20 text-pink-100 border-pink-300/30',
  },
  conference: {
    gradient: 'from-[#0F172A] via-[#1E3A5F] to-[#0E7490]',
    pill: 'bg-cyan-500/20 text-cyan-100 border-cyan-300/30',
  },
  sports: {
    gradient: 'from-[#052E16] via-[#065F46] to-[#0D9488]',
    pill: 'bg-emerald-500/20 text-emerald-100 border-emerald-300/30',
  },
  theatre: {
    gradient: 'from-[#3B1810] via-[#7C2D12] to-[#B45309]',
    pill: 'bg-amber-500/20 text-amber-100 border-amber-300/30',
  },
};

function CategoryIcon({ category }: { category: string }) {
  switch (category.toLowerCase()) {
    case 'concert':
      return <Music className="h-12 w-12 text-white/20" />;
    case 'sports':
      return <Trophy className="h-12 w-12 text-white/20" />;
    case 'theatre':
      return <Theater className="h-12 w-12 text-white/20" />;
    default:
      return <Mic2 className="h-12 w-12 text-white/20" />;
  }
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

  const theme = posterThemes[event.category.toLowerCase()] ?? posterThemes.concert;

  const monthBadge = dateObj.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const dayBadge = dateObj.getDate();
  const formattedDateTime = dateObj.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      {/* Poster Header */}
      <div className={`relative h-36 bg-gradient-to-br ${theme.gradient} p-4 text-white`}>
        <div className="absolute right-4 bottom-3 transition-transform duration-300 group-hover:scale-110">
          <CategoryIcon category={event.category} />
        </div>

        <div className="flex items-start justify-between">
          <div className="flex flex-col items-center rounded-xl bg-white/95 px-2.5 py-1 text-center text-zinc-900 shadow-sm">
            <span className="text-[10px] font-bold tracking-wider text-[#F84464]">{monthBadge}</span>
            <span className="text-base font-extrabold leading-tight">{dayBadge}</span>
          </div>

          {isSoldOut ? (
            <span className="rounded-full bg-zinc-950/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-rose-300">
              Sold Out
            </span>
          ) : isFillingFast ? (
            <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-zinc-950 shadow-sm">
              Filling Fast · {event.seatsAvailable} left
            </span>
          ) : (
            <span className="rounded-full bg-black/30 px-2.5 py-1 font-mono text-[11px] text-white/85 backdrop-blur-sm">
              {event.eventCode}
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-4">
          <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize backdrop-blur-sm ${theme.pill}`}>
            {event.category}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-zinc-900">
            {event.name}
          </h3>

          <div className="mt-2.5 space-y-1.5 text-xs text-zinc-500">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              <span className="truncate">{event.venue}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              <span>{formattedDateTime}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 border-t border-zinc-100 pt-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-zinc-400">
                {isSoldOut ? 'No seats left' : `${event.seatsAvailable} seats available`}
              </p>
              <p className="text-lg font-extrabold text-zinc-900">
                ₹{Number(event.ticketPrice).toLocaleString('en-IN')}
                <span className="text-xs font-normal text-zinc-400"> onwards</span>
              </p>
            </div>

            <button
              type="button"
              disabled={isBookDisabled}
              onClick={() => onBook(event)}
              className="rounded-xl bg-[#F84464] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e13454] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500 disabled:shadow-none"
            >
              {isPast ? 'Ended' : isSoldOut ? 'Sold Out' : 'Book'}
            </button>
          </div>

          {isAdmin && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-zinc-100 pt-2.5">
              <button
                type="button"
                onClick={() => onAddSeats?.(event)}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Add Seats
              </button>
              <button
                type="button"
                onClick={() => onEdit?.(event)}
                className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-200"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(event)}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
