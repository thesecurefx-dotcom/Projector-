export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex flex-col items-center select-none leading-none">
      <span className="relative inline-flex items-center justify-center">
        {/* Golden swoosh arc matching the ADM Communication brand mark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 140 24"
          className={
            compact
              ? 'pointer-events-none absolute -top-1 -left-2 w-24 h-4'
              : 'pointer-events-none absolute -top-1.5 -left-3 w-36 h-6'
          }
          fill="none"
        >
          <path
            d="M4 21C24 6 62 2 106 8"
            stroke="url(#adm-swoosh)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="adm-swoosh" x1="4" y1="21" x2="106" y2="8" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D4961F" />
              <stop offset="50%" stopColor="#FFE078" />
              <stop offset="100%" stopColor="#F5C542" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>
        <span
          className={`font-extrabold italic tracking-tight bg-gradient-to-b from-white via-[#E5E3DD] to-[#9E9B93] bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] ${
            compact ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'
          }`}
        >
          ADM
        </span>
      </span>
      <span
        className={`font-bold tracking-[0.14em] text-[#F5C542] uppercase ${
          compact ? 'text-[9px] mt-0.5' : 'text-xs sm:text-[13px] mt-0.5'
        }`}
      >
        Communication
      </span>
    </span>
  );
}
