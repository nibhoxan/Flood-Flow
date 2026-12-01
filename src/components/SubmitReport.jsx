import { useEffect, useRef, useState } from 'react'
import { Camera, MapPin, Send, CheckCircle2, ShieldCheck, Phone, Loader2, AlertCircle, LocateFixed } from 'lucide-react'
import { getCurrentPosition, reverseGeocode, formatCoords } from '../lib/geolocation'

const DEPTHS = ['Gutter-level', 'Ankle-deep', 'Knee-deep', 'Waist-deep', 'Chest-deep or higher']

export default function SubmitReport() {
  const [sent, setSent] = useState(false)
  const [depth, setDepth] = useState('Ankle-deep')
  const [file, setFile] = useState(null)
  const [location, setLocation] = useState('')
  const [coords, setCoords] = useState(null)
  const [geo, setGeo] = useState({ state: 'idle', message: '' }) // idle | locating | done | error
  const abortRef = useRef(null)

  useEffect(() => () => abortRef.current?.abort(), [])

  const useMyLocation = async () => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setGeo({ state: 'locating', message: 'Finding your location…' })
    try {
      const c = await getCurrentPosition()
      const point = { lat: c.latitude, lng: c.longitude, accuracy: Math.round(c.accuracy) }
      setCoords(point)
      setLocation(formatCoords(c))
      setGeo({ state: 'locating', message: 'Got your coordinates. Looking up the street name…' })
      const name = await reverseGeocode(c, controller.signal)
      if (controller.signal.aborted) return
      if (name) setLocation(name)
      setGeo({
        state: 'done',
        message: `${name ? 'Location found' : "Coordinates found (street name unavailable)"} · accurate to about ${point.accuracy} m. You can edit it if needed.`,
      })
    } catch (err) {
      if (controller.signal.aborted) return
      setGeo({ state: 'error', message: err.message })
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    // TODO: POST to the Flood Flow reports API, including `location` and `coords`. Demo only.
    setSent(true)
  }

  return (
    <section id="submit" className="section relative overflow-hidden bg-navy-900 text-white">
      <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl" aria-hidden="true" />
      <div className="container-x relative grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <span className="eyebrow-dark">Submit Report</span>
          <h2 className="section-title text-white">Report flooding in your area</h2>
          <p className="mt-4 leading-relaxed text-slate-300">
            Your report helps CDRRMO Lipa City and your neighbors respond faster. Reports are reviewed before they appear as verified.
          </p>
          <ul className="mt-8 space-y-4 text-sm text-slate-300">
            <li className="flex gap-3"><ShieldCheck className="h-5 w-5 shrink-0 text-teal-400" /> Your contact details are never shown publicly.</li>
            <li className="flex gap-3"><Camera className="h-5 w-5 shrink-0 text-teal-400" /> Take photos only when it is safe. Do not enter floodwater.</li>
            <li className="flex gap-3"><Phone className="h-5 w-5 shrink-0 text-teal-400" /> For life-threatening emergencies, call 911 immediately.</li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <div className="rounded-3xl bg-white p-6 text-slate-700 shadow-2xl shadow-black/30 sm:p-8">
            {sent ? (
              <div className="flex flex-col items-center py-10 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-teal-50 text-teal-600"><CheckCircle2 className="h-9 w-9" /></span>
                <h3 className="mt-5 text-xl font-semibold">Report received</h3>
                <p className="mt-2 max-w-sm text-sm text-slate-500">Thank you. Your report is now under review by CDRRMO personnel. (Demo: nothing was sent.)</p>
                <button onClick={() => setSent(false)} className="mt-6 text-sm font-semibold text-teal-700 hover:underline">Submit another report</button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="grid gap-5">
                <div>
                  <label htmlFor="loc" className="text-sm font-medium text-navy-900">Location</label>
                  <div className="relative mt-1.5">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="loc"
                      name="location"
                      required
                      value={location}
                      onChange={(e) => { setLocation(e.target.value); setCoords(null); if (geo.state !== 'locating') setGeo({ state: 'idle', message: '' }) }}
                      placeholder="Street, landmark, or barangay"
                      aria-describedby="loc-status"
                      className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-36 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15"
                    />
                    <button
                      type="button"
                      onClick={useMyLocation}
                      disabled={geo.state === 'locating'}
                      className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-navy-900 transition hover:bg-teal-50 disabled:cursor-wait disabled:opacity-70"
                    >
                      {geo.state === 'locating' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LocateFixed className="h-3.5 w-3.5" />}
                      {geo.state === 'locating' ? 'Locating…' : 'Use my location'}
                    </button>
                  </div>
                  {coords && (
                    <>
                      <input type="hidden" name="lat" value={coords.lat} />
                      <input type="hidden" name="lng" value={coords.lng} />
                    </>
                  )}
                  <p
                    id="loc-status"
                    role="status"
                    aria-live="polite"
                    className={`mt-1.5 flex items-start gap-1.5 text-xs ${geo.state === 'error' ? 'text-red-600' : geo.state === 'done' ? 'text-teal-700' : 'text-slate-500'} ${geo.message ? '' : 'sr-only'}`}
                  >
                    {geo.state === 'error' && <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />}
                    {geo.message}
                  </p>
                </div>

                <fieldset>
                  <legend className="text-sm font-medium text-navy-900">Water level</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {DEPTHS.map((d) => (
                      <button
                        type="button"
                        key={d}
                        onClick={() => setDepth(d)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${depth === d ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-slate-300 text-slate-600 hover:border-slate-400'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="road" className="text-sm font-medium text-navy-900">Is the road passable?</label>
                    <select id="road" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15">
                      <option>Passable to all vehicles</option>
                      <option>Passable to large vehicles only</option>
                      <option>Not passable</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="contact" className="text-sm font-medium text-navy-900">Mobile number <span className="font-normal text-slate-400">(optional)</span></label>
                    <input id="contact" type="tel" placeholder="For follow-up only" className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15" />
                  </div>
                </div>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center transition hover:border-teal-400 hover:bg-teal-50/40">
                  <Camera className="h-7 w-7 text-teal-600" />
                  <span className="mt-2 text-sm font-medium text-navy-900">{file ? file : 'Add a photo of the flooding'}</span>
                  <span className="text-xs text-slate-500">JPG or PNG, up to 10 MB</span>
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)} />
                </label>

                <div>
                  <label htmlFor="desc" className="text-sm font-medium text-navy-900">Description</label>
                  <textarea id="desc" rows="3" placeholder="What do you see? e.g. water rising near the creek" className="mt-1.5 w-full resize-none rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15" />
                </div>

                <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-navy-800">
                  <Send className="h-4 w-4 text-teal-400" /> Submit Flood Report
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
