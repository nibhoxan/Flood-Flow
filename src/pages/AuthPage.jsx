import { useState } from 'react'
import { Link, useNavigate, useSearchParams, Navigate } from 'react-router-dom'
import { AlertCircle, Loader2, ShieldCheck, UserRound, Eye, EyeOff, Info } from 'lucide-react'
import Logo from '../components/Logo'
import { useStore } from '../context/StoreContext'
import { DEMO_ACCOUNTS } from '../data/seed'

const input = 'mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-3 text-base outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15 sm:text-sm'

export default function AuthPage({ mode = 'login' }) {
  const isLogin = mode === 'login'
  const { login, register, user } = useStore()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const next = params.get('next')

  if (user && !busy) return <Navigate to={user.role === 'admin' ? '/admin' : next || '/'} replace />

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!isLogin) {
      if (form.name.trim().length < 2) return setError('Please enter your full name.')
      if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter a valid email address.')
      if (form.password.length < 6) return setError('Password must be at least 6 characters.')
      if (form.password !== form.confirm) return setError("Passwords don't match.")
    }
    setBusy(true)
    try {
      const u = isLogin ? await login(form.email, form.password) : await register(form)
      const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null
      navigate(u.role === 'admin' ? (safeNext?.startsWith('/admin') ? safeNext : '/admin') : safeNext || '/', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const fillDemo = (acc) => setForm((f) => ({ ...f, email: acc.email, password: acc.password }))

  return (
    <section className="bg-slate-50 py-12 sm:py-16">
      <div className="container-x">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-slate-200 lg:grid-cols-2">
          <div className="relative hidden overflow-hidden bg-navy-900 p-10 text-white lg:block">
            <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl" aria-hidden="true" />
            <Logo dark />
            <h2 className="mt-12 text-3xl font-bold leading-tight text-white">Stay informed.<br />Help your neighbors stay safe.</h2>
            <ul className="mt-8 space-y-4 text-sm text-slate-300">
              <li className="flex gap-3"><ShieldCheck className="h-5 w-5 shrink-0 text-teal-400" /> Reports are reviewed by CDRRMO Lipa City before they go public.</li>
              <li className="flex gap-3"><UserRound className="h-5 w-5 shrink-0 text-teal-400" /> Get notified when your report's status changes.</li>
            </ul>
          </div>

          <div className="p-6 sm:p-10">
            <h1 className="text-2xl font-bold">{isLogin ? 'Log in to Flood Flow' : 'Create your account'}</h1>
            <p className="mt-1 text-sm text-slate-500">
              {isLogin ? "Don't have an account? " : 'Already registered? '}
              <Link to={`${isLogin ? '/register' : '/login'}${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-teal-700 hover:underline">
                {isLogin ? 'Register' : 'Log in'}
              </Link>
            </p>
            {next && <p className="mt-4 rounded-xl bg-teal-50 p-3 text-sm text-teal-800">Please {isLogin ? 'log in' : 'register'} to continue.</p>}

            <form onSubmit={onSubmit} className="mt-6 grid gap-4" noValidate>
              {!isLogin && (
                <label className="text-sm font-medium text-navy-900">Full name
                  <input id="name" autoComplete="name" value={form.name} onChange={set('name')} className={input} />
                </label>
              )}
              <label className="text-sm font-medium text-navy-900">Email
                <input id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} className={input} />
              </label>
              <label className="text-sm font-medium text-navy-900">Password
                <span className="relative block">
                  <input id="password" type={show ? 'text' : 'password'} autoComplete={isLogin ? 'current-password' : 'new-password'} value={form.password} onChange={set('password')} className={`${input} pr-11`} />
                  <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 mt-[3px] -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-700" aria-label={show ? 'Hide password' : 'Show password'}>
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </span>
              </label>
              {!isLogin && (
                <label className="text-sm font-medium text-navy-900">Confirm password
                  <input id="confirm" type={show ? 'text' : 'password'} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} className={input} />
                </label>
              )}
              {error && <p className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}</p>}
              <button type="submit" disabled={busy} className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:bg-navy-800 disabled:opacity-70">
                {busy && <Loader2 className="h-4 w-4 animate-spin" />} {isLogin ? 'Log in' : 'Create account'}
              </button>
            </form>

            {isLogin && (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500"><Info className="h-3.5 w-3.5" /> Demo accounts</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {DEMO_ACCOUNTS.map((a) => (
                    <button key={a.email} type="button" onClick={() => fillDemo(a)} className="rounded-xl border border-slate-200 p-3 text-left transition hover:border-teal-400 hover:bg-teal-50/40">
                      <span className="block text-sm font-semibold text-navy-900">{a.role === 'admin' ? 'Admin (CDRRMO)' : 'Resident user'}</span>
                      <span className="block truncate text-xs text-slate-500">{a.email}</span>
                      <span className="block text-xs text-slate-500">Password: {a.password}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
