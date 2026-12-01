import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { buildSeed } from '../data/seed'
import { readJSON, writeJSON, readSession, writeSession } from '../lib/storage'
import { hashPassword, newId } from '../lib/crypto'

// Demo store kept in localStorage so the site works without a backend.
// Every change goes through commit(), which saves first and then updates React state,
// so a "storage full" error can be shown in the form that caused it.
// Other open tabs pick up changes through the `storage` event, which makes
// notifications appear in real time between an admin tab and a user tab.
// The signed-in account is kept per tab (sessionStorage).

const DATA_KEY = 'floodflow:data:v1'
const SESSION_KEY = 'floodflow:session:v1'

const StoreContext = createContext(null)

function loadData() {
  const saved = readJSON(DATA_KEY)
  if (saved?.version === 1) return saved
  const seed = buildSeed()
  try { writeJSON(DATA_KEY, seed) } catch { /* ignore */ }
  return seed
}

const STATUS_MESSAGES = {
  review: 'Your report is now Under Review',
  approved: 'Your report has been Approved',
  rejected: 'Your report has been Rejected',
}

export function notificationsFor(user, notifications) {
  if (!user) return []
  return notifications
    .filter((n) =>
      n.audience.userId
        ? n.audience.userId === user.id
        : n.audience.role === user.role && n.audience.exclude !== user.id && n.createdAt >= user.createdAt,
    )
    .sort((a, b) => b.createdAt - a.createdAt)
}

export function StoreProvider({ children }) {
  const [data, setData] = useState(loadData)
  const [sessionId, setSessionId] = useState(() => readSession(SESSION_KEY)?.userId ?? null)
  const ref = useRef(data)

  const commit = useCallback((updater) => {
    const next = updater(ref.current)
    writeJSON(DATA_KEY, next) // throws StorageFullError when the quota is hit
    ref.current = next
    setData(next)
    return next
  }, [])

  // Live sync with other tabs.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === DATA_KEY && e.newValue) {
        try { const next = JSON.parse(e.newValue); ref.current = next; setData(next) } catch { /* ignore */ }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const user = useMemo(() => data.users.find((u) => u.id === sessionId) ?? null, [data.users, sessionId])

  // ---- auth ---------------------------------------------------------------
  const login = useCallback(async (email, password) => {
    const e = email.trim().toLowerCase()
    const found = ref.current.users.find((u) => u.email === e)
    if (!found || found.passwordHash !== (await hashPassword(e, password))) {
      throw new Error('Email or password is incorrect.')
    }
    writeSession(SESSION_KEY, { userId: found.id })
    setSessionId(found.id)
    return found
  }, [])

  const register = useCallback(async ({ name, email, password }) => {
    const e = email.trim().toLowerCase()
    if (ref.current.users.some((u) => u.email === e)) throw new Error('An account with this email already exists. Try logging in.')
    const u = { id: newId('u'), name: name.trim(), email: e, role: 'user', passwordHash: await hashPassword(e, password), createdAt: Date.now() }
    commit((d) => ({ ...d, users: [...d.users, u] }))
    writeSession(SESSION_KEY, { userId: u.id })
    setSessionId(u.id)
    return u
  }, [commit])

  const logout = useCallback(() => {
    writeSession(SESSION_KEY, null)
    setSessionId(null)
  }, [])

  // ---- reports ------------------------------------------------------------
  const submitReport = useCallback((fields) => {
    if (!user) throw new Error('Please log in to submit a report.')
    const now = Date.now()
    const report = { id: newId('r'), userId: user.id, status: 'pending', statusNote: '', scene: Math.floor(Math.random() * 6), createdAt: now, updatedAt: now, ...fields }
    const note = {
      id: newId('n'), audience: { role: 'admin' }, kind: 'new-report', createdAt: now, readBy: [],
      text: `New flood report submitted in ${report.location}`, link: `/admin/reports?open=${report.id}`,
    }
    commit((d) => ({ ...d, reports: [report, ...d.reports], notifications: [note, ...d.notifications] }))
    return report
  }, [commit, user])

  const setReportStatus = useCallback((id, status, statusNote = '') => {
    commit((d) => {
      const report = d.reports.find((r) => r.id === id)
      if (!report || report.status === status) return d
      const now = Date.now()
      const notes = []
      if (STATUS_MESSAGES[status]) {
        notes.push({
          id: newId('n'), audience: { userId: report.userId }, kind: status, createdAt: now, readBy: [],
          text: `${STATUS_MESSAGES[status]}: ${report.location}`, link: `/my-reports?open=${id}`,
        })
      }
      if (status === 'approved') {
        notes.push({
          id: newId('n'), audience: { role: 'user', exclude: report.userId }, kind: 'community', createdAt: now, readBy: [],
          text: `New verified flood report in ${report.location}`, link: `/reports?open=${id}`,
        })
      }
      return {
        ...d,
        reports: d.reports.map((r) => (r.id === id ? { ...r, status, statusNote, updatedAt: now } : r)),
        notifications: [...notes, ...d.notifications],
      }
    })
  }, [commit])

  const deleteReport = useCallback((id) => {
    commit((d) => ({ ...d, reports: d.reports.filter((r) => r.id !== id) }))
  }, [commit])

  // ---- alerts & closures --------------------------------------------------
  const postAlert = useCallback((alert) => {
    const a = { id: newId('a'), createdAt: Date.now(), ...alert }
    const note = {
      id: newId('n'), audience: { role: 'user' }, kind: 'alert', createdAt: a.createdAt, readBy: [],
      text: `Official ${a.title} for ${a.place}`, link: '/map',
    }
    commit((d) => ({ ...d, alerts: [a, ...d.alerts], notifications: [note, ...d.notifications] }))
  }, [commit])

  const removeAlert = useCallback((id) => commit((d) => ({ ...d, alerts: d.alerts.filter((a) => a.id !== id) })), [commit])

  const addClosure = useCallback((closure) => {
    commit((d) => ({ ...d, closures: [{ id: newId('c'), createdAt: Date.now(), ...closure }, ...d.closures] }))
  }, [commit])

  const updateClosure = useCallback((id, patch) => {
    commit((d) => ({ ...d, closures: d.closures.map((c) => (c.id === id ? { ...c, ...patch } : c)) }))
  }, [commit])

  const removeClosure = useCallback((id) => commit((d) => ({ ...d, closures: d.closures.filter((c) => c.id !== id) })), [commit])

  // ---- users & settings ---------------------------------------------------
  const setUserRole = useCallback((id, role) => {
    commit((d) => ({ ...d, users: d.users.map((u) => (u.id === id ? { ...u, role } : u)) }))
  }, [commit])

  const updateSettings = useCallback((patch) => commit((d) => ({ ...d, settings: { ...d.settings, ...patch } })), [commit])

  const resetDemo = useCallback(() => {
    commit(() => buildSeed())
    writeSession(SESSION_KEY, null)
    setSessionId(null)
  }, [commit])

  // ---- notifications ------------------------------------------------------
  const myNotifications = useMemo(() => notificationsFor(user, data.notifications), [user, data.notifications])
  const unreadCount = useMemo(() => (user ? myNotifications.filter((n) => !n.readBy.includes(user.id)).length : 0), [myNotifications, user])

  const markRead = useCallback((ids) => {
    if (!user) return
    const set = new Set(Array.isArray(ids) ? ids : [ids])
    commit((d) => ({
      ...d,
      notifications: d.notifications.map((n) => (set.has(n.id) && !n.readBy.includes(user.id) ? { ...n, readBy: [...n.readBy, user.id] } : n)),
    }))
  }, [commit, user])

  const markAllRead = useCallback(() => markRead(myNotifications.map((n) => n.id)), [markRead, myNotifications])

  const value = useMemo(() => ({
    ...data,
    user,
    isAdmin: user?.role === 'admin',
    userName: (id) => data.users.find((u) => u.id === id)?.name ?? 'Unknown user',
    login, register, logout,
    submitReport, setReportStatus, deleteReport,
    postAlert, removeAlert, addClosure, updateClosure, removeClosure,
    setUserRole, updateSettings, resetDemo,
    myNotifications, unreadCount, markRead, markAllRead,
  }), [data, user, login, register, logout, submitReport, setReportStatus, deleteReport, postAlert, removeAlert, addClosure, updateClosure, removeClosure, setUserRole, updateSettings, resetDemo, myNotifications, unreadCount, markRead, markAllRead])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
