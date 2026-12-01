// ---------------------------------------------------------------------------
// DEMO SEED DATA. Loaded the first time the site runs in a browser, and again
// after "Reset demo data" in Admin > Settings. Names, reports and alerts are
// fictional sample content.
// ---------------------------------------------------------------------------

export const DEMO_ACCOUNTS = [
  { role: 'admin', email: 'admin@floodflow.demo', password: 'admin123' },
  { role: 'user', email: 'resident@floodflow.demo', password: 'user123' },
]

const MIN = 60 * 1000

export function buildSeed(now = Date.now()) {
  const t = (minsAgo) => now - minsAgo * MIN

  const users = [
    { id: 'u_admin', name: 'CDRRMO Admin', email: 'admin@floodflow.demo', role: 'admin', passwordHash: '9fec392948d67fe935c92d2f6fb481879b999f8e63b70d2c8a10a5c78b2380d1', createdAt: t(60 * 24 * 30) },
    { id: 'u_resident', name: 'Demo Resident', email: 'resident@floodflow.demo', role: 'user', passwordHash: 'c3ba631b51e435c9bb1eff065c40ff45ae51a616861623084b659cf165473457', createdAt: t(60 * 24 * 12) },
    { id: 'u_ana', name: 'Ana Reyes', email: 'ana@floodflow.demo', role: 'user', passwordHash: '29558becb2fa6e62e47d6908b31df59d0e7992dc90da696e3edfe0b0a5df6a1c', createdAt: t(60 * 24 * 9) },
    { id: 'u_jose', name: 'Jose Ramos', email: 'jose@floodflow.demo', role: 'user', passwordHash: 'f6e232e643a0a7f3724fbb1b88b42c8cd32fad76a5b5bffea8b20b22803d3cf6', createdAt: t(60 * 24 * 6) },
  ]

  const r = (id, userId, location, severity, status, minsAgo, scene, pin, description, statusNote = '') => ({
    id, userId, location, severity, status, scene, pin, description, statusNote,
    coords: null, photo: null, createdAt: t(minsAgo), updatedAt: t(Math.max(0, minsAgo - 8)),
  })

  const reports = [
    r('r_1001', 'u_resident', 'J.P. Laurel Hwy, Poblacion', 'high', 'approved', 52, 0, { x: 322, y: 188 }, 'Knee to waist-deep water in front of the market. Jeepneys are turning back.'),
    r('r_1002', 'u_ana', 'Sabang Rd near the overpass', 'medium', 'review', 34, 1, { x: 176, y: 250 }, 'Water ponding under the overpass, around knee-deep at the lowest point.'),
    r('r_1003', 'u_jose', 'Bolbok Creek crossing', 'high', 'approved', 95, 2, { x: 372, y: 402 }, 'Creek has overflowed onto the road. Do not cross.'),
    r('r_1004', 'u_ana', 'Ayala Hwy, Tambo', 'low', 'approved', 140, 3, { x: 440, y: 232 }, 'Ankle-deep water on the outer lane, traffic moving slowly.'),
    r('r_1005', 'u_resident', 'Marawoy Interior Rd', 'low', 'pending', 12, 4, { x: 200, y: 128 }, 'Gutters overflowing near the chapel. Still passable.'),
    r('r_1006', 'u_jose', 'Lodlod Barangay Rd', 'medium', 'pending', 6, 5, { x: 186, y: 352 }, 'Water rising near the basketball court, about knee-deep.'),
    r('r_1007', 'u_resident', 'Antipolo del Norte chapel road', 'medium', 'rejected', 300, 1, { x: 452, y: 112 }, 'Flooding near the chapel.', 'Duplicate of an earlier report for the same spot.'),
    r('r_1008', 'u_ana', 'Tambo Elementary School area', 'medium', 'approved', 210, 3, { x: 498, y: 318 }, 'Knee-deep water at the school gate. Classes moved online.'),
  ]

  const alerts = [
    { id: 'a_1', level: 'high', title: 'Flood Warning', place: 'Poblacion', detail: 'Water level about 0.5 m on low-lying streets. Avoid non-essential travel.', x: 362, y: 226, createdAt: t(48) },
    { id: 'a_2', level: 'high', title: 'Pre-emptive Evacuation Advisory', place: 'Bolbok area', detail: 'Residents near the creek are advised to move to the designated evacuation center.', x: 418, y: 425, createdAt: t(90) },
    { id: 'a_3', level: 'medium', title: 'Flood Watch', place: 'Sabang area', detail: 'Moderate rain expected in the next 3 hours. Monitor updates.', x: 62, y: 272, createdAt: t(130) },
  ]

  const closures = [
    { id: 'c_1', x: 296, y: 206, road: 'J.P. Laurel Hwy', place: 'Poblacion', status: 'Closed', note: 'Knee-deep flooding, not passable to light vehicles', seg: 'M297,175 C292,200 292,225 298,250', createdAt: t(50) },
    { id: 'c_2', x: 425, y: 236, road: 'Ayala Hwy', place: 'Tambo area', status: 'One lane', note: 'Debris on outer lane, slow traffic', seg: 'M395,244 C415,239 435,234 455,231', createdAt: t(120) },
    { id: 'c_3', x: 186, y: 262, road: 'STAR Tollway service road', place: 'Sabang area', status: 'Closed', note: 'Ponding under overpass', seg: 'M168,235 C178,252 188,270 196,290', createdAt: t(70) },
  ]

  // audience: { userId } for one person, or { role, exclude? } for everyone with that role.
  const n = (id, audience, text, link, minsAgo, read = false, kind = 'info') => ({
    id, audience, text, link, kind, createdAt: t(minsAgo), readBy: read ? [audience.userId ?? 'u_admin'] : [],
  })

  const notifications = [
    n('n_1', { role: 'admin' }, 'New flood report submitted in Lodlod Barangay Rd', '/admin/reports?open=r_1006', 6, false, 'new-report'),
    n('n_2', { role: 'admin' }, 'New flood report submitted in Marawoy Interior Rd', '/admin/reports?open=r_1005', 12, false, 'new-report'),
    n('n_3', { role: 'admin' }, 'New flood report submitted in Sabang Rd near the overpass', '/admin/reports?open=r_1002', 34, true, 'new-report'),
    n('n_4', { userId: 'u_resident' }, 'Your report has been Approved: J.P. Laurel Hwy, Poblacion', '/my-reports?open=r_1001', 44, false, 'approved'),
    n('n_5', { role: 'user', exclude: 'u_jose' }, 'New verified flood report in Bolbok Creek crossing', '/reports?open=r_1003', 87, false, 'community'),
    n('n_6', { userId: 'u_resident' }, 'Your report has been Rejected: Antipolo del Norte chapel road', '/my-reports?open=r_1007', 290, true, 'rejected'),
  ]

  return {
    version: 1,
    users, reports, alerts, closures, notifications,
    settings: { toasts: true, autoReview: false },
  }
}
