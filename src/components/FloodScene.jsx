// Placeholder "photo" of a flooded street, drawn as SVG. Replace with real user-submitted images.
const SKIES = [
  ['#94A3B8', '#CBD5E1'], ['#64748B', '#A5B4C3'], ['#7C8BA1', '#C7D2DE'],
  ['#8FA3B8', '#D5DEE7'], ['#6B7C93', '#B4C0CE'], ['#A0AEC0', '#E2E8F0'],
]

export default function FloodScene({ variant = 0, className = '' }) {
  const [top, bottom] = SKIES[variant % SKIES.length]
  const water = 150 + (variant % 3) * 12
  const shift = (variant * 37) % 60
  const id = `sky${variant}`
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <linearGradient id={`w${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#6B7F73" />
          <stop offset="1" stopColor="#4B5D55" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${id})`} />
      {/* rain */}
      <g stroke="#fff" strokeOpacity=".25" strokeWidth="1">
        {Array.from({ length: 22 }).map((_, i) => (
          <line key={i} x1={(i * 19 + shift) % 400} y1={(i * 23) % 120} x2={(i * 19 + shift) % 400 - 4} y2={(i * 23) % 120 + 14} />
        ))}
      </g>
      {/* buildings */}
      <g fill="#475569" opacity=".85">
        <rect x={10 - shift / 3} y="70" width="70" height="110" rx="2" />
        <rect x={90 - shift / 3} y="95" width="55" height="85" rx="2" />
        <rect x={250 + shift / 4} y="60" width="80" height="120" rx="2" />
        <rect x={340 + shift / 4} y="100" width="60" height="80" rx="2" />
      </g>
      <g fill="#E2E8F0" opacity=".5">
        {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={22 + c * 26 - shift / 3} y={85 + r * 26} width="14" height="12" />))}
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`b${r}${c}`} x={262 + c * 22 + shift / 4} y={75 + r * 28} width="12" height="14" />))}
      </g>
      {/* utility pole */}
      <rect x={185 + shift / 2} y="40" width="5" height="150" fill="#334155" />
      <rect x={168 + shift / 2} y="52" width="40" height="4" fill="#334155" />
      <path d={`M0 60 Q 100 ${75 + shift / 4} ${187 + shift / 2} 54 T 400 64`} stroke="#334155" strokeWidth="1" fill="none" />
      {/* water */}
      <rect y={water} width="400" height={260 - water} fill={`url(#w${id})`} />
      <g stroke="#CBD5E1" strokeOpacity=".45" strokeWidth="1.5" fill="none" strokeLinecap="round">
        <path d={`M20 ${water + 18} q 15 -5 30 0 t 30 0`} />
        <path d={`M150 ${water + 40} q 15 -5 30 0 t 30 0 t 30 0`} />
        <path d={`M300 ${water + 24} q 15 -5 30 0 t 30 0`} />
        <path d={`M70 ${water + 70} q 15 -5 30 0 t 30 0`} />
      </g>
      {/* partially submerged car */}
      {variant % 2 === 0 && (
        <g transform={`translate(${220 - shift} ${water - 22})`}>
          <path d="M0 22 L8 6 Q10 0 18 0 L52 0 Q60 0 64 6 L74 22 Z" fill="#1E293B" opacity=".85" />
          <rect x="14" y="4" width="18" height="10" rx="2" fill="#94A3B8" opacity=".7" />
          <rect x="36" y="4" width="20" height="10" rx="2" fill="#94A3B8" opacity=".7" />
        </g>
      )}
    </svg>
  )
}
