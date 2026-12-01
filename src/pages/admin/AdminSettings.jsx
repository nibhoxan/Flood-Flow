import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { RotateCcw, Info } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { DEMO_ACCOUNTS } from '../../data/seed'

function Switch({ checked, onChange, label, hint }) {
  return (
    <div className="flex items-start justify-between gap-6 py-4">
      <div><p className="font-medium text-slate-100">{label}</p><p className="mt-0.5 text-sm text-slate-400">{hint}</p></div>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-teal-400' : 'bg-white/15'}`}>
        <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  )
}

export default function AdminSettings() {
  const { settings, updateSettings, resetDemo } = useStore()
  const [confirm, setConfirm] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="admin-panel px-5">
        <div className="border-b border-white/[0.06] py-4"><h2 className="font-semibold text-white">Review workflow</h2></div>
        <div className="divide-y divide-white/[0.05]">
          <Switch checked={!!settings.autoReview} onChange={(v) => updateSettings({ autoReview: v })} label="Mark as Under Review when opened"
            hint="Opening a pending report moves it to Under Review and notifies the reporter." />
          <Switch checked={settings.toasts !== false} onChange={(v) => updateSettings({ toasts: v })} label="Pop-up notifications"
            hint="Show a short pop-up when a new notification arrives. The bell badge always updates." />
        </div>
      </section>

      <section className="admin-panel p-5">
        <h2 className="font-semibold text-white">Demo data</h2>
        <p className="mt-1 text-sm text-slate-400">
          This version stores accounts, reports and notifications in this browser only. Resetting restores the sample data and signs everyone out.
        </p>
        <div className="mt-4 rounded-xl bg-white/[0.03] p-4 text-sm">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500"><Info className="h-3.5 w-3.5" /> Demo logins</p>
          <ul className="mt-2 space-y-1 text-slate-300">
            {DEMO_ACCOUNTS.map((a) => <li key={a.email}><span className="text-slate-500">{a.role === 'admin' ? 'Admin' : 'User'}:</span> {a.email} / {a.password}</li>)}
          </ul>
        </div>
        <div className="mt-4">
          {confirm ? (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">
              Reset all demo data now?
              <button onClick={() => { resetDemo(); navigate('/login') }} className="admin-btn bg-red-500 text-white hover:bg-red-400">Yes, reset</button>
              <button onClick={() => setConfirm(false)} className="admin-btn text-slate-300 hover:bg-white/5">Cancel</button>
            </div>
          ) : (
            <button onClick={() => setConfirm(true)} className="admin-btn border border-white/10 text-slate-200 hover:bg-white/5"><RotateCcw className="h-4 w-4" /> Reset demo data</button>
          )}
        </div>
      </section>
    </div>
  )
}
