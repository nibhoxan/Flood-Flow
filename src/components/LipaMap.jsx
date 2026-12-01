import { useId, useRef } from 'react'
import { ZONES, ROADS, LEVELS, ALERT_LEVELS } from '../data/floodData'

// Stylized, illustrative map of Lipa City. Not to scale and not a real map tile.
const BOUNDARY =
  'M90,120 C120,60 230,40 310,50 C400,58 500,90 530,160 C560,230 545,330 490,390 C430,450 320,460 230,440 C140,420 70,360 60,280 C52,215 65,165 90,120 Z'
const CREEK = 'M120,70 C170,120 200,160 250,190 C300,220 330,260 350,310 C368,355 380,400 420,440'

export default function LipaMap({
  showClosures = true,
  showAlerts = true,
  showLabels = true,
  interactive = false,
  activeZone,
  onZoneHover,
  activeItem,
  onSelect,
  alerts = [],
  closures = [],
  reports = [],
  pin = null,
  onMapClick,
  className = '',
}) {
  const svgRef = useRef(null)
  const uid = useId().replace(/:/g, '')

  // Converts a click to map coordinates (works through CSS zoom/scale).
  const handleClick = (e) => {
    if (!onMapClick || !svgRef.current) return
    const pt = svgRef.current.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(svgRef.current.getScreenCTM().inverse())
    onMapClick({ x: Math.round(Math.max(0, Math.min(600, p.x))), y: Math.round(Math.max(0, Math.min(480, p.y))) })
  }
  const stop = (fn) => (e) => { e.stopPropagation(); fn?.() }
  const clip = `clip-${uid}`
  const grid = `grid-${uid}`

  return (
    <svg ref={svgRef} onClick={handleClick} viewBox="0 0 600 480" className={`${className} ${onMapClick ? 'cursor-crosshair' : ''}`} role="img" aria-label="Illustrative flood susceptibility map of Lipa City">
      <defs>
        <clipPath id={clip}><path d={BOUNDARY} /></clipPath>
        <pattern id={grid} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#CBD5E1" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>

      {/* surroundings */}
      <rect width="600" height="480" fill="#EEF3F8" />
      <rect width="600" height="480" fill={`url(#${grid})`} />
      <path d="M560,0 C540,60 580,120 600,140 L600,0Z" fill="#CFE6F3" />
      <text x="585" y="30" textAnchor="end" fontSize="10" fill="#64748B" fontFamily="Inter">to Taal Lake</text>

      {/* zones */}
      <g clipPath={`url(#${clip})`}>
        <rect width="600" height="480" fill="#F8FAFC" />
        {ZONES.map((z) => {
          const isActive = activeZone === z.id
          return (
            <path
              key={z.id}
              d={z.d}
              fill={LEVELS[z.level].color}
              fillOpacity={isActive ? 0.62 : 0.38}
              stroke="#fff"
              strokeWidth="2"
              className={interactive ? 'cursor-pointer transition-[fill-opacity] duration-200' : ''}
              onMouseEnter={() => onZoneHover?.(z.id)}
              onMouseLeave={() => onZoneHover?.(null)}
              onClick={onSelect ? stop(() => onSelect({ type: 'zone', id: z.id })) : undefined}
            />
          )
        })}
        <path d={CREEK} fill="none" stroke="#60A5FA" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        {ROADS.map((r) => (
          <g key={r.id}>
            <path d={r.d} fill="none" stroke="#fff" strokeWidth={r.major ? 9 : 5} strokeLinecap="round" />
            <path d={r.d} fill="none" stroke={r.major ? '#94A3B8' : '#CBD5E1'} strokeWidth={r.major ? 4 : 2} strokeLinecap="round" />
          </g>
        ))}
        {showClosures &&
          closures.filter((c) => c.seg).map((c) => (
            <path key={c.id} d={c.seg} fill="none" stroke="#DC2626" strokeWidth="5" strokeDasharray="7 5" strokeLinecap="round" />
          ))}
      </g>

      <path d={BOUNDARY} fill="none" stroke="#0A1F44" strokeWidth="2.5" strokeDasharray="1 0" opacity="0.85" />

      {showLabels && (
        <g fontFamily="Inter" pointerEvents="none">
          {ZONES.map((z) => (
            <text key={z.id} x={z.lx} y={z.ly} textAnchor="middle" fontSize="11" fontWeight="600" fill="#0A1F44" opacity="0.8">
              {z.name}
            </text>
          ))}
          <text x="306" y="44" fontSize="9" fill="#475569" transform="rotate(-88 306 44)" textAnchor="end">J.P. Laurel Hwy</text>
          <text x="520" y="200" fontSize="9" fill="#475569" transform="rotate(-10 520 200)">Ayala Hwy</text>
          <text x="58" y="172" fontSize="9" fill="#475569" transform="rotate(18 58 172)">STAR Tollway</text>
        </g>
      )}

      {reports.map((r) => (
        <g
          key={r.id}
          transform={`translate(${r.pin.x} ${r.pin.y})`}
          className={interactive ? 'cursor-pointer' : ''}
          onClick={onSelect ? stop(() => onSelect({ type: 'report', id: r.id })) : undefined}
        >
          <circle r={activeItem === r.id ? 9 : 7} fill="#00C2CB" stroke="#0A1F44" strokeWidth="2" />
          <circle r="2.2" fill="#0A1F44" />
        </g>
      ))}

      {showClosures &&
        closures.map((c) => (
          <g
            key={c.id}
            transform={`translate(${c.x} ${c.y})`}
            className={interactive ? 'cursor-pointer' : ''}
            onClick={onSelect ? stop(() => onSelect({ type: 'closure', id: c.id })) : undefined}
          >
            <circle r={activeItem === c.id ? 13 : 11} fill="#DC2626" stroke="#fff" strokeWidth="2.5" />
            <path d="M-4,-4 L4,4 M4,-4 L-4,4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ))}

      {showAlerts &&
        alerts.map((a) => (
          <g
            key={a.id}
            transform={`translate(${a.x} ${a.y})`}
            className={interactive ? 'cursor-pointer' : ''}
            onClick={onSelect ? stop(() => onSelect({ type: 'alert', id: a.id })) : undefined}
          >
            <circle r="10" fill={ALERT_LEVELS[a.level]?.color ?? '#B91C1C'} opacity="0.3" className="animate-ping2" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
            <path d="M0,-14 L12,8 L-12,8 Z" fill={ALERT_LEVELS[a.level]?.color ?? '#B91C1C'} stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="-1.3" y="-6" width="2.6" height="7" rx="1" fill="#fff" />
            <circle cy="4" r="1.5" fill="#fff" />
          </g>
        ))}

      {pin && (
        <g transform={`translate(${pin.x} ${pin.y})`} pointerEvents="none">
          <ellipse cy="1" rx="7" ry="2.5" fill="#0A1F44" opacity="0.25" />
          <path d="M0,0 C-3,-8 -11,-13 -11,-21 a11,11 0 0 1 22,0 C11,-13 3,-8 0,0Z" fill="#0A1F44" stroke="#fff" strokeWidth="2" />
          <circle cy="-21" r="4.5" fill="#00C2CB" />
        </g>
      )}

      {/* compass */}
      <g transform="translate(40 440)" fontFamily="Inter">
        <circle r="16" fill="#fff" stroke="#CBD5E1" />
        <path d="M0,-11 L5,3 L0,0 L-5,3Z" fill="#0A1F44" />
        <text y="-19" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0A1F44">N</text>
      </g>
    </svg>
  )
}
