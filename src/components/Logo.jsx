import { Link } from 'react-router-dom'

export function LogoMark({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#0A1F44" />
      <path d="M20 6c5.2 6.4 9 11.6 9 16.4a9 9 0 0 1-18 0C11 17.6 14.8 12.4 20 6z" fill="#00C2CB" />
      <path d="M20 15.5a4.6 4.6 0 0 0-4.6 4.6c0 3.3 4.6 7.9 4.6 7.9s4.6-4.6 4.6-7.9a4.6 4.6 0 0 0-4.6-4.6z" fill="#0A1F44" />
      <circle cx="20" cy="20.1" r="1.8" fill="#00C2CB" />
      <path d="M8 33.5c2.4-1.4 4.4-1.4 6 0s3.6 1.4 6 0 4.4-1.4 6 0 3.6 1.4 6 0" stroke="#5EE0E6" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".7" />
    </svg>
  )
}

export default function Logo({ dark = false, to = '/', sub = 'Lipa City' }) {
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label="Flood Flow home">
      <LogoMark />
      <span className="leading-tight">
        <span className={`block font-display text-lg font-bold tracking-tight ${dark ? 'text-white' : 'text-navy-900'}`}>
          Flood<span className="text-teal-500">Flow</span>
        </span>
        <span className={`block text-[10px] font-medium uppercase tracking-[0.18em] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{sub}</span>
      </span>
    </Link>
  )
}
