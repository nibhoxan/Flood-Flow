// ---------------------------------------------------------------------------
// SAMPLE DATA ONLY. Zone levels, alerts, closures and reports below are
// illustrative placeholders for the design. Replace with live data from the
// Flood Flow API / CDRRMO feeds before launch.
// ---------------------------------------------------------------------------

export const LEVELS = {
  low: { label: 'Low Susceptibility', short: 'Low', color: '#3B82F6', text: 'text-blue-700', bg: 'bg-blue-50', ring: 'ring-blue-200' },
  medium: { label: 'Medium Susceptibility', short: 'Medium', color: '#FACC15', text: 'text-amber-700', bg: 'bg-amber-50', ring: 'ring-amber-200' },
  high: { label: 'High Susceptibility', short: 'High', color: '#EF4444', text: 'text-red-700', bg: 'bg-red-50', ring: 'ring-red-200' },
}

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

export const CLOSURES = [
  { id: 'c1', x: 296, y: 206, road: 'J.P. Laurel Hwy', place: 'Poblacion', status: 'Closed', note: 'Knee-deep flooding, not passable to light vehicles', seg: 'M297,175 C292,200 292,225 298,250' },
  { id: 'c2', x: 425, y: 236, road: 'Ayala Hwy', place: 'Tambo area', status: 'One lane', note: 'Debris on outer lane, slow traffic', seg: 'M395,244 C415,239 435,234 455,231' },
  { id: 'c3', x: 186, y: 262, road: 'STAR Tollway service road', place: 'Sabang area', status: 'Closed', note: 'Ponding under overpass', seg: 'M168,235 C178,252 188,270 196,290' },
]

export const ALERTS = [
  { id: 'a1', x: 362, y: 226, level: 'high', title: 'Flood Warning', place: 'Poblacion', detail: 'Water level about 0.5 m on low-lying streets. Avoid non-essential travel.', time: '10:42 AM' },
  { id: 'a2', x: 418, y: 425, level: 'high', title: 'Pre-emptive Evacuation Advisory', place: 'Bolbok area', detail: 'Residents near the creek are advised to move to the designated evacuation center.', time: '9:58 AM' },
  { id: 'a3', x: 62, y: 272, level: 'medium', title: 'Flood Watch', place: 'Sabang area', detail: 'Moderate rain expected in the next 3 hours. Monitor updates.', time: '9:15 AM' },
]

export const REPORTS = [
  { id: 1, place: 'J.P. Laurel Hwy, Poblacion', time: '12 min ago', depth: 'Knee-deep', status: 'verified', scene: 0 },
  { id: 2, place: 'Sabang Rd near overpass', time: '25 min ago', depth: 'Ankle-deep', status: 'review', scene: 1 },
  { id: 3, place: 'Bolbok Creek crossing', time: '41 min ago', depth: 'Waist-deep', status: 'verified', scene: 2 },
  { id: 4, place: 'Ayala Hwy, Tambo', time: '1 hr ago', depth: 'Ankle-deep', status: 'verified', scene: 3 },
  { id: 5, place: 'Marawoy Interior Rd', time: '1 hr ago', depth: 'Gutter-level', status: 'review', scene: 4 },
  { id: 6, place: 'Lodlod Barangay Rd', time: '2 hr ago', depth: 'Knee-deep', status: 'review', scene: 5 },
]
