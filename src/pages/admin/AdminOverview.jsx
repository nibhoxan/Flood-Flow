import { Link, useNavigate } from 'react-router-dom'
import { FileText, Clock, Eye, CheckCircle2, XCircle, Megaphone, Construction, ArrowRight, Check, Ban } from 'lucide-react'
import LipaMap from '../../components/LipaMap'
import ReportPhoto from '../../components/ReportPhoto'
import { StatusBadge, SeverityBadge } from '../../components/Badges'
import { NotificationItem } from '../../components/NotificationBell'
import { useStore } from '../../context/StoreContext'
import { SEVERITY } from '../../data/floodData'
import { timeAgo } from '../../lib/format'

export default function AdminOverview() {
  const { reports, alerts, closures, userName, setReportStatus, myNotifications, user, markRead } = useStore()
  const navigate = useNavigate()
  const by = (s) => reports.filter((r) => r.status === s).length
  const stats = [
    { label: 'Total Reports', value: reports.length, icon: FileText, tone: 'text-teal-300 bg-teal-400/10', to: '/admin/reports' },
    { label: 'Pending', value: by('pending'), icon: Clock, tone: 'text-slate-200 bg-slate-400/15', to: '/admin/reports?status=pending' },
    { label: 'Under Review', value: by('review'), icon: Eye, tone: 'text-yellow-300 bg-yellow-400/10', to: '/admin/reports?status=review' },
    { label: 'Approved', value: by('approved'), icon: CheckCircle2, tone: 'text-emerald-300 bg-emerald-400/10', to: '/admin/reports?status=approved' },
    { label: 'Rejected', value: by('rejected'), icon: XCircle, tone: 'text-red-300 bg-red-400/10', to: '/admin/reports?status=rejected' },
  ]
  const queue = reports.filter((r) => r.status === 'pending' || r.status === 'review').sort((a, b) => b.createdAt - a.createdAt).slice(0, 5)
  const open = reports.filter((r) => r.status !== 'rejected')
  const maxSev = Math.max(1, ...Object.keys(SEVERITY).map((k) => open.filter((r) => r.severity === k).length))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="admin-h1">Good day, {user.name.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-slate-400">{queue.length ? `${queue.length} report${queue.length > 1 ? 's' : ''} waiting for a decision.` : 'No reports waiting for review.'}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, tone, to }, i) => (
          <Link key={label} to={to} className={`admin-panel group p-4 transition hover:border-white/20 ${i === 0 ? 'col-span-2 sm:col-span-1' : ''}`}>
            <span className={`grid h-9 w-9 place-items-center rounded-lg ${tone}`}><Icon className="h-[18px] w-[18px]" /></span>
            <p className="mt-4 font-display text-3xl font-semibold tabular-nums text-white">{value}</p>
            <p className="text-sm text-slate-400">{label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="admin-panel xl:col-span-2">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <h2 className="font-semibold text-white">Needs attention</h2>
            <Link to="/admin/reports" className="inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:underline">All reports <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          {queue.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-slate-500">All caught up.</p>
          ) : (
            <ul className="divide-y divide-white/[0.05]">
              {queue.map((r) => (
                <li key={r.id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center">
                  <Link to={`/admin/reports?open=${r.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-800"><ReportPhoto report={r} className="h-full w-full" /></div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-100">{r.location}</p>
                      <p className="text-xs text-slate-500">{userName(r.userId)} · {timeAgo(r.createdAt)}</p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={r.severity} dark />
                    <StatusBadge status={r.status} dark />
                    <button onClick={() => setReportStatus(r.id, 'approved')} className="admin-btn bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25" aria-label={`Approve ${r.location}`}><Check className="h-3.5 w-3.5" /></button>
                    <button onClick={() => setReportStatus(r.id, 'rejected')} className="admin-btn bg-red-500/15 text-red-300 hover:bg-red-500/25" aria-label={`Reject ${r.location}`}><Ban className="h-3.5 w-3.5" /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="admin-panel p-5">
          <h2 className="font-semibold text-white">Open reports by severity</h2>
          <p className="text-xs text-slate-500">Pending, under review and approved</p>
          <div className="mt-5 space-y-4">
            {Object.entries(SEVERITY).reverse().map(([k, s]) => {
              const n = open.filter((r) => r.severity === k).length
              return (
                <div key={k}>
                  <div className="flex justify-between text-sm"><span className="text-slate-300">{s.label}</span><span className="tabular-nums text-slate-400">{n}</span></div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/5">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(n / maxSev) * 100}%`, background: s.dot }} />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link to="/admin/alerts" className="rounded-xl bg-white/[0.03] p-3 hover:bg-white/[0.06]">
              <Megaphone className="h-4 w-4 text-red-300" />
              <p className="mt-2 font-display text-2xl font-semibold text-white">{alerts.length}</p>
              <p className="text-xs text-slate-400">Active alerts</p>
            </Link>
            <Link to="/admin/closures" className="rounded-xl bg-white/[0.03] p-3 hover:bg-white/[0.06]">
              <Construction className="h-4 w-4 text-amber-300" />
              <p className="mt-2 font-display text-2xl font-semibold text-white">{closures.length}</p>
              <p className="text-xs text-slate-400">Road closures</p>
            </Link>
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="admin-panel overflow-hidden xl:col-span-2">
          <div className="border-b border-white/[0.06] px-5 py-4">
            <h2 className="font-semibold text-white">Situation map</h2>
            <p className="text-xs text-slate-500">Alerts, closures and approved reports as the public sees them</p>
          </div>
          <div className="p-3">
            <div className="overflow-hidden rounded-xl">
              <LipaMap className="block h-auto w-full" alerts={alerts} closures={closures} reports={reports.filter((r) => r.status === 'approved' && r.pin)} />
            </div>
          </div>
        </section>
        <section className="admin-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <h2 className="font-semibold text-white">Recent notifications</h2>
            <Link to="/admin/notifications" className="text-xs font-semibold text-teal-300 hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-white/[0.05]">
            {myNotifications.slice(0, 6).map((n) => (
              <NotificationItem key={n.id} n={n} dark unread={!n.readBy.includes(user.id)} onOpen={(x) => { markRead(x.id); navigate(x.link) }} />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
