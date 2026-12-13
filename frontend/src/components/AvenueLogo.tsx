interface AvenueLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
}

/** Modern geometric Avenue emblem and wordmark. */
export function AvenueLogo({ variant = 'dark', showTagline = false }: AvenueLogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-zinc-900';
  const taglineColor = variant === 'light' ? 'text-pink-200/80' : 'text-zinc-500';

  return (
    <div className="inline-flex items-center gap-3">
      <svg
        viewBox="0 0 40 40"
        className="h-10 w-10 shrink-0 drop-shadow-md"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="avenue-emblem-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F84464" />
            <stop offset="100%" stopColor="#BE123C" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#avenue-emblem-grad)" />
        {/* Architectural Avenue Arch + Spotlight A */}
        <path
          d="M11 30L18.2 10.5C18.8 8.9 21.2 8.9 21.8 10.5L29 30"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15 23.5H25"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="20" cy="17.2" r="2" fill="#FDE047" />
      </svg>

      <div className="flex flex-col justify-center">
        <span className={`block text-lg font-black leading-none tracking-wider uppercase ${textColor}`}>
          Avenue
        </span>
        {showTagline && (
          <span className={`mt-0.5 block text-[11px] font-medium leading-tight tracking-wide ${taglineColor}`}>
            Life happens out there.
          </span>
        )}
      </div>
    </div>
  );
}
