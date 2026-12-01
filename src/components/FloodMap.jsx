import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Construction, Layers, Plus, Minus, LocateFixed, X, ShieldCheck, Info, Users } from 'lucide-react'
import LipaMap from './LipaMap'
import Toggle from './Toggle'
import { SeverityBadge } from './Badges'
import { LEVELS, ZONES, ALERT_LEVELS } from '../data/floodData'
import { useStore } from '../context/StoreContext'
import { formatTime, timeAgo } from '../lib/format'

function SelectionCard({ sel, onClose, alerts, closures, reports }) {
  if (!sel) return null
  const a = sel.type === 'alert' && alerts.find((x) => x.id === sel.id)
  const c = sel.type === 'closure' && closures.find((x) => x.id === sel.id)
  const r = sel.type === 'report' && reports.find((x) => x.id === sel.id)
  if (sel.type !== 'zone' && !a && !c && !r) return null
  let body
  if (sel.type === 'zone') {
    const z = ZONES.find((x) => x.id === sel.id)
    const lv = LEVELS[z.level]
    body = (
      <>
        <p className="text-xs font-medium text-slate-500">Flood zone</p>
        <p className="font-display font-semibold text-navy-900">{z.name}</p>
        <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${lv.bg} ${lv.text} ${lv.ring}`}>
          <span className="h-2 w-2 rounded-full" style={{ background: lv.color }} /> {lv.label}
        </span>
      </>
    )
  } else if (a) {
    body = (
      <>
        <p className="flex items-center gap-1 text-xs font-medium text-red-600"><ShieldCheck className="h-3.5 w-3.5" /> Official CDRRMO alert · {formatTime(a.createdAt)}</p>
        <p className="font-display font-semibold text-navy-900">{a.title} — {a.place}</p>
        <p className="mt-1 text-sm text-slate-600">{a.detail}</p>
      </>
    )
  } else if (r) {
    body = (
      <>
        <p className="flex items-center gap-1 text-xs font-medium text-emerald-700"><Users className="h-3.5 w-3.5" /> Verified community report · {timeAgo(r.createdAt)}</p>
        <p className="font-display font-semibold text-navy-900">{r.location}</p>
        <div className="mt-1.5"><SeverityBadge severity={r.severity} /></div>
        <Link to={`/reports?open=${r.id}`} className="mt-2 inline-block text-sm font-semibold text-teal-700 hover:underline">View report</Link>
      </>
    )
  } else {
    body = (
      <>
        <p className="text-xs font-medium text-red-600">Road closure · {c.status}</p>
        <p className="font-display font-semibold text-navy-900">{c.road}</p>
        <p className="mt-1 text-sm text-slate-600">{c.place}: {c.note}</p>
      </>
    )
  }
  return (
    <div className="glass-light absolute right-3 top-3 w-64 max-w-[calc(100%-1.5rem)] rounded-2xl p-4 shadow-soft">
      <button onClick={onClose} className="absolute right-2 top-2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close details">
        <X className="h-4 w-4" />
      </button>
      {body}
    </div>
  )
}

export default function FloodMap() {
  const { alerts, closures, reports } = useStore()
  const approved = reports.filter((r) => r.status === 'approved' && r.pin)
  const [showClosures, setShowClosures] = useState(true)
  const [showAlerts, setShowAlerts] = useState(true)
  const [showReports, setShowReports] = useState(true)
  const [hoverZone, setHoverZone] = useState(null)
  const [sel, setSel] = useState(null)
  const [zoom, setZoom] = useState(1)

  return (
    <section id="map" className="bg-slate-50 py-12 sm:py-16">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="eyebrow">Live Flood Map</span>
            <h1 className="section-title">Know the flood risk before you head out</h1>
            <p className="section-lead">Zones are color-coded by flood susceptibility. Tap a zone, alert, or closure to see details.</p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <Toggle checked={showClosures} onChange={setShowClosures} label="Show Road Closures" />
            <Toggle checked={showAlerts} onChange={setShowAlerts} label="Official Alerts" />
            <Toggle checked={showReports} onChange={setShowReports} label="Community Reports" />
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {/* map */}
          <div className="card relative overflow-hidden p-2 lg:col-span-2">
            <div className="relative overflow-hidden rounded-xl bg-slate-100">
              <div className="transition-transform duration-500 ease-out" style={{ transform: `scale(${zoom})` }}>
                <LipaMap
                  className="block h-auto w-full"
                  interactive
                  showClosures={showClosures}
                  showAlerts={showAlerts}
                  alerts={alerts}
                  closures={closures}
                  reports={showReports ? approved : []}
                  activeZone={hoverZone ?? (sel?.type === 'zone' ? sel.id : null)}
                  activeItem={sel?.id}
                  onZoneHover={setHoverZone}
                  onSelect={setSel}
                />
              </div>

              {/* official alert banner overlay */}
              {showAlerts && alerts[0] && (
                <div className="absolute left-3 top-3 flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-xl bg-red-600/95 px-3 py-2 text-xs font-semibold text-white shadow-lg sm:text-sm">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span className="truncate">CDRRMO: {alerts[0].title} for {alerts[0].place}</span>
                </div>
              )}

              <SelectionCard sel={sel} onClose={() => setSel(null)} alerts={alerts} closures={closures} reports={approved} />

              {/* map controls */}
              <div className="absolute bottom-[7.5rem] right-3 flex flex-col overflow-hidden sm:bottom-3 rounded-xl border border-slate-200 bg-white shadow-soft">
                <button className="p-2 text-slate-600 hover:bg-slate-50" onClick={() => setZoom((z) => Math.min(z + 0.25, 1.75))} aria-label="Zoom in"><Plus className="h-4 w-4" /></button>
                <button className="border-y border-slate-200 p-2 text-slate-600 hover:bg-slate-50" onClick={() => setZoom((z) => Math.max(z - 0.25, 1))} aria-label="Zoom out"><Minus className="h-4 w-4" /></button>
                <button className="p-2 text-slate-600 hover:bg-slate-50" onClick={() => { setZoom(1); setSel(null) }} aria-label="Reset view"><LocateFixed className="h-4 w-4" /></button>
              </div>

              {/* legend */}
              <div className="border-t border-slate-200 bg-white p-3 sm:glass-light sm:absolute sm:bottom-3 sm:left-3 sm:rounded-2xl sm:border sm:p-4 sm:shadow-soft">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-navy-900"><Layers className="h-3.5 w-3.5" /> Legend</p>
                <ul className="grid grid-cols-2 gap-1.5 text-xs text-slate-700 sm:block sm:space-y-1.5">
                  {Object.entries(LEVELS).map(([k, v]) => (
                    <li key={k} className="flex items-center gap-2">
                      <span className="h-3 w-5 rounded" style={{ background: v.color, opacity: 0.75 }} /> {v.label}
                    </li>
                  ))}
                  <li className={`flex items-center gap-2 ${showClosures ? '' : 'opacity-40'}`}>
                    <span className="h-0 w-5 border-t-[3px] border-dashed border-red-600" /> Road closure
                  </li>
                  <li className={`flex items-center gap-2 ${showAlerts ? '' : 'opacity-40'}`}>
                    <svg viewBox="0 0 24 24" className="h-3.5 w-5"><path d="M12 2 L22 20 L2 20Z" fill="#B91C1C" /></svg> Official alert
                  </li>
                  <li className={`flex items-center gap-2 ${showReports ? '' : 'opacity-40'}`}>
                    <span className="grid w-5 place-items-center"><span className="h-3 w-3 rounded-full border-2 border-navy-900 bg-teal-500" /></span> Verified report
                  </li>
                </ul>
              </div>
            </div>
            <p className="flex items-center gap-1.5 px-2 pb-1 pt-2 text-[11px] text-slate-400">
              <Info className="h-3.5 w-3.5" /> Illustrative map, not to scale. Zone levels are sample data.
            </p>
          </div>

          {/* side panel */}
          <div className="flex flex-col gap-6">
            <div id="alerts" className="card scroll-mt-24 p-5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-base font-semibold"><ShieldCheck className="h-5 w-5 text-teal-600" /> Official Alerts</h3>
                <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600">{alerts.length} active</span>
              </div>
              <ul className="mt-4 space-y-3">
                {alerts.length === 0 && <li className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-sm text-slate-500">No official alerts right now.</li>}
                {alerts.map((a) => (
                  <li key={a.id}>
                    <button
                      onClick={() => { setShowAlerts(true); setSel({ type: 'alert', id: a.id }) }}
                      className={`w-full rounded-xl border p-3 text-left transition hover:border-teal-300 hover:bg-teal-50/40 ${sel?.id === a.id ? 'border-teal-400 bg-teal-50/60' : 'border-slate-200'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold" style={{ color: ALERT_LEVELS[a.level]?.color }}>{a.title}</span>
                        <span className="text-[11px] text-slate-400">{formatTime(a.createdAt)}</span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-navy-900">{a.place}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{a.detail}</p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className={`card p-5 transition-opacity ${showClosures ? '' : 'opacity-60'}`}>
              <h3 className="flex items-center gap-2 text-base font-semibold"><Construction className="h-5 w-5 text-amber-600" /> Road Closures</h3>
              <ul className="mt-4 divide-y divide-slate-100">
                {closures.length === 0 && <li className="py-3 text-sm text-slate-500">No road closures reported.</li>}
                {closures.map((c) => (
                  <li key={c.id}>
                    <button onClick={() => { setShowClosures(true); setSel({ type: 'closure', id: c.id }) }} className="flex w-full items-start justify-between gap-3 py-2.5 text-left">
                      <span>
                        <span className="block text-sm font-medium text-navy-900">{c.road}</span>
                        <span className="block text-xs text-slate-500">{c.place}</span>
                      </span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${c.status === 'Closed' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'}`}>{c.status}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
