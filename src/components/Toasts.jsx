import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { kindStyle } from './NotificationBell'

// Pops up a short toast when a new notification arrives for the signed-in person,
// including ones created in another browser tab.
export default function Toasts({ dark = false }) {
  const { user, myNotifications, settings, markRead, error, clearError } = useStore()
  const [toasts, setToasts] = useState([])
  const seen = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const ids = new Set(myNotifications.map((n) => n.id))
    if (seen.current === null || seen.current.user !== user?.id) {
      seen.current = { user: user?.id, ids, since: Date.now() - 5000 }
      return
    }
    // Only toast things that arrived after this page opened (not the backlog loaded at sign-in).
    const fresh = myNotifications.filter((n) => !seen.current.ids.has(n.id) && !n.readBy.includes(user?.id) && n.createdAt > seen.current.since)
    seen.current.ids = ids
    if (!fresh.length || settings?.toasts === false) return
    setToasts((t) => [...fresh.map((n) => ({ ...n, key: n.id })), ...t].slice(0, 3))
    fresh.forEach((n) => setTimeout(() => setToasts((t) => t.filter((x) => x.id !== n.id)), 6000))
  }, [myNotifications, user, settings])

  // Drop toasts for notifications that were read elsewhere (bell, notification center).
  const visible = toasts.filter((t) => !myNotifications.find((n) => n.id === t.id)?.readBy.includes(user?.id))
  if (!visible.length && !error) return null
  return (
    <div className="pointer-events-none fixed right-4 top-20 z-[60] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
      {error && (
        <div role="alert" className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-3 text-sm text-red-800 shadow-2xl">
          <span className="min-w-0 flex-1">{error}</span>
          <button onClick={clearError} className="rounded-lg p-1 text-red-400 hover:text-red-700" aria-label="Dismiss"><X className="h-4 w-4" /></button>
        </div>
      )}
      {visible.map((n) => {
        const k = kindStyle(n.kind)
        const Icon = k.icon
        return (
          <div key={n.key} className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3 shadow-2xl ${dark ? 'border-white/10 bg-[#111C33] text-slate-100 shadow-black/50' : 'border-slate-200 bg-white text-navy-900 shadow-navy-900/15'}`}>
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${dark ? k.dark : k.light}`}><Icon className="h-4 w-4" /></span>
            <button className="min-w-0 flex-1 text-left" onClick={() => { markRead(n.id); setToasts((t) => t.filter((x) => x.id !== n.id)); navigate(n.link) }}>
              <span className="block text-xs font-semibold uppercase tracking-wide text-teal-500">New notification</span>
              <span className="block text-sm font-medium">{n.text}</span>
            </button>
            <button onClick={() => setToasts((t) => t.filter((x) => x.id !== n.id))} className="rounded-lg p-1 text-slate-400 hover:text-slate-600" aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
