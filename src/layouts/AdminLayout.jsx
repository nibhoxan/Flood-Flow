import { useEffect, useState } from 'react'
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, FileText, Megaphone, Construction, Users, Settings, Bell, Menu, X, ExternalLink, LogOut } from 'lucide-react'
import { LogoMark } from '../components/Logo'
import NotificationBell from '../components/NotificationBell'
import Toasts from '../components/Toasts'
import { useStore } from '../context/StoreContext'

const TITLES = {
  '/admin': 'Dashboard Overview',
  '/admin/reports': 'All Reports',
  '/admin/alerts': 'Official Alerts',
  '/admin/closures': 'Road Closures',
  '/admin/users': 'Users',
  '/admin/settings': 'Settings',
  '/admin/notifications': 'Notification Center',
}

function Sidebar({ onNavigate }) {
  const { reports, unreadCount, user, logout } = useStore()
  const navigate = useNavigate()
  const open = reports.filter((r) => r.status === 'pending' || r.status === 'review').length
  const items = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/reports', label: 'All Reports', icon: FileText, badge: open },
    { to: '/admin/alerts', label: 'Alerts', icon: Megaphone },
    { to: '/admin/closures', label: 'Road Closures', icon: Construction },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ]
  const linkCls = ({ isActive }) =>
    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-teal-400/10 text-white ring-1 ring-teal-400/20' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'}`

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <LogoMark className="h-9 w-9" />
        <div className="leading-tight">
          <p className="font-display text-base font-bold text-white">Flood<span className="text-teal-400">Flow</span></p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">CDRRMO Admin</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {items.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink key={to} to={to} end={end} className={linkCls} onClick={onNavigate}>
            {({ isActive }) => (
              <>
                <Icon className={`h-[18px] w-[18px] ${isActive ? 'text-teal-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span className="flex-1">{label}</span>
                {badge > 0 && <span className="rounded-full bg-yellow-400/15 px-2 py-0.5 text-[11px] font-bold text-yellow-300">{badge}</span>}
              </>
            )}
          </NavLink>
        ))}
        <p className="px-3 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">Inbox</p>
        <NavLink to="/admin/notifications" className={linkCls} onClick={onNavigate}>
          {({ isActive }) => (
            <>
              <Bell className={`h-[18px] w-[18px] ${isActive ? 'text-teal-400' : 'text-slate-500'}`} />
              <span className="flex-1">Notification Center</span>
              {unreadCount > 0 && <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">{unreadCount}</span>}
            </>
          )}
        </NavLink>
      </nav>
      <div className="space-y-2 border-t border-white/[0.06] p-3">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-slate-100">
          <ExternalLink className="h-[18px] w-[18px] text-slate-500" /> View public site
        </Link>
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-teal-400/15 text-sm font-bold text-teal-300">{user.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-100">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <button onClick={() => { logout(); navigate('/login') }} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Logout" title="Logout">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const [drawer, setDrawer] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setDrawer(false); window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="min-h-screen bg-[#0B1426] text-slate-300">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/[0.06] bg-[#08101F] lg:block">
        <Sidebar />
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-white/[0.06] bg-[#08101F]">
            <button onClick={() => setDrawer(false)} className="absolute right-3 top-5 rounded-lg p-1.5 text-slate-400 hover:bg-white/5" aria-label="Close menu"><X className="h-5 w-5" /></button>
            <Sidebar onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/[0.06] bg-[#0B1426]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <button onClick={() => setDrawer(true)} className="rounded-lg border border-white/10 p-2 text-slate-300 lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-semibold text-white sm:text-lg">{TITLES[pathname] ?? 'Admin'}</p>
          </div>
          <span className="hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300 sm:inline-flex">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative h-2 w-2 rounded-full bg-emerald-400" /></span>
            Live
          </span>
          <NotificationBell dark allLink="/admin/notifications" />
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
      <Toasts dark />
    </div>
  )
}
