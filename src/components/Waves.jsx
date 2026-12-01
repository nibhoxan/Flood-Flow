// Subtle layered water waves. Each path is two identical periods wide so a -50% translate loops seamlessly.
const wave = (amp, y) =>
  `M0 ${y} C 150 ${y - amp} 350 ${y + amp} 500 ${y} S 850 ${y - amp} 1000 ${y} S 1350 ${y + amp} 1500 ${y} S 1850 ${y - amp} 2000 ${y} V 200 H 0 Z`

export default function Waves({ className = '' }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden ${className}`} aria-hidden="true">
      <svg className="relative block h-28 w-[200%] animate-wave-slow sm:h-36" viewBox="0 0 2000 200" preserveAspectRatio="none">
        <path d={wave(18, 70)} fill="#00C2CB" fillOpacity="0.08" />
      </svg>
      <svg className="absolute bottom-0 block h-24 w-[200%] animate-wave-mid sm:h-28" viewBox="0 0 2000 200" preserveAspectRatio="none">
        <path d={wave(14, 90)} fill="#00C2CB" fillOpacity="0.10" />
      </svg>
      <svg className="absolute bottom-0 block h-16 w-[200%] animate-wave-fast sm:h-20" viewBox="0 0 2000 200" preserveAspectRatio="none">
        <path d={wave(10, 110)} fill="#F8FAFC" />
      </svg>
    </div>
  )
}
