import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, MapPin, Send, CheckCircle2, ShieldCheck, Phone, Loader2, AlertCircle, LocateFixed, Map as MapIcon, X, ImagePlus } from 'lucide-react'
import MapPicker from '../components/MapPicker'
import ReportPhoto from '../components/ReportPhoto'
import { StatusBadge, SeverityBadge } from '../components/Badges'
import { getCurrentPosition, reverseGeocode, formatCoords } from '../lib/geolocation'
import { compressImage } from '../lib/image'
import { useStore } from '../context/StoreContext'
import { SEVERITY } from '../data/floodData'

const input = 'w-full rounded-xl border border-slate-300 px-3 py-3 text-base outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15 sm:text-sm'

export default function SubmitReportPage() {
  const { submitReport, user, reports } = useStore()
  const [location, setLocation] = useState('')
  const [coords, setCoords] = useState(null)
  const [pin, setPin] = useState(null)
  const [showMap, setShowMap] = useState(false)
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState('medium')
  const [photo, setPhoto] = useState(null)
  const [photoState, setPhotoState] = useState({ busy: false, error: '' })
  const [geo, setGeo] = useState({ state: 'idle', message: '' })
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(null)
  const [sending, setSending] = useState(false)
  const abortRef = useRef(null)
  const live = submitted ? reports.find((r) => r.id === submitted.id) ?? submitted : null

  useEffect(() => () => abortRef.current?.abort(), [])

  const useMyLocation = async () => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setGeo({ state: 'locating', message: 'Finding your location…' })
    try {
      const c = await getCurrentPosition()
      setCoords({ lat: c.latitude, lng: c.longitude, accuracy: Math.round(c.accuracy) })
      setLocation(formatCoords(c))
      setGeo({ state: 'locating', message: 'Got your coordinates. Looking up the street name…' })
      const name = await reverseGeocode(c, controller.signal)
      if (controller.signal.aborted) return
      if (name) setLocation(name)
      setGeo({ state: 'done', message: `${name ? 'Location found' : 'Coordinates found (street name unavailable)'} · accurate to about ${Math.round(c.accuracy)} m. You can edit it if needed.` })
    } catch (err) {
      if (controller.signal.aborted) return
      setGeo({ state: 'error', message: err.message })
    }
  }

  const onPhoto = async (file) => {
    if (!file) return
    setPhotoState({ busy: true, error: '' })
    try {
      setPhoto(await compressImage(file))
      setPhotoState({ busy: false, error: '' })
    } catch (err) {
      setPhotoState({ busy: false, error: err.message })
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (sending) return
    setError('')
    if (!location.trim() && !pin) return setError('Add a location: type it, use your location, or drop a pin on the map.')
    if (description.trim().length < 10) return setError('Please describe what you see in at least a few words.')
    setSending(true)
    try {
      const report = await submitReport({
        location: location.trim() || 'Pinned location on map',
        coords, pin, description: description.trim(), severity, photo,
      })
      setSubmitted(report)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  const reset = () => {
    setSubmitted(null); setLocation(''); setCoords(null); setPin(null); setDescription(''); setSeverity('medium'); setPhoto(null); setGeo({ state: 'idle', message: '' })
  }

  return (
    <section className="relative overflow-hidden bg-navy-900 py-12 text-white sm:py-16">
      <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl" aria-hidden="true" />
      <div className="container-x relative grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <span className="eyebrow-dark">Submit Report</span>
          <h1 className="section-title text-white">Report flooding in your area</h1>
          <p className="mt-4 leading-relaxed text-slate-300">
            Your report goes to CDRRMO Lipa City for review. Once approved, it appears on the public Community Reports page and the live map.
          </p>
          <ul className="mt-8 space-y-4 text-sm text-slate-300">
            <li className="flex gap-3"><ShieldCheck className="h-5 w-5 shrink-0 text-teal-400" /> Your name and contact details are never shown publicly.</li>
            <li className="flex gap-3"><Camera className="h-5 w-5 shrink-0 text-teal-400" /> Take photos only when it is safe. Do not enter floodwater.</li>
            <li className="flex gap-3"><Phone className="h-5 w-5 shrink-0 text-teal-400" /> For life-threatening emergencies, call 911 immediately.</li>
          </ul>
          <p className="mt-8 text-sm text-slate-400">Signed in as <span className="font-semibold text-white">{user?.name}</span></p>
        </div>

        <div className="lg:col-span-3">
          <div className="rounded-3xl bg-white p-5 text-slate-700 shadow-2xl shadow-black/30 sm:p-8">
            {submitted ? (
              <div className="py-4 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-teal-50 text-teal-600"><CheckCircle2 className="h-9 w-9" /></span>
                <h2 className="mt-5 text-xl font-semibold">Report submitted</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">Thank you. CDRRMO has been notified, and you'll get a notification when the status changes.</p>
                <div className="mx-auto mt-6 max-w-md overflow-hidden rounded-2xl border border-slate-200 text-left">
                  <div className="aspect-[16/8] bg-slate-100"><ReportPhoto report={submitted} className="h-full w-full" /></div>
                  <div className="flex items-start justify-between gap-3 p-4">
                    <div>
                      <p className="font-semibold text-navy-900">{submitted.location}</p>
                      <div className="mt-1.5"><SeverityBadge severity={submitted.severity} /></div>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Status</p>
                      <StatusBadge status={live.status} className="mt-1" />
                      {live.status === 'pending' && <p className="mt-1 text-xs text-slate-500">Pending Approval</p>}
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
                  <Link to={`/my-reports?open=${submitted.id}`} className="rounded-xl bg-navy-900 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-800">View in My Reports</Link>
                  <button onClick={reset} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-navy-900 hover:border-teal-400">Submit another report</button>
                </div>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="grid gap-6" noValidate>
                <div>
                  <label htmlFor="loc" className="text-sm font-medium text-navy-900">Location</label>
                  <div className="relative mt-1.5">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="loc" name="location" value={location}
                      onChange={(e) => { setLocation(e.target.value); setCoords(null); if (geo.state !== 'locating') setGeo({ state: 'idle', message: '' }) }}
                      placeholder="Street, landmark, or barangay" aria-describedby="loc-status"
                      className={`${input} pl-10 pr-36`}
                    />
                    <button type="button" onClick={useMyLocation} disabled={geo.state === 'locating'}
                      className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-navy-900 transition hover:bg-teal-50 disabled:cursor-wait disabled:opacity-70">
                      {geo.state === 'locating' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LocateFixed className="h-3.5 w-3.5" />}
                      {geo.state === 'locating' ? 'Locating…' : 'Use my location'}
                    </button>
                  </div>
                  <p id="loc-status" role="status" aria-live="polite"
                    className={`mt-1.5 flex items-start gap-1.5 text-xs ${geo.state === 'error' ? 'text-red-600' : geo.state === 'done' ? 'text-teal-700' : 'text-slate-500'} ${geo.message ? '' : 'sr-only'}`}>
                    {geo.state === 'error' && <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />}
                    {geo.message}
                  </p>
                  <button type="button" onClick={() => setShowMap((v) => !v)} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline">
                    <MapIcon className="h-4 w-4" /> {showMap ? 'Hide map' : pin ? 'Pin placed on map · edit' : 'Or pin it on the map'}
                  </button>
                  {showMap && <div className="mt-3"><MapPicker value={pin} onChange={setPin} /></div>}
                </div>

                <fieldset>
                  <legend className="text-sm font-medium text-navy-900">Severity</legend>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {Object.entries(SEVERITY).map(([id, s]) => (
                      <label key={id} className={`cursor-pointer rounded-xl border p-3 transition ${severity === id ? 'border-teal-500 bg-teal-50/60 ring-4 ring-teal-500/10' : 'border-slate-300 hover:border-slate-400'}`}>
                        <input type="radio" name="severity" value={id} checked={severity === id} onChange={() => setSeverity(id)} className="sr-only" />
                        <span className="flex items-center gap-2 text-sm font-semibold text-navy-900"><span className="h-2.5 w-2.5 rounded-full" style={{ background: s.dot }} /> {s.label}</span>
                        <span className="mt-1 block text-xs text-slate-500">{s.hint}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="desc" className="text-sm font-medium text-navy-900">Description</label>
                  <textarea id="desc" rows="4" value={description} onChange={(e) => setDescription(e.target.value)}
                    placeholder="What do you see? How deep is the water? Is the road passable?" className={`${input} mt-1.5 resize-none`} />
                </div>

                <div>
                  <p className="text-sm font-medium text-navy-900">Photo <span className="font-normal text-slate-400">(recommended)</span></p>
                  {photo ? (
                    <div className="relative mt-1.5 overflow-hidden rounded-2xl border border-slate-200">
                      <img src={photo} alt="Selected flood photo" className="max-h-72 w-full object-cover" />
                      <button type="button" onClick={() => setPhoto(null)} className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-navy-900 shadow">
                        <X className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  ) : (
                    <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-teal-400 hover:bg-teal-50/40">
                      {photoState.busy ? <Loader2 className="h-7 w-7 animate-spin text-teal-600" /> : <ImagePlus className="h-7 w-7 text-teal-600" />}
                      <span className="mt-2 text-sm font-medium text-navy-900">{photoState.busy ? 'Preparing photo…' : 'Add a photo of the flooding'}</span>
                      <span className="text-xs text-slate-500">JPG or PNG, up to 10 MB</span>
                      <input type="file" accept="image/*" className="sr-only" onChange={(e) => onPhoto(e.target.files?.[0])} />
                    </label>
                  )}
                  {photoState.error && <p className="mt-1.5 text-xs text-red-600">{photoState.error}</p>}
                </div>

                {error && <p className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}</p>}

                <button type="submit" disabled={sending} className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-navy-800 disabled:cursor-wait disabled:opacity-70">
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 text-teal-400" />} {sending ? 'Submitting…' : 'Submit Flood Report'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
