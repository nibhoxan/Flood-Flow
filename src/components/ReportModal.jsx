import { useEffect } from 'react'
import { X, MapPin, Clock, UserRound } from 'lucide-react'
import ReportPhoto from './ReportPhoto'
import { StatusBadge, SeverityBadge, VerifiedBadge } from './Badges'
import { formatDate } from '../lib/format'

// Light, public-side report viewer. `showStatus` for the owner's own reports.
export default function ReportModal({ report, onClose, showStatus = false, author }) {
  useEffect(() => {
    if (!report) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [report, onClose])

  if (!report) return null
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-navy-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose} role="dialog" aria-modal="true" aria-label={report.location}>
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="relative aspect-[16/9] bg-slate-200">
          <ReportPhoto report={report} className="h-full w-full" />
          <div className="absolute left-4 top-4">
            {showStatus ? <StatusBadge status={report.status} /> : report.status === 'approved' && <VerifiedBadge />}
          </div>
          <button onClick={onClose} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-navy-900 shadow hover:bg-white" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 className="flex items-start gap-2 text-xl font-semibold"><MapPin className="mt-1 h-5 w-5 shrink-0 text-teal-600" /> {report.location}</h2>
            <SeverityBadge severity={report.severity} />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {formatDate(report.createdAt)}</span>
            {author && <span className="flex items-center gap-1.5"><UserRound className="h-4 w-4" /> {author}</span>}
            {report.coords && <span>{report.coords.lat.toFixed(5)}, {report.coords.lng.toFixed(5)}</span>}
          </div>
          <p className="mt-4 leading-relaxed text-slate-700">{report.description}</p>
          {showStatus && report.statusNote && (
            <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600"><span className="font-semibold text-navy-900">Note from CDRRMO:</span> {report.statusNote}</p>
          )}
        </div>
      </div>
    </div>
  )
}
