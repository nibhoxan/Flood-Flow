import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Check, Ban, Eye, Inbox } from 'lucide-react'
import ReportPhoto from '../../components/ReportPhoto'
import { StatusBadge, SeverityBadge } from '../../components/Badges'
import AdminReportDrawer from './AdminReportDrawer'
import { useStore } from '../../context/StoreContext'
import { STATUS } from '../../data/floodData'
import { formatDate } from '../../lib/format'

export default function AdminReports() {
  const { reports, userName, setReportStatus } = useStore()
  const [params, setParams] = useSearchParams()
  const [status, setStatus] = useState(params.get('status') ?? 'all')
  const [severity, setSeverity] = useState('all')
  const [q, setQ] = useState('')

  const sorted = useMemo(() => [...reports].sort((a, b) => b.createdAt - a.createdAt), [reports])
  const counts = { all: reports.length, ...Object.fromEntries(Object.keys(STATUS).map((k) => [k, reports.filter((r) => r.status === k).length])) }
  const term = q.trim().toLowerCase()
  const rows = sorted.filter((r) =>
    (status === 'all' || r.status === status) &&
    (severity === 'all' || r.severity === severity) &&
    (!term || r.location.toLowerCase().includes(term) || userName(r.userId).toLowerCase().includes(term) || r.description.toLowerCase().includes(term)),
  )
  const openId = params.get('open')
  const open = reports.find((r) => r.id === openId) ?? null
  useEffect(() => { if (openId && !open) setParams({}, { replace: true }) }, [openId, open, setParams])

  const tabs = [['all', 'All'], ...Object.entries(STATUS).map(([k, s]) => [k, s.label])]

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div className="flex flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-[#111C33] p-1">
          {tabs.map(([k, label]) => (
            <button key={k} onClick={() => setStatus(k)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${status === k ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}>
              {k !== 'all' && <span className="h-2 w-2 rounded-full" style={{ background: STATUS[k].dot }} />}
              {label}
              <span className="rounded-md bg-white/5 px-1.5 text-xs tabular-nums text-slate-400">{counts[k]}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 xl:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search location, reporter…" className="admin-input pl-9" aria-label="Search reports" />
          </div>
          <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="admin-input w-auto" aria-label="Filter by severity">
            <option value="all">All severities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      <div className="admin-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-white/[0.06] text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Photo</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Submitted by</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {rows.map((r) => (
                <tr key={r.id} onClick={() => setParams({ open: r.id })} className={`cursor-pointer transition hover:bg-white/[0.03] ${openId === r.id ? 'bg-teal-400/[0.06]' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="h-12 w-16 overflow-hidden rounded-lg bg-slate-800"><ReportPhoto report={r} className="h-full w-full" /></div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-100">{r.location}</p>
                    <div className="mt-1"><SeverityBadge severity={r.severity} dark /></div>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{userName(r.userId)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-400">{formatDate(r.createdAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} dark /></td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1.5">
                      <button onClick={() => setReportStatus(r.id, 'approved')} disabled={r.status === 'approved'} className="admin-btn bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25" title="Approve"><Check className="h-3.5 w-3.5" /> Approve</button>
                      <button onClick={() => setReportStatus(r.id, 'rejected')} disabled={r.status === 'rejected'} className="admin-btn bg-red-500/15 text-red-300 hover:bg-red-500/25" title="Reject"><Ban className="h-3.5 w-3.5" /> Reject</button>
                      <button onClick={() => setReportStatus(r.id, 'review')} disabled={r.status === 'review'} className="admin-btn bg-yellow-400/15 text-yellow-300 hover:bg-yellow-400/25" title="Mark as Under Review"><Eye className="h-3.5 w-3.5" /> Review</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="flex flex-col items-center px-4 py-14 text-center">
            <Inbox className="h-8 w-8 text-slate-600" />
            <p className="mt-3 font-medium text-slate-300">No reports match these filters</p>
          </div>
        )}
      </div>
      <p className="text-xs text-slate-500">Click a row to see the full report, add a note for the reporter, or delete it.</p>

      <AdminReportDrawer report={open} onClose={() => setParams({}, { replace: true })} />
    </div>
  )
}
