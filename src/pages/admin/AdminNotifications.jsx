import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCheck, BellOff } from 'lucide-react'
import { NotificationItem } from '../../components/NotificationBell'
import { useStore } from '../../context/StoreContext'

export default function AdminNotifications() {
  const { myNotifications, unreadCount, markRead, markAllRead, user } = useStore()
  const [tab, setTab] = useState('all')
  const navigate = useNavigate()
  const list = myNotifications.filter((n) => tab === 'all' || !n.readBy.includes(user.id))

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-xl border border-white/[0.08] bg-[#111C33] p-1">
          {[['all', `All (${myNotifications.length})`], ['unread', `Unread (${unreadCount})`]].map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`rounded-lg px-3 py-2 text-sm font-medium ${tab === k ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}>{label}</button>
          ))}
        </div>
        <button onClick={markAllRead} disabled={!unreadCount} className="admin-btn border border-white/10 text-slate-200 hover:bg-white/5"><CheckCheck className="h-4 w-4" /> Mark all as read</button>
      </div>
      <div className="admin-panel divide-y divide-white/[0.05] overflow-hidden">
        {list.length === 0 ? (
          <div className="flex flex-col items-center py-14 text-center"><BellOff className="h-8 w-8 text-slate-600" /><p className="mt-3 text-slate-400">No notifications here.</p></div>
        ) : list.map((n) => (
          <NotificationItem key={n.id} n={n} dark unread={!n.readBy.includes(user.id)} onOpen={(x) => { markRead(x.id); navigate(x.link) }} />
        ))}
      </div>
    </div>
  )
}
