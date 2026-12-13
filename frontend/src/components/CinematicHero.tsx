import { Music, Trophy, Theater } from 'lucide-react';
import { AvenueLogo } from './AvenueLogo';

const particles = [
  { left: '12%', bottom: '18%', delay: '0s', size: 'h-1.5 w-1.5', color: 'bg-pink-300' },
  { left: '26%', bottom: '28%', delay: '1.6s', size: 'h-1 w-1', color: 'bg-amber-200' },
  { left: '42%', bottom: '14%', delay: '3.1s', size: 'h-2 w-2', color: 'bg-fuchsia-300' },
  { left: '58%', bottom: '24%', delay: '0.9s', size: 'h-1.5 w-1.5', color: 'bg-rose-300' },
  { left: '74%', bottom: '16%', delay: '2.4s', size: 'h-1 w-1', color: 'bg-amber-100' },
  { left: '86%', bottom: '30%', delay: '4.2s', size: 'h-1.5 w-1.5', color: 'bg-pink-200' },
];

/** Infinite 60fps cinematic live-event hero panel for the Avenue login page. */
export function CinematicHero() {
  return (
    <div className="relative hidden flex-col justify-between overflow-hidden bg-[#140710] p-12 text-white lg:flex">
      {/* Layer 1: Primary Live Concert Scene (slow Ken Burns camera motion) */}
      <img
        src="/posters/hero-concert.jpg"
        alt=""
        aria-hidden="true"
        className="animate-avenue-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      />

      {/* Layer 2 & 3: Seamless atmospheric glimpses of Stadium Sports & Theatre */}
      <img
        src="/posters/hero-sports.jpg"
        alt=""
        aria-hidden="true"
        className="animate-avenue-sports pointer-events-none absolute inset-0 h-full w-full object-cover mix-blend-screen"
      />
      <img
        src="/posters/hero-theatre.jpg"
        alt=""
        aria-hidden="true"
        className="animate-avenue-theatre pointer-events-none absolute inset-0 h-full w-full object-cover mix-blend-screen"
      />

      {/* Layer 4: Dark Maroon / Burgundy Brand Grading & Readability Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#160711]/90 via-[#2E0E24]/72 to-[#4B102C]/85"
      />

      {/* Layer 5: Sweeping Stage Spotlights */}
      <div
        aria-hidden="true"
        className="animate-avenue-beam-left pointer-events-none absolute -top-24 left-1/4 h-[135%] w-56 bg-gradient-to-b from-pink-400/35 via-fuchsia-500/12 to-transparent blur-2xl mix-blend-screen"
      />
      <div
        aria-hidden="true"
        className="animate-avenue-beam-right pointer-events-none absolute -top-24 right-1/4 h-[135%] w-52 bg-gradient-to-b from-amber-200/30 via-[#F84464]/15 to-transparent blur-2xl mix-blend-screen"
      />

      {/* Layer 6: Drifting Stage Haze & Glowing Particles */}
      <div
        aria-hidden="true"
        className="animate-avenue-smoke pointer-events-none absolute inset-x-0 -bottom-16 h-64 bg-radial from-fuchsia-500/20 via-rose-900/10 to-transparent blur-3xl"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {particles.map((p, idx) => (
          <span
            key={idx}
            style={{ left: p.left, bottom: p.bottom, animationDelay: p.delay }}
            className={`animate-avenue-particle absolute rounded-full blur-[0.5px] ${p.size} ${p.color}`}
          />
        ))}
      </div>

      {/* Foreground Content (Preserves exact layout, contrast & readability) */}
      <div className="relative z-10">
        <AvenueLogo variant="light" showTagline />
      </div>

      <div className="relative z-10 max-w-md space-y-6">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#FF859B]">
            Life happens out there.
          </p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight drop-shadow-sm">
            Your front-row pass to concerts, theatre, sports &amp; summits.
          </h1>
        </div>

        <div className="grid grid-cols-3 gap-3 text-xs text-zinc-100">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-md">
            <Music className="mb-2 h-5 w-5 text-[#FF7B93]" />
            Live Concerts
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-md">
            <Trophy className="mb-2 h-5 w-5 text-[#FF7B93]" />
            Stadium Sports
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-md">
            <Theater className="mb-2 h-5 w-5 text-[#FF7B93]" />
            Plays &amp; Comedy
          </div>
        </div>
      </div>

      <p className="relative z-10 text-xs text-zinc-300/80">
        Instant e-tickets · Atomic seat reservations
      </p>
    </div>
  );
}
