import { useEffect, useState } from 'react'
import { X, MapPin, Clock, UserRound, Mail, Check, Ban, Eye, RotateCcw, Trash2 } from 'lucide-react'
import ReportPhoto from '../../components/ReportPhoto'
import LipaMap from '../../components/LipaMap'
import { StatusBadge, SeverityBadge } from '../../components/Badges'
import { useStore } from '../../context/StoreContext'
import { formatDate } from '../../lib/format'

export default function AdminReportDrawer({ report, onClose }) {
  const { setReportStatus, deleteReport, users, settings } = useStore()
  const [note, setNote] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const author = users.find((u) => u.id === report?.userId)

  useEffect(() => {
    setNote(report?.statusNote ?? '')
    setConfirmDelete(false)
    // Optional: opening a new report moves it to Under Review (Admin › Settings).
    if (report?.status === 'pending' && settings.autoReview) setReportStatus(report.id, 'review')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report?.id])

  useEffect(() => {
    if (!report) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [report, onClose])

  if (!report) return null
  const act = (status) => setReportStatus(report.id, status, note.trim())

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Report: ${report.location}`}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-white/10 bg-[#0E1830] shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Report {report.id}</p>
            <p className="truncate font-semibold text-white">{report.location}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="overflow-hidden rounded-xl bg-slate-800">
            <ReportPhoto report={report} className="aspect-[16/9] h-full w-full" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={report.status} dark />
            <SeverityBadge severity={report.severity} dark />
          </div>
          <p className="leading-relaxed text-slate-200">{report.description}</p>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /><div><dt className="text-xs text-slate-500">Location</dt><dd className="text-slate-200">{report.location}{report.coords && <span className="block text-xs text-slate-500">{report.coords.lat.toFixed(5)}, {report.coords.lng.toFixed(5)} (±{report.coords.accuracy} m)</span>}</dd></div></div>
            <div className="flex gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /><div><dt className="text-xs text-slate-500">Submitted</dt><dd className="text-slate-200">{formatDate(report.createdAt)}</dd></div></div>
            <div className="flex gap-2"><UserRound className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /><div><dt className="text-xs text-slate-500">Submitted by</dt><dd className="text-slate-200">{author?.name ?? 'Unknown'}</dd></div></div>
            <div className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /><div><dt className="text-xs text-slate-500">Contact</dt><dd className="break-all text-slate-200">{author?.email ?? '—'}</dd></div></div>
          </dl>
          {report.pin && (
            <div className="overflow-hidden rounded-xl border border-white/10">
              <LipaMap className="block h-auto w-full" pin={report.pin} showLabels />
            </div>
          )}
          <label className="block">
            <span className="admin-label">Note to reporter <span className="text-slate-500">(optional, shown in their My Reports)</span></span>
            <textarea rows="2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Duplicate of an earlier report" className="admin-input mt-1.5 resize-none" />
          </label>
        </div>

        <div className="border-t border-white/[0.06] p-4">
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => act('review')} disabled={report.status === 'review'} className="admin-btn bg-yellow-400/15 py-3 text-yellow-300 hover:bg-yellow-400/25"><Eye className="h-4 w-4" /> Under Review</button>
            <button onClick={() => act('approved')} disabled={report.status === 'approved'} className="admin-btn bg-emerald-500 py-3 text-emerald-950 hover:bg-emerald-400"><Check className="h-4 w-4" /> Approve</button>
            <button onClick={() => act('rejected')} disabled={report.status === 'rejected'} className="admin-btn bg-red-500/15 py-3 text-red-300 hover:bg-red-500/25"><Ban className="h-4 w-4" /> Reject</button>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <button onClick={() => act('pending')} disabled={report.status === 'pending'} className="inline-flex items-center gap-1 text-slate-400 hover:text-white disabled:opacity-40"><RotateCcw className="h-3.5 w-3.5" /> Reset to Pending</button>
            {confirmDelete ? (
              <span className="flex items-center gap-2 text-slate-400">Delete permanently?
                <button onClick={() => { deleteReport(report.id); onClose() }} className="font-semibold text-red-400 hover:underline">Delete</button>
                <button onClick={() => setConfirmDelete(false)} className="font-semibold text-slate-300 hover:underline">Cancel</button>
              </span>
            ) : (
              <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-1 text-slate-500 hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /> Delete report</button>
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}
