import LipaMap from './LipaMap'

// Click-to-place pin on the stylized Lipa City map.
export default function MapPicker({ value, onChange, dark = false, closures = [], alerts = [] }) {
  return (
    <div className={`overflow-hidden rounded-xl border ${dark ? 'border-white/10' : 'border-slate-300'}`}>
      <LipaMap className="block h-auto w-full" pin={value} onMapClick={onChange} closures={closures} alerts={alerts} />
      <div className={`flex items-center justify-between gap-2 px-3 py-2 text-xs ${dark ? 'bg-white/5 text-slate-400' : 'bg-slate-50 text-slate-500'}`}>
        <span>{value ? 'Pin placed. Click elsewhere to move it.' : 'Click the map to drop a pin.'}</span>
        {value && <button type="button" onClick={() => onChange(null)} className={`font-semibold ${dark ? 'text-teal-300' : 'text-teal-700'} hover:underline`}>Remove pin</button>}
      </div>
    </div>
  )
}
