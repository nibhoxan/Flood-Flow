import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MapPin, Clock, Plus, Inbox, MessageSquare } from 'lucide-react'
import ReportPhoto from '../components/ReportPhoto'
import ReportModal from '../components/ReportModal'
import { StatusBadge, SeverityBadge } from '../components/Badges'
import { useStore } from '../context/StoreContext'
import { STATUS } from '../data/floodData'
import { timeAgo } from '../lib/format'

const STATUS_HELP = {
  pending: 'Waiting for CDRRMO to pick it up.',
  review: 'CDRRMO is checking this report now.',
  approved: 'Verified and visible to the public.',
  rejected: 'Not published. See the note for the reason.',
}

export default function MyReportsPage() {
  const { reports, user } = useStore()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('all')
  const mine = useMemo(() => reports.filter((r) => r.userId === user.id).sort((a, b) => b.createdAt - a.createdAt), [reports, user.id])
  const counts = Object.fromEntries(Object.keys(STATUS).map((k) => [k, mine.filter((r) => r.status === k).length]))
  const shown = mine.filter((r) => filter === 'all' || r.status === filter)
  const openId = params.get('open')
  const open = mine.find((r) => r.id === openId) ?? null

  useEffect(() => { if (openId && !open) setParams({}, { replace: true }) }, [openId, open, setParams])

  return (
    <section className="bg-slate-50 py-12 sm:py-16">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="eyebrow">My Reports</span>
            <h1 className="section-title">Your flood reports</h1>
            <p className="mt-2 text-slate-600">Track the review status of everything you've submitted.</p>
          </div>
          <Link to="/submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-soft hover:bg-navy-800">
            <Plus className="h-4 w-4 text-teal-400" /> New report
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries(STATUS).map(([k, s]) => (
            <button key={k} onClick={() => setFilter(filter === k ? 'all' : k)}
              className={`card p-4 text-left ${filter === k ? 'border-teal-400 ring-4 ring-teal-500/10' : ''}`}>
              <span className="flex items-center gap-2 text-xs font-medium text-slate-500"><span className="h-2 w-2 rounded-full" style={{ background: s.dot }} /> {s.label}</span>
              <span className="mt-1 block font-display text-2xl font-bold text-navy-900">{counts[k]}</span>
            </button>
          ))}
        </div>

        {filter !== 'all' && (
          <p className="mt-4 text-sm text-slate-500">Showing {STATUS[filter].label.toLowerCase()} reports. <button onClick={() => setFilter('all')} className="font-semibold text-teal-700 hover:underline">Show all</button></p>
        )}

        <div className="mt-6 grid gap-4">
          {shown.length === 0 && (
            <div className="card flex flex-col items-center p-12 text-center">
              <Inbox className="h-8 w-8 text-slate-400" />
              <p className="mt-3 font-semibold text-navy-900">{mine.length ? 'No reports with this status' : "You haven't submitted any reports yet"}</p>
              {!mine.length && <Link to="/submit" className="mt-4 text-sm font-semibold text-teal-700 hover:underline">Submit your first report</Link>}
            </div>
          )}
          {shown.map((r) => (
            <button key={r.id} onClick={() => setParams({ open: r.id })}
              className={`card card-hover flex flex-col overflow-hidden text-left sm:flex-row ${openId === r.id ? 'ring-4 ring-teal-500/20' : ''}`}>
              <div className="aspect-[16/9] bg-slate-200 sm:aspect-auto sm:w-56 sm:shrink-0">
                <ReportPhoto report={r} className="h-full w-full" />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h2 className="flex items-start gap-2 text-base font-semibold"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" /> {r.location}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{r.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Submitted {timeAgo(r.createdAt)}</span>
                    <SeverityBadge severity={r.severity} />
                  </div>
                  {r.statusNote && <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-600"><MessageSquare className="mt-px h-3.5 w-3.5 shrink-0" /> {r.statusNote}</p>}
                </div>
                <div className="shrink-0 sm:text-right">
                  <StatusBadge status={r.status} />
                  <p className="mt-1.5 max-w-[14rem] text-xs text-slate-500">{STATUS_HELP[r.status]}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
      <ReportModal report={open} showStatus onClose={() => setParams({}, { replace: true })} />
    </section>
  )
}
