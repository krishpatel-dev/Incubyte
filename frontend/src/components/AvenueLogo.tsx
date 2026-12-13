interface AvenueLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
}

/** Modern geometric Avenue squircle emblem and wordmark. */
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
          <linearGradient id="avenue-bg-grad" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FA2A55" />
            <stop offset="100%" stopColor="#C8093B" />
          </linearGradient>
          <linearGradient id="avenue-a-grad" x1="12" y1="8" x2="28" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFD6DF" />
          </linearGradient>
          <linearGradient id="avenue-swoosh-grad" x1="6" y1="31" x2="31" y2="19" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFE4EA" />
          </linearGradient>
        </defs>

        {/* Rounded squircle badge matching reference */}
        <rect width="40" height="40" rx="11" fill="url(#avenue-bg-grad)" />

        {/* Upper A-frame (left leg cut cleanly above the swoosh, right leg full) */}
        <path
          d="M17.6 8.8 C18.0 8.2 18.6 8.0 19.4 8.0 H20.9 C21.7 8.0 22.3 8.3 22.6 9.0 L30.8 30.8 H25.4 L22.9 23.8 C24.9 23.0 26.8 22.3 28.1 21.5 L21.0 13.8 C20.4 13.1 19.6 13.1 19.1 13.9 L14.5 22.4 C12.4 23.8 10.5 25.4 8.8 27.3 L17.6 8.8 Z"
          fill="url(#avenue-a-grad)"
        />

        {/* Sweeping curved swoosh crossbar */}
        <path
          d="M6.4 31.2 C10.4 24.4 18.5 19.4 29.8 19.8 C30.5 19.8 30.6 20.6 29.9 20.9 C23.2 23.6 16.8 26.6 12.6 31.2 H6.4 Z"
          fill="url(#avenue-swoosh-grad)"
        />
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
