export function RootHabitLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className={className}
      aria-label="RootHabit logo"
    >
      <defs>
        <radialGradient id="rhBgGlow" cx="50%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
          <stop offset="55%" stopColor="#0ea5e9" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#09090b" stopOpacity="1" />
        </radialGradient>
        <linearGradient id="rhHabitGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="55%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id="rhArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.68" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill="#09090b" />
      <rect width="512" height="512" rx="116" fill="url(#rhBgGlow)" />
      <rect
        x="10"
        y="10"
        width="492"
        height="492"
        rx="108"
        fill="none"
        stroke="#34d399"
        strokeOpacity="0.22"
        strokeWidth="6"
      />
      <path
        d="M124 316 A148 148 0 1 1 388 316"
        fill="none"
        stroke="url(#rhArcGrad)"
        strokeWidth="20"
        strokeLinecap="round"
      />
      <path
        d="M168 378 Q256 336 344 378"
        fill="none"
        stroke="#10b981"
        strokeOpacity="0.58"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M208 408 Q256 382 304 408"
        fill="none"
        stroke="#34d399"
        strokeOpacity="0.38"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M256 356 L256 176"
        fill="none"
        stroke="url(#rhHabitGrad)"
        strokeWidth="22"
        strokeLinecap="round"
      />
      <path
        d="M256 292 C192 288 156 244 156 188 C212 188 252 224 256 292 Z"
        fill="url(#rhHabitGrad)"
        fillOpacity="0.94"
      />
      <path
        d="M256 266 C320 262 356 218 356 162 C300 162 260 198 256 266 Z"
        fill="#38bdf8"
        fillOpacity="0.9"
      />
      <circle cx="256" cy="136" r="22" fill="#fbbf24" />
      <circle cx="256" cy="136" r="38" fill="#fbbf24" fillOpacity="0.2" />
    </svg>
  );
}
