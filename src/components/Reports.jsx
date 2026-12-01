import { useState } from 'react'
import { MapPin, Clock, BadgeCheck, Hourglass, Droplets } from 'lucide-react'
import FloodScene from './FloodScene'
import { REPORTS } from '../data/floodData'

const FILTERS = [
  { id: 'all', label: 'All reports' },
  { id: 'verified', label: 'Verified' },
  { id: 'review', label: 'Under Review' },
]

function StatusBadge({ status }) {
  return status === 'verified' ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
      <BadgeCheck className="h-3.5 w-3.5" /> Verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
      <Hourglass className="h-3.5 w-3.5" /> Under Review
    </span>
  )
}

export default function Reports() {
  const [filter, setFilter] = useState('all')
  const items = REPORTS.filter((r) => filter === 'all' || r.status === filter)

  return (
    <section id="reports" className="section bg-white">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="eyebrow">Community Reports</span>
            <h2 className="section-title">Flooded roads, reported by residents</h2>
            <p className="section-lead">Reports stay “Under Review” until CDRRMO personnel confirm them.</p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1" role="tablist">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${filter === f.id ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((r) => (
            <article key={r.id} className="card card-hover group overflow-hidden">
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
                <FloodScene variant={r.scene} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute left-3 top-3"><StatusBadge status={r.status} /></div>
                <span className="absolute bottom-3 right-3 rounded-md bg-black/40 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white backdrop-blur">Placeholder photo</span>
              </div>
              <div className="p-5">
                <h3 className="flex items-start gap-2 text-base font-semibold">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" /> {r.place}
                </h3>
                <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {r.time}</span>
                  <span className="flex items-center gap-1"><Droplets className="h-3.5 w-3.5" /> {r.depth}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <a href="#submit" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-navy-900 transition hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-soft">
            Seen flooding nearby? Submit a report
          </a>
        </div>
      </div>
    </section>
  )
}
