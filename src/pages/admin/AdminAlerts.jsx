import { useState } from 'react'
import { Megaphone, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react'
import MapPicker from '../../components/MapPicker'
import { useStore } from '../../context/StoreContext'
import { ALERT_LEVELS, ZONES } from '../../data/floodData'
import { formatDate } from '../../lib/format'

const empty = { level: 'high', title: ALERT_LEVELS.high.label, place: '', detail: '' }

export default function AdminAlerts() {
  const { alerts, closures, postAlert, removeAlert } = useStore()
  const [form, setForm] = useState(empty)
  const [pin, setPin] = useState(null)
  const [msg, setMsg] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const setLevel = (level) => setForm((f) => ({
    ...f, level, title: Object.values(ALERT_LEVELS).some((l) => l.label === f.title) || !f.title ? ALERT_LEVELS[level].label : f.title,
  }))

  const [busy, setBusy] = useState(false)
  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.place.trim() || !form.detail.trim()) return setMsg({ ok: false, text: 'Fill in the title, area and details.' })
    // Without a pin, place the marker at the named zone (or the city center).
    const zone = ZONES.find((z) => form.place.toLowerCase().includes(z.name.replace(' area', '').toLowerCase()))
    const pos = pin ?? (zone ? { x: zone.lx + 22, y: zone.ly - 16 } : { x: 300, y: 240 })
    setBusy(true)
    try {
      await postAlert({ ...form, title: form.title.trim(), place: form.place.trim(), detail: form.detail.trim(), ...pos })
      setForm(empty); setPin(null)
      setMsg({ ok: true, text: 'Alert posted. It is now on the public map and users have been notified.' })
    } catch (err) { setMsg({ ok: false, text: err.message }) } finally { setBusy(false) }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <form onSubmit={onSubmit} className="admin-panel space-y-4 p-5 xl:col-span-2" noValidate>
        <div>
          <h1 className="admin-h1 text-xl">Post an official alert</h1>
          <p className="mt-1 text-sm text-slate-400">Shows on the public Live Map and notifies all residents.</p>
        </div>
        <fieldset>
          <legend className="admin-label">Alert level</legend>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {Object.entries(ALERT_LEVELS).map(([k, l]) => (
              <button type="button" key={k} onClick={() => setLevel(k)}
                className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${form.level === k ? 'border-teal-400 bg-teal-400/10 text-white' : 'border-white/10 text-slate-400 hover:text-white'}`}>
                <span className="mx-auto mb-1 block h-2 w-6 rounded-full" style={{ background: l.color }} />{l.label}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block"><span className="admin-label">Title</span><input value={form.title} onChange={set('title')} className="admin-input mt-1.5" /></label>
        <label className="block"><span className="admin-label">Area</span><input value={form.place} onChange={set('place')} placeholder="e.g. Poblacion" list="zone-names" className="admin-input mt-1.5" /></label>
        <datalist id="zone-names">{ZONES.map((z) => <option key={z.id} value={z.name} />)}</datalist>
        <label className="block"><span className="admin-label">Details</span><textarea rows="3" value={form.detail} onChange={set('detail')} placeholder="What residents should know and do" className="admin-input mt-1.5 resize-none" /></label>
        <div>
          <span className="admin-label">Map position <span className="text-slate-500">(optional)</span></span>
          <div className="mt-1.5"><MapPicker dark value={pin} onChange={setPin} alerts={alerts} /></div>
        </div>
        {msg && <p className={`flex items-start gap-2 rounded-xl p-3 text-sm ${msg.ok ? 'bg-emerald-400/10 text-emerald-300' : 'bg-red-500/10 text-red-300'}`}>{msg.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}{msg.text}</p>}
        <button type="submit" disabled={busy} className="admin-btn w-full bg-teal-400 py-3 text-sm text-navy-950 hover:bg-teal-300"><Megaphone className="h-4 w-4" /> Post alert</button>
      </form>

      <section className="admin-panel overflow-hidden xl:col-span-3">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <h2 className="font-semibold text-white">Active alerts</h2>
          <span className="rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-semibold text-red-300">{alerts.length} active</span>
        </div>
        {alerts.length === 0 && <p className="px-5 py-12 text-center text-sm text-slate-500">No active alerts.</p>}
        <ul className="divide-y divide-white/[0.05]">
          {alerts.map((a) => (
            <li key={a.id} className="flex items-start gap-4 px-5 py-4">
              <span className="mt-1 h-10 w-1.5 shrink-0 rounded-full" style={{ background: ALERT_LEVELS[a.level]?.color }} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-100">{a.title} <span className="font-normal text-slate-400">· {a.place}</span></p>
                <p className="mt-0.5 text-sm text-slate-400">{a.detail}</p>
                <p className="mt-1 text-xs text-slate-500">Posted {formatDate(a.createdAt)}</p>
              </div>
              {confirm === a.id ? (
                <span className="flex shrink-0 gap-2 text-xs">
                  <button onClick={() => { removeAlert(a.id); setConfirm(null) }} className="font-semibold text-red-300 hover:underline">Lift alert</button>
                  <button onClick={() => setConfirm(null)} className="text-slate-400 hover:underline">Cancel</button>
                </span>
              ) : (
                <button onClick={() => setConfirm(a.id)} className="admin-btn shrink-0 border border-white/10 text-slate-300 hover:bg-white/5"><Trash2 className="h-3.5 w-3.5" /> Lift</button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
