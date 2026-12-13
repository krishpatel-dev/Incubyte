import { useEffect, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, MapPin, Sparkles } from 'lucide-react';
import { EventItem } from '../types';
import { getHeroBannerUrl } from '../utils/poster';

interface FeaturedCarouselProps {
  events: EventItem[];
  onBook: (event: EventItem) => void;
}

/** Auto-advancing horizontal carousel highlighting top upcoming experiences with 16:9 banners. */
export function FeaturedCarousel({ events, onBook }: FeaturedCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = events.length;

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4500);
    return () => clearInterval(timer);
  }, [count, isPaused]);

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, count]);

  if (count === 0) return null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <section
      aria-label="Featured Experiences"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative mb-8 overflow-hidden rounded-3xl bg-zinc-950 shadow-xl"
    >
      {/* Horizontal sliding track */}
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {events.map((event) => {
          const bannerUrl = getHeroBannerUrl(event.category);

          return (
            <div
              key={event.id}
              className="relative w-full shrink-0 overflow-hidden p-6 text-white sm:px-14 sm:py-10"
            >
              {/* Wide 16:9 Horizontal Banner Image */}
              <img
                src={bannerUrl}
                alt={`${event.name} banner`}
                className="absolute inset-0 h-full w-full object-cover"
              />
              {/* Editorial dark gradient scrim for crisp contrast */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-zinc-950/65 to-zinc-950/40" />

              <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F84464]/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#FF859B] backdrop-blur-sm">
                      <Sparkles className="h-3.5 w-3.5" />
                      Featured Experience
                    </span>
                    <span className="rounded-full border border-white/25 bg-black/40 px-2.5 py-0.5 text-xs font-medium capitalize text-white/95 backdrop-blur-sm">
                      {event.category}
                    </span>
                  </div>

                  <h1 className="mt-3 text-2xl font-extrabold tracking-tight drop-shadow sm:text-4xl">
                    {event.name}
                  </h1>

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-zinc-200">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#FF859B]" />
                      {event.venue}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-[#FF859B]" />
                      {new Date(event.dateTime).toLocaleString(undefined, {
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
                    <p className="text-xs text-zinc-300">Starting from</p>
                    <p className="text-2xl font-extrabold text-white drop-shadow">
                      ₹{Number(event.ticketPrice).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBook(event)}
                    className="rounded-xl bg-[#F84464] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#F84464]/35 transition hover:bg-[#e13454]"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Left / Right Arrow Controls */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous featured event"
            className="absolute top-1/2 left-3 z-20 hidden -translate-y-1/2 rounded-full bg-black/45 p-2 text-white/90 backdrop-blur-sm transition hover:bg-black/75 sm:block"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next featured event"
            className="absolute top-1/2 right-3 z-20 hidden -translate-y-1/2 rounded-full bg-black/45 p-2 text-white/90 backdrop-blur-sm transition hover:bg-black/75 sm:block"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dot Indicators */}
          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5">
            {events.map((ev, idx) => (
              <button
                key={ev.id}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex ? 'w-6 bg-[#F84464]' : 'w-2 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
