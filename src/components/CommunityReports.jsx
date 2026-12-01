import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MapPin, Clock, ArrowRight, Inbox } from 'lucide-react'
import ReportPhoto from './ReportPhoto'
import ReportModal from './ReportModal'
import { SeverityBadge, VerifiedBadge } from './Badges'
import { useStore } from '../context/StoreContext'
import { timeAgo } from '../lib/format'

const FILTERS = [['all', 'All'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']]

// Public grid. Only reports an admin has Approved are ever shown here.
export default function CommunityReports({ limit, showFilters = true }) {
  const { reports } = useStore()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('all')

  const approved = useMemo(
    () => reports.filter((r) => r.status === 'approved').sort((a, b) => b.createdAt - a.createdAt),
    [reports],
  )
  const shown = approved.filter((r) => filter === 'all' || r.severity === filter).slice(0, limit ?? Infinity)
  const openId = params.get('open')
  const open = approved.find((r) => r.id === openId) ?? null

  useEffect(() => {
    if (openId && !open) setParams({}, { replace: true }) // not approved (or removed): don't show it
  }, [openId, open, setParams])

  return (
    <>
      {showFilters && (
        <div className="mb-8 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1" role="tablist" aria-label="Filter by severity">
          {FILTERS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={filter === id} onClick={() => setFilter(id)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${filter === id ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900'}`}>
              {label}
            </button>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <div className="card flex flex-col items-center p-12 text-center">
          <Inbox className="h-8 w-8 text-slate-400" />
          <p className="mt-3 font-semibold text-navy-900">No approved reports yet</p>
          <p className="mt-1 text-sm text-slate-500">Reports appear here once CDRRMO approves them.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((r) => (
            <button key={r.id} onClick={() => setParams({ open: r.id })} className="card card-hover group overflow-hidden text-left">
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
                <ReportPhoto report={r} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute left-3 top-3"><VerifiedBadge /></div>
                {!r.photo && <span className="absolute bottom-3 right-3 rounded-md bg-black/40 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white backdrop-blur">Sample photo</span>}
              </div>
              <div className="p-5">
                <h3 className="flex items-start gap-2 text-base font-semibold"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" /> {r.location}</h3>
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {timeAgo(r.createdAt)}</span>
                  <SeverityBadge severity={r.severity} />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {limit && approved.length > limit && (
        <div className="mt-10 text-center">
          <Link to="/reports" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-navy-900 transition hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-soft">
            View all community reports <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      <ReportModal report={open} onClose={() => setParams({}, { replace: true })} />
    </>
  )
}
