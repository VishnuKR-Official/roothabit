export function ChronoHeroArt({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 960 360"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="chronoGlow1" cx="72%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.48" />
          <stop offset="45%" stopColor="#0ea5e9" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="chronoGlow2" cx="20%" cy="85%" r="48%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <rect width="960" height="360" fill="#09090b" />
      <rect width="960" height="360" fill="url(#chronoGlow1)" />
      <rect width="960" height="360" fill="url(#chronoGlow2)" />

      {/* Concentric 5-Chrono Time Rings */}
      <g transform="translate(715, 168)">
        <circle r="210" fill="none" stroke="url(#ringGrad)" strokeOpacity="0.16" strokeWidth="1" />
        <circle
          r="165"
          fill="none"
          stroke="url(#ringGrad)"
          strokeOpacity="0.26"
          strokeWidth="1.2"
          strokeDasharray="10 14"
        />
        <circle r="122" fill="none" stroke="url(#ringGrad)" strokeOpacity="0.42" strokeWidth="1.6" />
        <circle
          r="82"
          fill="none"
          stroke="#34d399"
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeDasharray="180 40"
        />
        <circle r="44" fill="#10b981" fillOpacity="0.09" stroke="#34d399" strokeOpacity="0.65" strokeWidth="1.5" />
        <circle r="5" fill="#6ee7b7" />
        {/* Orbiting chrono nodes */}
        <circle cx="165" cy="0" r="4.5" fill="#38bdf8" />
        <circle cx="-122" cy="0" r="4" fill="#a78bfa" />
        <circle cx="0" cy="-82" r="4.5" fill="#34d399" />
        <circle cx="58" cy="58" r="3" fill="#fbbf24" />
      </g>

      {/* Subtle perspective grid lines */}
      <g stroke="#27272a" strokeOpacity="0.45" strokeWidth="1">
        <line x1="0" y1="305" x2="960" y2="305" />
        <line x1="0" y1="335" x2="960" y2="335" />
        <line x1="120" y1="275" x2="0" y2="360" />
        <line x1="340" y1="275" x2="260" y2="360" />
        <line x1="560" y1="275" x2="560" y2="360" />
        <line x1="780" y1="275" x2="880" y2="360" />
      </g>
    </svg>
  );
}

export function DietBannerArt() {
  return (
    <svg
      viewBox="0 0 960 200"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="dietGlow" cx="78%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.38" />
          <stop offset="48%" stopColor="#10b981" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="960" height="200" fill="#0c0a09" />
      <rect width="960" height="200" fill="url(#dietGlow)" />
      {/* Stylized Kerala banana leaf arcs & spice bowls */}
      <g transform="translate(650, 100)">
        <path
          d="M-60,40 Q10,-90 190,-50 Q90,70 -60,40 Z"
          fill="#10b981"
          fillOpacity="0.16"
          stroke="#34d399"
          strokeOpacity="0.45"
          strokeWidth="1.4"
        />
        <path
          d="M-55,36 Q65,-15 182,-47"
          fill="none"
          stroke="#6ee7b7"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <circle cx="15" cy="-10" r="38" fill="#f59e0b" fillOpacity="0.12" stroke="#fbbf24" strokeOpacity="0.5" strokeWidth="1.5" />
        <circle cx="15" cy="-10" r="24" fill="#fbbf24" fillOpacity="0.18" />
        <circle cx="95" cy="18" r="28" fill="#10b981" fillOpacity="0.15" stroke="#34d399" strokeOpacity="0.5" strokeWidth="1.4" />
        <circle cx="155" cy="-22" r="18" fill="#f97316" fillOpacity="0.18" stroke="#fb923c" strokeOpacity="0.5" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

export function HairBannerArt() {
  return (
    <svg
      viewBox="0 0 960 200"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="hairGlow" cx="76%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.4" />
          <stop offset="50%" stopColor="#14b8a6" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="960" height="200" fill="#09090b" />
      <rect width="960" height="200" fill="url(#hairGlow)" />
      {/* Hibiscus & botanical droplets */}
      <g transform="translate(740, 100)">
        <circle r="76" fill="none" stroke="#38bdf8" strokeOpacity="0.22" strokeWidth="1.2" />
        <circle r="52" fill="none" stroke="#2dd4bf" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="6 8" />
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-32"
            rx="16"
            ry="28"
            transform={`rotate(${deg})`}
            fill="#f43f5e"
            fillOpacity="0.18"
            stroke="#fb7185"
            strokeOpacity="0.48"
            strokeWidth="1.2"
          />
        ))}
        <circle r="9" fill="#fde047" fillOpacity="0.6" />
        {/* Water droplets */}
        <circle cx="-110" cy="-24" r="6" fill="#38bdf8" fillOpacity="0.45" />
        <circle cx="-85" cy="42" r="4" fill="#2dd4bf" fillOpacity="0.55" />
        <circle cx="96" cy="-35" r="5" fill="#7dd3fc" fillOpacity="0.45" />
      </g>
    </svg>
  );
}

export function DevBannerArt() {
  return (
    <svg
      viewBox="0 0 960 200"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="devGlow" cx="76%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.42" />
          <stop offset="50%" stopColor="#10b981" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="960" height="200" fill="#09090b" />
      <rect width="960" height="200" fill="url(#devGlow)" />
      {/* Floating architecture nodes & links */}
      <g transform="translate(650, 100)" strokeOpacity="0.5">
        <line x1="0" y1="-40" x2="90" y2="-15" stroke="#a78bfa" strokeWidth="1.3" />
        <line x1="90" y1="-15" x2="180" y2="-50" stroke="#34d399" strokeWidth="1.3" />
        <line x1="90" y1="-15" x2="40" y2="48" stroke="#38bdf8" strokeWidth="1.3" />
        <line x1="90" y1="-15" x2="170" y2="38" stroke="#a78bfa" strokeWidth="1.3" />
        <line x1="40" y1="48" x2="170" y2="38" stroke="#34d399" strokeWidth="1.1" strokeDasharray="4 6" />
        <rect x="-16" y="-56" width="32" height="32" rx="8" fill="#18181b" stroke="#a78bfa" strokeWidth="1.5" />
        <rect x="70" y="-35" width="40" height="40" rx="10" fill="#18181b" stroke="#34d399" strokeWidth="1.8" />
        <rect x="164" y="-66" width="32" height="32" rx="8" fill="#18181b" stroke="#38bdf8" strokeWidth="1.5" />
        <rect x="24" y="32" width="32" height="32" rx="8" fill="#18181b" stroke="#38bdf8" strokeWidth="1.5" />
        <rect x="154" y="22" width="32" height="32" rx="8" fill="#18181b" stroke="#a78bfa" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export function ChronoBannerArt() {
  return (
    <svg
      viewBox="0 0 960 200"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="prismGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <rect width="960" height="200" fill="#09090b" />
      <g transform="translate(560, 100)">
        {[
          { x: 0, h: 120, o: 0.2 },
          { x: 70, h: 98, o: 0.28 },
          { x: 140, h: 76, o: 0.36 },
          { x: 210, h: 54, o: 0.48 },
          { x: 280, h: 36, o: 0.65 },
        ].map((bar, i) => (
          <rect
            key={i}
            x={bar.x}
            y={-bar.h / 2}
            width="42"
            height={bar.h}
            rx="10"
            fill="url(#prismGrad)"
            fillOpacity={bar.o}
            stroke="#6ee7b7"
            strokeOpacity={bar.o}
            strokeWidth="1.2"
          />
        ))}
      </g>
    </svg>
  );
}

export function PageHeroBanner({
  badge,
  title,
  subtitle,
  art,
  rightSlot,
}: {
  badge: string;
  title: string;
  subtitle: string;
  art: React.ReactNode;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800/90 shadow-lg animate-page-in">
      <div className="absolute inset-0">{art}</div>
      <div className="absolute inset-0 banner-vignette" />
      <div className="relative z-10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-zinc-100">
        <div className="space-y-1.5 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-white/10 border border-white/15 backdrop-blur-md text-emerald-300">
            {badge}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{title}</h2>
          <p className="text-xs sm:text-sm text-zinc-300/90">{subtitle}</p>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </div>
  );
}
