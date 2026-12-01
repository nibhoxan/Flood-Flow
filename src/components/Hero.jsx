import { Map, Send, ShieldCheck, Clock, MapPinned, AlertTriangle, Construction } from 'lucide-react'
import { Link } from 'react-router-dom'
import LipaMap from './LipaMap'
import { useStore } from '../context/StoreContext'
import Waves from './Waves'
import { LEVELS } from '../data/floodData'

const STATS = [
  { icon: MapPinned, value: '72', label: 'Barangays covered' },
  { icon: Clock, value: '24/7', label: 'Monitoring' },
  { icon: ShieldCheck, value: 'CDRRMO', label: 'Verified alerts' },
]

export default function Hero() {
  const { alerts, closures, reports } = useStore()
  const approved = reports.filter((r) => r.status === 'approved' && r.pin)
  return (
    <section className="relative isolate overflow-hidden bg-navy-900 pb-28 pt-14 text-white sm:pb-36 sm:pt-20">
      {/* background glow + grid */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-teal-500/20 blur-3xl" />
        <div className="absolute -right-32 top-24 h-[24rem] w-[24rem] rounded-full bg-navy-600/50 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px]" />
      </div>

      <div className="container-x grid items-center gap-14 lg:grid-cols-2">
        <div>
          <span className="eyebrow-dark">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-400" />
            </span>
            CDRRMO Supported Solution
          </span>
          <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Flood Flow for <span className="bg-gradient-to-r from-teal-300 to-teal-500 bg-clip-text text-transparent">Lipa City</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Real-time flood monitoring, road closures, and community reporting — A CDRRMO Supported Solution.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/map" className="btn-primary"><Map className="h-4 w-4" /> View Live Flood Map</Link>
            <Link to="/submit" className="btn-ghost"><Send className="h-4 w-4" /> Submit a Report</Link>
          </div>

          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-3">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="glass rounded-2xl p-4">
                <Icon className="h-5 w-5 text-teal-400" />
                <dt className="sr-only">{label}</dt>
                <dd className="mt-3 font-display text-lg font-bold text-white sm:text-xl">{value}</dd>
                <dd className="text-xs text-slate-400">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* map preview */}
        <div className="relative mx-auto w-full max-w-xl">
          <div className="glass rounded-3xl p-3 shadow-2xl shadow-black/30">
            <div className="flex items-center justify-between px-2 pb-3 pt-1">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span className="h-2 w-2 rounded-full bg-teal-400" /> Live flood map
              </div>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-slate-300">Updated 2 min ago</span>
            </div>
            <div className="overflow-hidden rounded-2xl bg-white">
              <Link to="/map" aria-label="Open the live flood map"><LipaMap className="block h-auto w-full" showLabels alerts={alerts} closures={closures} reports={approved} /></Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-2 pb-1 pt-3 text-xs text-slate-300">
              {Object.entries(LEVELS).map(([k, v]) => (
                <span key={k} className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: v.color }} /> {v.short}
                </span>
              ))}
            </div>
          </div>

          <div className="absolute -left-4 top-16 hidden animate-float rounded-2xl border border-slate-200 bg-white p-3 text-navy-900 shadow-soft sm:block">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-red-50 text-red-600"><AlertTriangle className="h-5 w-5" /></span>
              <div>
                <p className="text-xs text-slate-500">Official alerts</p>
                <p className="text-sm font-bold">{alerts.length} active</p>
              </div>
            </div>
          </div>
          <div className="absolute -right-3 bottom-20 hidden animate-float rounded-2xl border border-slate-200 bg-white p-3 text-navy-900 shadow-soft [animation-delay:1.5s] sm:block">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-600"><Construction className="h-5 w-5" /></span>
              <div>
                <p className="text-xs text-slate-500">Road closures</p>
                <p className="text-sm font-bold">{closures.length} reported</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Waves />
    </section>
  )
}
