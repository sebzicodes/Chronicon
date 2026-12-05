/**
 * The dashboard's banner illustration: a castle on a hill under a dusk sky
 * (a moonlit night in dark mode). Colors come from the `--art-*` variables
 * in globals.css so it follows the theme. Decorative only.
 */
export function DashboardArt({ className }: { className?: string }) {
  const stars = [
    [40, 30, 1.2],
    [90, 18, 0.9],
    [210, 26, 1.1],
    [260, 12, 0.8],
    [330, 34, 1.3],
    [380, 16, 0.9],
    [440, 40, 1],
    [520, 22, 1.2],
    [600, 30, 0.9],
    [560, 60, 0.8],
    [300, 60, 0.7],
    [130, 52, 0.8],
  ]
  return (
    <svg
      viewBox="0 0 640 220"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden
      className={className}
    >
      <defs>
        <linearGradient id="art-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--art-sky-top)" }} />
          <stop offset="100%" style={{ stopColor: "var(--art-sky-bottom)" }} />
        </linearGradient>
        <radialGradient id="art-halo">
          <stop
            offset="0%"
            style={{ stopColor: "var(--art-sun)", stopOpacity: 0.55 }}
          />
          <stop
            offset="100%"
            style={{ stopColor: "var(--art-sun)", stopOpacity: 0 }}
          />
        </radialGradient>
      </defs>

      <rect width="640" height="220" fill="url(#art-sky)" />
      <g
        style={{ fill: "var(--art-star)", opacity: "var(--art-star-opacity)" }}
      >
        {stars.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      <circle cx="560" cy="58" r="60" fill="url(#art-halo)" />
      <circle cx="560" cy="58" r="20" style={{ fill: "var(--art-sun)" }} />

      {/* Far and near mountains */}
      <path
        d="M0 150 L60 112 L110 136 L170 86 L230 130 L290 100 L350 140 L420 92 L480 126 L540 96 L600 130 L640 116 L640 220 L0 220Z"
        style={{ fill: "var(--art-far)" }}
      />
      <path
        d="M0 176 L80 140 L140 165 L210 126 L270 160 L330 146 L400 170 L470 138 L530 160 L590 142 L640 156 L640 220 L0 220Z"
        style={{ fill: "var(--art-near)" }}
      />

      {/* Path up to the castle */}
      <path
        d="M330 220 Q390 204 420 190 T462 172"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        style={{ stroke: "var(--art-path)" }}
      />

      {/* Castle */}
      <g style={{ fill: "var(--art-castle)" }}>
        <rect x="420" y="150" width="104" height="24" />
        <rect x="450" y="118" width="42" height="56" />
        {[450, 459, 468, 477, 486].map((x) => (
          <rect key={x} x={x} y="112" width="6" height="7" />
        ))}
        <rect x="430" y="132" width="17" height="42" />
        <path d="M428 133 L438.5 112 L449 133Z" />
        <rect x="496" y="128" width="17" height="46" />
        <path d="M494 129 L504.5 106 L515 129Z" />
        {[420, 430, 506, 516].map((x) => (
          <rect key={x} x={x} y="145" width="6" height="6" />
        ))}
      </g>
      <path
        d="M504.5 106 L504.5 92"
        strokeWidth="1.5"
        style={{ stroke: "var(--art-castle)" }}
      />
      <path
        d="M504.5 92 L517 95.5 L504.5 99Z"
        style={{ fill: "var(--art-flag)" }}
      />
      <g style={{ fill: "var(--art-window)" }}>
        <rect x="467" y="130" width="4" height="7" rx="2" />
        <rect x="477" y="142" width="4" height="7" rx="2" />
        <rect x="436" y="142" width="4" height="6" rx="2" />
        <rect x="502" y="140" width="4" height="6" rx="2" />
        <path d="M463 174 L463 164 Q471 156 479 164 L479 174Z" />
      </g>

      {/* Foreground hill and pines */}
      <path
        d="M0 204 Q120 184 260 198 T470 172 Q560 168 640 188 L640 220 L0 220Z"
        style={{ fill: "var(--art-ground)" }}
      />
      <g style={{ fill: "var(--art-ground)" }}>
        {[
          [30, 198],
          [52, 194],
          [78, 198],
          [586, 182],
          [606, 186],
          [626, 184],
        ].map(([x, y]) => (
          <path
            key={x}
            d={`M${x} ${y} L${x + 8} ${y - 26} L${x + 16} ${y}Z M${x + 2} ${y - 12} L${x + 8} ${y - 32} L${x + 14} ${y - 12}Z`}
          />
        ))}
      </g>
    </svg>
  )
}
