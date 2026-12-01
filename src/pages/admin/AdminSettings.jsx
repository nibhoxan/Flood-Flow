import { Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'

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
  const { settings, updateSettings } = useStore()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="admin-panel px-5">
        <div className="border-b border-white/[0.06] py-4">
          <h2 className="font-semibold text-white">Review workflow</h2>
          <p className="text-xs text-slate-500">Saved in this browser for you</p>
        </div>
        <div className="divide-y divide-white/[0.05]">
          <Switch checked={!!settings.autoReview} onChange={(v) => updateSettings({ autoReview: v })} label="Mark as Under Review when opened"
            hint="Opening a pending report moves it to Under Review and notifies the reporter." />
          <Switch checked={settings.toasts !== false} onChange={(v) => updateSettings({ toasts: v })} label="Pop-up notifications"
            hint="Show a short pop-up when a new notification arrives. The bell badge always updates." />
        </div>
      </section>

      <section className="admin-panel p-5">
        <h2 className="flex items-center gap-2 font-semibold text-white"><Info className="h-4 w-4 text-teal-300" /> Adding more admins</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Ask the person to register on the website first. Then open <Link to="/admin/users" className="font-semibold text-teal-300 hover:underline">Users</Link> and
          click <span className="text-slate-200">Make admin</span> next to their name. They'll see the Admin Dashboard the next time they log in.
        </p>
      </section>
    </div>
  )
}
