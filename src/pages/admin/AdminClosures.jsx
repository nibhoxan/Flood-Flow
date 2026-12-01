import { useState } from 'react'
import { Construction, AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react'
import MapPicker from '../../components/MapPicker'
import { useStore } from '../../context/StoreContext'
import { CLOSURE_STATUSES, ROAD_NAMES } from '../../data/floodData'
import { formatDate } from '../../lib/format'

const empty = { road: '', place: '', status: 'Closed', note: '' }
const tone = { Closed: 'bg-red-500/15 text-red-300', 'One lane': 'bg-amber-400/15 text-amber-300', 'Passable with caution': 'bg-blue-400/15 text-blue-300' }

export default function AdminClosures() {
  const { closures, alerts, addClosure, updateClosure, removeClosure } = useStore()
  const [form, setForm] = useState(empty)
  const [pin, setPin] = useState(null)
  const [msg, setMsg] = useState(null)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const [busy, setBusy] = useState(false)
  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.road.trim() || !form.place.trim()) return setMsg({ ok: false, text: 'Enter the road and the area.' })
    if (!pin) return setMsg({ ok: false, text: 'Click the map to mark where the closure is.' })
    setBusy(true)
    try {
      await addClosure({ ...form, road: form.road.trim(), place: form.place.trim(), note: form.note.trim(), x: pin.x, y: pin.y })
      setForm(empty); setPin(null)
      setMsg({ ok: true, text: 'Road closure added to the public map.' })
    } catch (err) { setMsg({ ok: false, text: err.message }) } finally { setBusy(false) }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <form onSubmit={onSubmit} className="admin-panel space-y-4 p-5 xl:col-span-2" noValidate>
        <div>
          <h1 className="admin-h1 text-xl">Add a road closure</h1>
          <p className="mt-1 text-sm text-slate-400">Appears on the public Live Map right away.</p>
        </div>
        <label className="block"><span className="admin-label">Road</span><input value={form.road} onChange={set('road')} list="road-names" placeholder="e.g. J.P. Laurel Hwy" className="admin-input mt-1.5" /></label>
        <datalist id="road-names">{ROAD_NAMES.map((r) => <option key={r} value={r} />)}</datalist>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="admin-label">Area</span><input value={form.place} onChange={set('place')} placeholder="e.g. Poblacion" className="admin-input mt-1.5" /></label>
          <label className="block"><span className="admin-label">Status</span>
            <select value={form.status} onChange={set('status')} className="admin-input mt-1.5">{CLOSURE_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
        </div>
        <label className="block"><span className="admin-label">Note</span><input value={form.note} onChange={set('note')} placeholder="e.g. Knee-deep flooding, use B. Morada Ave" className="admin-input mt-1.5" /></label>
        <div>
          <span className="admin-label">Location on map</span>
          <div className="mt-1.5"><MapPicker dark value={pin} onChange={setPin} closures={closures} /></div>
        </div>
        {msg && <p className={`flex items-start gap-2 rounded-xl p-3 text-sm ${msg.ok ? 'bg-emerald-400/10 text-emerald-300' : 'bg-red-500/10 text-red-300'}`}>{msg.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}{msg.text}</p>}
        <button type="submit" disabled={busy} className="admin-btn w-full bg-teal-400 py-3 text-sm text-navy-950 hover:bg-teal-300"><Construction className="h-4 w-4" /> Add closure</button>
      </form>

      <section className="admin-panel overflow-hidden xl:col-span-3">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <h2 className="font-semibold text-white">Current closures</h2>
          <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">{closures.length} listed</span>
        </div>
        {closures.length === 0 && <p className="px-5 py-12 text-center text-sm text-slate-500">All roads open.</p>}
        <ul className="divide-y divide-white/[0.05]">
          {closures.map((c) => (
            <li key={c.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-100">{c.road} <span className="font-normal text-slate-400">· {c.place}</span></p>
                {c.note && <p className="mt-0.5 text-sm text-slate-400">{c.note}</p>}
                <p className="mt-1 text-xs text-slate-500">Added {formatDate(c.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <select value={c.status} onChange={(e) => updateClosure(c.id, { status: e.target.value })} className={`rounded-lg border-0 px-2.5 py-1.5 text-xs font-semibold outline-none ${tone[c.status] ?? ''}`} aria-label={`Status of ${c.road}`}>
                  {CLOSURE_STATUSES.map((s) => <option key={s} className="bg-[#111C33] text-slate-100">{s}</option>)}
                </select>
                <button onClick={() => removeClosure(c.id)} className="admin-btn border border-white/10 text-slate-300 hover:bg-white/5" title="Mark road as reopened"><RotateCcw className="h-3.5 w-3.5" /> Reopen</button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
