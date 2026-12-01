import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Bell, CheckCheck, FileWarning, BadgeCheck, XCircle, Eye, Users, Megaphone } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { timeAgo } from '../lib/format'

const KIND_ICON = {
  'new-report': { icon: FileWarning, light: 'bg-teal-50 text-teal-700', dark: 'bg-teal-400/15 text-teal-300' },
  review: { icon: Eye, light: 'bg-yellow-50 text-yellow-700', dark: 'bg-yellow-400/15 text-yellow-300' },
  approved: { icon: BadgeCheck, light: 'bg-emerald-50 text-emerald-700', dark: 'bg-emerald-400/15 text-emerald-300' },
  rejected: { icon: XCircle, light: 'bg-red-50 text-red-600', dark: 'bg-red-400/15 text-red-300' },
  community: { icon: Users, light: 'bg-blue-50 text-blue-700', dark: 'bg-blue-400/15 text-blue-300' },
  alert: { icon: Megaphone, light: 'bg-red-50 text-red-600', dark: 'bg-red-400/15 text-red-300' },
}
export const kindStyle = (kind) => KIND_ICON[kind] ?? KIND_ICON['new-report']

export function NotificationItem({ n, unread, dark, onOpen }) {
  const k = kindStyle(n.kind)
  const Icon = k.icon
  return (
    <button
      onClick={() => onOpen(n)}
      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition ${dark ? 'hover:bg-white/5' : 'hover:bg-slate-50'} ${unread ? (dark ? 'bg-teal-400/[0.06]' : 'bg-teal-50/50') : ''}`}
    >
      <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${dark ? k.dark : k.light}`}><Icon className="h-4 w-4" /></span>
      <span className="min-w-0 flex-1">
        <span className={`block text-sm ${unread ? 'font-semibold' : ''} ${dark ? 'text-slate-100' : 'text-navy-900'}`}>{n.text}</span>
        <span className={`mt-0.5 block text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{timeAgo(n.createdAt)}</span>
      </span>
      {unread && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-red-500" aria-label="Unread" />}
    </button>
  )
}

export default function NotificationBell({ dark = false, allLink }) {
  const { user, myNotifications, unreadCount, markRead, markAllRead } = useStore()
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!box.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  if (!user) return null

  const openItem = (n) => {
    markRead(n.id)
    setOpen(false)
    navigate(n.link)
  }

  return (
    <div className="relative" ref={box}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={`relative grid h-10 w-10 place-items-center rounded-xl border transition ${dark ? 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10' : 'border-slate-200 bg-white text-navy-900 hover:border-teal-300'}`}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className={`absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white ring-2 ${dark ? 'ring-[#0B1426]' : 'ring-white'}`}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className={`fixed inset-x-3 top-[4.5rem] z-50 overflow-hidden rounded-2xl border shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-96 ${dark ? 'border-white/10 bg-[#111C33] shadow-black/50' : 'border-slate-200 bg-white shadow-navy-900/15'}`}>
          <div className={`flex items-center justify-between border-b px-4 py-3 ${dark ? 'border-white/10' : 'border-slate-100'}`}>
            <p className={`text-sm font-semibold ${dark ? 'text-white' : 'text-navy-900'}`}>Notifications</p>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className={`inline-flex items-center gap-1 text-xs font-semibold ${dark ? 'text-teal-300' : 'text-teal-700'} hover:underline`}>
                <CheckCheck className="h-3.5 w-3.5" /> Mark all as read
              </button>
            )}
          </div>
          <div className={`max-h-[60vh] divide-y overflow-y-auto ${dark ? 'divide-white/5' : 'divide-slate-100'}`}>
            {myNotifications.length === 0 ? (
              <p className={`px-4 py-10 text-center text-sm ${dark ? 'text-slate-400' : 'text-slate-500'}`}>You're all caught up.</p>
            ) : (
              myNotifications.slice(0, 8).map((n) => (
                <NotificationItem key={n.id} n={n} dark={dark} unread={!n.readBy.includes(user.id)} onOpen={openItem} />
              ))
            )}
          </div>
          {allLink && (
            <Link to={allLink} onClick={() => setOpen(false)} className={`block border-t px-4 py-2.5 text-center text-xs font-semibold ${dark ? 'border-white/10 text-teal-300 hover:bg-white/5' : 'border-slate-100 text-teal-700 hover:bg-slate-50'}`}>
              View all notifications
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
