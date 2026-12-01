import { BadgeCheck } from 'lucide-react'
import { STATUS, SEVERITY } from '../data/floodData'

export function StatusBadge({ status, dark = false, className = '' }) {
  const s = STATUS[status] ?? STATUS.pending
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${dark ? s.dark : s.cls} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.dot }} />
      {s.label}
    </span>
  )
}

export function SeverityBadge({ severity, dark = false }) {
  const s = SEVERITY[severity] ?? SEVERITY.low
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ${dark ? s.dark : s.cls}`}>
      {s.label} severity
    </span>
  )
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm ring-1 ring-emerald-200">
      <BadgeCheck className="h-3.5 w-3.5" /> Verified by CDRRMO
    </span>
  )
}
