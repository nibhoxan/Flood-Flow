import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, Send, LogOut, LayoutDashboard, UserRound } from 'lucide-react'
import Logo from './Logo'
import NotificationBell from './NotificationBell'
import { useStore } from '../context/StoreContext'

export default function Navbar() {
  const { user, isAdmin, logout } = useStore()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => setOpen(false), [location.pathname])

  const links = [
    { to: '/', label: 'Home', end: true },
    { to: '/map', label: 'Live Map' },
    { to: '/reports', label: 'Community Reports' },
    { to: '/submit', label: 'Submit Report' },
    ...(user && !isAdmin ? [{ to: '/my-reports', label: 'My Reports' }] : []),
  ]

  const doLogout = () => { logout(); navigate('/') }

  const linkCls = ({ isActive }) =>
    `relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'text-navy-900' : 'text-slate-500 hover:text-navy-900'}`

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl' : 'bg-white/70 backdrop-blur-md'}`}>
      <div className="h-1 w-full bg-gradient-to-r from-navy-900 via-teal-500 to-navy-900" />
      <nav className="container-x flex h-16 items-center justify-between gap-3" aria-label="Main">
        <Logo />

        <ul className="hidden items-center gap-0.5 lg:flex">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end} className={linkCls}>
                {({ isActive }) => (
                  <>
                    {l.label}
                    <span className={`absolute inset-x-3 -bottom-0.5 mx-auto h-0.5 rounded-full bg-teal-500 transition-all duration-300 ${isActive ? 'w-5' : 'w-0'}`} />
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {user && <NotificationBell />}
          {!user && (
            <>
              <Link to="/login" className="hidden rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-100 sm:inline-flex">Log in</Link>
              <Link to="/register" className="hidden items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-navy-800 sm:inline-flex">
                Register
              </Link>
            </>
          )}
          {user && isAdmin && (
            <Link to="/admin" className="hidden items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-navy-800 sm:inline-flex">
              <LayoutDashboard className="h-4 w-4 text-teal-400" /> Admin Dashboard
            </Link>
          )}
          {user && !isAdmin && (
            <Link to="/submit" className="hidden items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-navy-800 xl:inline-flex">
              <Send className="h-4 w-4 text-teal-400" /> Submit Flood Report
            </Link>
          )}
          {user && (
            <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-teal-50 text-sm font-bold text-teal-700" title={user.email}>
                {user.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
              </span>
              <button onClick={doLogout} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-navy-900">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-900 lg:hidden"
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <div className={`overflow-hidden border-t border-slate-200 bg-white transition-[max-height] duration-300 lg:hidden ${open ? 'max-h-[32rem]' : 'max-h-0 border-t-0'}`}>
        <ul className="container-x grid gap-1 py-3">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end} className={({ isActive }) => `block rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-teal-50 text-navy-900' : 'text-slate-600 hover:bg-slate-50'}`}>
                {l.label}
              </NavLink>
            </li>
          ))}
          <li className="mt-2 border-t border-slate-100 pt-3">
            {user ? (
              <div className="flex items-center justify-between gap-2 px-3">
                <span className="flex items-center gap-2 text-sm text-slate-600"><UserRound className="h-4 w-4" /> {user.name}</span>
                <div className="flex gap-2">
                  {isAdmin && <Link to="/admin" className="rounded-lg bg-navy-900 px-3 py-2 text-sm font-semibold text-white">Admin Dashboard</Link>}
                  <button onClick={doLogout} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-navy-900">Logout</button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" className="rounded-lg border border-slate-200 px-3 py-2.5 text-center text-sm font-semibold text-navy-900">Log in</Link>
                <Link to="/register" className="rounded-lg bg-navy-900 px-3 py-2.5 text-center text-sm font-semibold text-white">Register</Link>
              </div>
            )}
          </li>
        </ul>
      </div>
    </header>
  )
}
