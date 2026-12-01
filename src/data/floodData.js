// Static map geometry and label metadata. Live records (reports, alerts, closures)
// come from the store; their starting values are in seed.js.

export const LEVELS = {
  low: { label: 'Low Susceptibility', short: 'Low', color: '#3B82F6', text: 'text-blue-700', bg: 'bg-blue-50', ring: 'ring-blue-200' },
  medium: { label: 'Medium Susceptibility', short: 'Medium', color: '#FACC15', text: 'text-amber-700', bg: 'bg-amber-50', ring: 'ring-amber-200' },
  high: { label: 'High Susceptibility', short: 'High', color: '#EF4444', text: 'text-red-700', bg: 'bg-red-50', ring: 'ring-red-200' },
}

export const SEVERITY = {
  low: { label: 'Low', hint: 'Ankle-deep or less. Road still passable.', dot: '#3B82F6', cls: 'bg-blue-50 text-blue-700 ring-blue-200', dark: 'bg-blue-500/15 text-blue-300 ring-blue-400/30' },
  medium: { label: 'Medium', hint: 'Knee-deep. Light vehicles should avoid.', dot: '#EAB308', cls: 'bg-amber-50 text-amber-700 ring-amber-200', dark: 'bg-amber-500/15 text-amber-300 ring-amber-400/30' },
  high: { label: 'High', hint: 'Waist-deep or rising fast. Not passable.', dot: '#EF4444', cls: 'bg-red-50 text-red-700 ring-red-200', dark: 'bg-red-500/15 text-red-300 ring-red-400/30' },
}

// Status colors follow the brief: yellow Under Review, green Approved, red Rejected.
export const STATUS = {
  pending: { label: 'Pending', cls: 'bg-slate-100 text-slate-700 ring-slate-300', dark: 'bg-slate-500/20 text-slate-200 ring-slate-400/30', dot: '#64748B' },
  review: { label: 'Under Review', cls: 'bg-yellow-50 text-yellow-800 ring-yellow-300', dark: 'bg-yellow-400/15 text-yellow-300 ring-yellow-400/30', dot: '#EAB308' },
  approved: { label: 'Approved', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dark: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30', dot: '#10B981' },
  rejected: { label: 'Rejected', cls: 'bg-red-50 text-red-700 ring-red-200', dark: 'bg-red-500/15 text-red-300 ring-red-400/30', dot: '#EF4444' },
}

export const ALERT_LEVELS = {
  high: { label: 'Flood Warning', color: '#B91C1C' },
  medium: { label: 'Flood Watch', color: '#B45309' },
  low: { label: 'Advisory', color: '#1D4ED8' },
}

export const CLOSURE_STATUSES = ['Closed', 'One lane', 'Passable with caution']

// Stylized zones in a 600 x 480 map space (not geographically accurate).
export const ZONES = [
  { id: 'north', name: 'Marawoy area', level: 'low', d: 'M0,0 L320,0 L300,150 L180,170 L0,140Z', lx: 190, ly: 105 },
  { id: 'northeast', name: 'Antipolo area', level: 'medium', d: 'M320,0 L600,0 L600,200 L420,200 L300,150Z', lx: 440, ly: 125 },
  { id: 'center', name: 'Poblacion', level: 'high', d: 'M180,170 L300,150 L420,200 L400,290 L260,300 L190,260Z', lx: 338, ly: 272 },
  { id: 'west', name: 'Sabang area', level: 'medium', d: 'M0,140 L180,170 L190,260 L120,330 L0,320Z', lx: 105, ly: 238 },
  { id: 'east', name: 'Tambo area', level: 'low', d: 'M420,200 L600,200 L600,480 L470,480 L400,290Z', lx: 490, ly: 300 },
  { id: 'south', name: 'Bolbok area', level: 'high', d: 'M260,300 L400,290 L470,480 L300,480Z', lx: 365, ly: 385 },
  { id: 'southwest', name: 'Lodlod area', level: 'low', d: 'M120,330 L190,260 L260,300 L300,480 L0,480 L0,320Z', lx: 200, ly: 375 },
]

export const ROADS = [
  { id: 'jpl', name: 'J.P. Laurel Hwy', d: 'M300,20 C296,120 288,200 300,262 C312,330 334,400 362,470', major: true },
  { id: 'star', name: 'STAR Tollway', d: 'M30,175 C150,215 200,300 232,465', major: true },
  { id: 'ayala', name: 'Ayala Hwy', d: 'M300,262 C380,242 460,228 575,206', major: true },
  { id: 'r1', d: 'M110,105 C190,130 240,140 296,150', major: false },
  { id: 'r2', d: 'M300,150 C360,120 420,105 505,95', major: false },
  { id: 'r3', d: 'M198,268 C240,290 270,300 304,300', major: false },
  { id: 'r4', d: 'M330,380 C390,360 450,350 515,360', major: false },
]

export const ROAD_NAMES = ['J.P. Laurel Hwy', 'Ayala Hwy', 'STAR Tollway', 'STAR Tollway service road', 'C.M. Recto Ave', 'B. Morada Ave', 'Barangay road']
