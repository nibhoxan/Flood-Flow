import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase, isConfigured, PHOTO_BUCKET } from '../lib/supabase'
import { readJSON, writeJSON } from '../lib/storage'

// All data lives in Supabase (see supabase/schema.sql). This provider loads it,
// keeps it fresh with Supabase Realtime, and exposes simple actions to the pages.
// Notifications are created by database triggers, so they reach people even
// when nobody has the admin page open.

const StoreContext = createContext(null)
const SETTINGS_KEY = 'floodflow:settings:v1'
const ms = (ts) => (ts ? new Date(ts).getTime() : 0)

const mapProfile = (p) => p && { id: p.id, name: p.name || p.email.split('@')[0], email: p.email, role: p.role, createdAt: ms(p.created_at) }
const mapReport = (r) => ({
  id: r.id, userId: r.user_id, location: r.location, coords: r.coords, pin: r.pin, description: r.description,
  severity: r.severity, photo: r.photo_url, status: r.status, statusNote: r.status_note,
  createdAt: ms(r.created_at), updatedAt: ms(r.updated_at), scene: parseInt(r.id.replace(/\D/g, '').slice(-2) || '0', 10) % 6,
})
const mapAlert = (a) => ({ id: a.id, level: a.level, title: a.title, place: a.place, detail: a.detail, x: a.x, y: a.y, createdAt: ms(a.created_at) })
const mapClosure = (c) => ({ id: c.id, road: c.road, place: c.place, status: c.status, note: c.note, x: c.x, y: c.y, createdAt: ms(c.created_at) })
const mapNote = (n) => ({ id: n.id, kind: n.kind, text: n.text, link: n.link, createdAt: ms(n.created_at), readBy: n.read_at ? [n.user_id] : [] })

function friendlyAuthError(error) {
  const m = error?.message ?? ''
  if (/invalid login credentials/i.test(m)) return 'Email or password is incorrect.'
  if (/email not confirmed/i.test(m)) return 'Please confirm your email first. Check your inbox for the link from Supabase.'
  if (/already registered|already exists/i.test(m)) return 'An account with this email already exists. Try logging in.'
  if (/password should be/i.test(m)) return 'Password must be at least 6 characters.'
  if (/rate limit/i.test(m)) return 'Too many attempts. Please wait a minute and try again.'
  return m || 'Something went wrong. Please try again.'
}

async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl)
  return res.blob()
}

export function StoreProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [reports, setReports] = useState([])
  const [alerts, setAlerts] = useState([])
  const [closures, setClosures] = useState([])
  const [profiles, setProfiles] = useState([])
  const [notifications, setNotifications] = useState([])
  const [settings, setSettings] = useState(() => ({ toasts: true, autoReview: false, ...readJSON(SETTINGS_KEY, {}) }))
  const [error, setError] = useState(null)
  const errorTimer = useRef(null)

  const showError = useCallback((err) => {
    setError(err?.message ?? String(err))
    clearTimeout(errorTimer.current)
    errorTimer.current = setTimeout(() => setError(null), 7000)
  }, [])

  // ---- loaders ------------------------------------------------------------
  const loadReports = useCallback(async () => {
    const { data, error: e } = await supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(500)
    if (e) throw e
    setReports(data.map(mapReport))
  }, [])
  const loadAlerts = useCallback(async () => {
    const { data, error: e } = await supabase.from('alerts').select('*').order('created_at', { ascending: false })
    if (e) throw e
    setAlerts(data.map(mapAlert))
  }, [])
  const loadClosures = useCallback(async () => {
    const { data, error: e } = await supabase.from('closures').select('*').order('created_at', { ascending: false })
    if (e) throw e
    setClosures(data.map(mapClosure))
  }, [])
  const loadProfiles = useCallback(async () => {
    const { data, error: e } = await supabase.from('profiles').select('*').order('created_at', { ascending: true })
    if (e) throw e
    setProfiles(data.map(mapProfile))
  }, [])
  const loadNotifications = useCallback(async (uid) => {
    if (!uid) return setNotifications([])
    const { data, error: e } = await supabase.from('notifications').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(100)
    if (e) throw e
    setNotifications(data.map(mapNote))
  }, [])
  const loadProfile = useCallback(async (uid) => {
    if (!uid) { setProfile(null); return null }
    const { data, error: e } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
    if (e) throw e
    const p = mapProfile(data)
    setProfile(p)
    return p
  }, [])

  // ---- auth session -------------------------------------------------------
  useEffect(() => {
    if (!isConfigured) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      loadProfile(data.session?.user.id).catch(showError).finally(() => setAuthReady(true))
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      // Defer Supabase calls out of the auth callback (recommended by supabase-js).
      setTimeout(() => loadProfile(s?.user.id).catch(showError), 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [loadProfile, showError])

  const uid = profile?.id
  const isAdmin = profile?.role === 'admin'

  // ---- data + realtime (re-run when the signed-in person changes) ----------
  useEffect(() => {
    if (!isConfigured || !authReady) return
    const run = (fn) => fn().catch(showError)
    run(loadReports); run(loadAlerts); run(loadClosures)
    run(() => loadNotifications(uid))
    if (isAdmin) run(loadProfiles); else setProfiles([])

    const channel = supabase
      .channel(`floodflow-${uid ?? 'public'}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => run(loadReports))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, () => run(loadAlerts))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'closures' }, () => run(loadClosures))
    if (uid) channel.on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${uid}` }, () => run(() => loadNotifications(uid)))
    if (isAdmin) channel.on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => run(loadProfiles))
    channel.subscribe()

    // Safety net in case a realtime message is missed (e.g. laptop asleep).
    const onFocus = () => { run(loadReports); run(() => loadNotifications(uid)) }
    window.addEventListener('focus', onFocus)
    return () => { supabase.removeChannel(channel); window.removeEventListener('focus', onFocus) }
  }, [authReady, uid, isAdmin, loadReports, loadAlerts, loadClosures, loadNotifications, loadProfiles, showError])

  // ---- auth actions -------------------------------------------------------
  const login = useCallback(async (email, password) => {
    const { data, error: e } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (e) throw new Error(friendlyAuthError(e))
    const p = await loadProfile(data.user.id)
    if (!p) throw new Error('Your account profile is missing. Ask an admin to check the database setup.')
    return p
  }, [loadProfile])

  const register = useCallback(async ({ name, email, password }) => {
    const { data, error: e } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim() }, emailRedirectTo: window.location.origin + window.location.pathname },
    })
    if (e) throw new Error(friendlyAuthError(e))
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('An account with this email already exists. Try logging in.')
    }
    if (!data.session) return { needsConfirmation: true }
    const p = await loadProfile(data.user.id)
    return p ?? { role: 'user' }
  }, [loadProfile])

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setProfile(null)
    setNotifications([])
  }, [])

  // ---- report actions -----------------------------------------------------
  const submitReport = useCallback(async ({ photo, ...fields }) => {
    if (!uid) throw new Error('Please log in to submit a report.')
    let photoUrl = null
    if (photo) {
      const path = `${uid}/${crypto.randomUUID()}.jpg`
      const { error: upErr } = await supabase.storage.from(PHOTO_BUCKET).upload(path, await dataUrlToBlob(photo), { contentType: 'image/jpeg' })
      if (upErr) throw new Error(`Photo upload failed: ${upErr.message}`)
      photoUrl = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl
    }
    const { data, error: e } = await supabase.from('reports').insert({
      location: fields.location, coords: fields.coords ?? null, pin: fields.pin ?? null,
      description: fields.description, severity: fields.severity, photo_url: photoUrl,
    }).select().single()
    if (e) throw new Error(`Couldn't submit the report: ${e.message}`)
    const report = mapReport(data)
    setReports((rs) => [report, ...rs.filter((r) => r.id !== report.id)])
    return report
  }, [uid])

  const setReportStatus = useCallback(async (id, status, statusNote = '') => {
    setReports((rs) => rs.map((r) => (r.id === id ? { ...r, status, statusNote } : r))) // optimistic
    const { error: e } = await supabase.from('reports').update({ status, status_note: statusNote }).eq('id', id)
    if (e) showError(new Error(`Couldn't update the report: ${e.message}`))
    loadReports().catch(showError)
  }, [loadReports, showError])

  const deleteReport = useCallback(async (id) => {
    const report = reports.find((r) => r.id === id)
    const { error: e } = await supabase.from('reports').delete().eq('id', id)
    if (e) return showError(new Error(`Couldn't delete the report: ${e.message}`))
    const marker = `/${PHOTO_BUCKET}/`
    if (report?.photo?.includes(marker)) {
      await supabase.storage.from(PHOTO_BUCKET).remove([decodeURIComponent(report.photo.split(marker)[1])])
    }
    setReports((rs) => rs.filter((r) => r.id !== id))
  }, [reports, showError])

  // ---- alerts & closures --------------------------------------------------
  const postAlert = useCallback(async (a) => {
    const { error: e } = await supabase.from('alerts').insert({ level: a.level, title: a.title, place: a.place, detail: a.detail, x: a.x, y: a.y })
    if (e) throw new Error(`Couldn't post the alert: ${e.message}`)
    await loadAlerts()
  }, [loadAlerts])

  const removeAlert = useCallback(async (id) => {
    const { error: e } = await supabase.from('alerts').delete().eq('id', id)
    if (e) return showError(new Error(`Couldn't lift the alert: ${e.message}`))
    setAlerts((as) => as.filter((a) => a.id !== id))
  }, [showError])

  const addClosure = useCallback(async (c) => {
    const { error: e } = await supabase.from('closures').insert({ road: c.road, place: c.place, status: c.status, note: c.note, x: c.x, y: c.y })
    if (e) throw new Error(`Couldn't add the closure: ${e.message}`)
    await loadClosures()
  }, [loadClosures])

  const updateClosure = useCallback(async (id, patch) => {
    setClosures((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)))
    const { error: e } = await supabase.from('closures').update(patch).eq('id', id)
    if (e) { showError(new Error(`Couldn't update the closure: ${e.message}`)); loadClosures().catch(showError) }
  }, [loadClosures, showError])

  const removeClosure = useCallback(async (id) => {
    const { error: e } = await supabase.from('closures').delete().eq('id', id)
    if (e) return showError(new Error(`Couldn't reopen the road: ${e.message}`))
    setClosures((cs) => cs.filter((c) => c.id !== id))
  }, [showError])

  // ---- users & settings ---------------------------------------------------
  const setUserRole = useCallback(async (id, role) => {
    const { error: e } = await supabase.from('profiles').update({ role }).eq('id', id)
    if (e) return showError(new Error(`Couldn't change the role: ${e.message}`))
    loadProfiles().catch(showError)
  }, [loadProfiles, showError])

  const updateSettings = useCallback((patch) => {
    setSettings((s) => {
      const next = { ...s, ...patch }
      try { writeJSON(SETTINGS_KEY, next) } catch { /* ignore */ }
      return next
    })
  }, [])

  // ---- notifications ------------------------------------------------------
  const unreadCount = useMemo(() => notifications.filter((n) => !n.readBy.length).length, [notifications])

  const markRead = useCallback(async (ids) => {
    const list = (Array.isArray(ids) ? ids : [ids]).filter((id) => notifications.find((n) => n.id === id && !n.readBy.length))
    if (!list.length || !uid) return
    setNotifications((ns) => ns.map((n) => (list.includes(n.id) ? { ...n, readBy: [uid] } : n)))
    const { error: e } = await supabase.from('notifications').update({ read_at: new Date().toISOString() }).in('id', list)
    if (e) showError(e)
  }, [notifications, uid, showError])

  const markAllRead = useCallback(() => markRead(notifications.map((n) => n.id)), [markRead, notifications])

  const value = useMemo(() => ({
    configured: isConfigured, ready: authReady,
    reports, alerts, closures, users: profiles, settings, error, clearError: () => setError(null),
    user: profile, isAdmin,
    userName: (id) => profiles.find((u) => u.id === id)?.name ?? (id === uid ? profile?.name : 'Resident'),
    login, register, logout,
    submitReport, setReportStatus, deleteReport,
    postAlert, removeAlert, addClosure, updateClosure, removeClosure,
    setUserRole, updateSettings,
    myNotifications: notifications, unreadCount, markRead, markAllRead,
    session,
  }), [authReady, reports, alerts, closures, profiles, settings, error, profile, isAdmin, uid, login, register, logout, submitReport, setReportStatus, deleteReport, postAlert, removeAlert, addClosure, updateClosure, removeClosure, setUserRole, updateSettings, notifications, unreadCount, markRead, markAllRead, session])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
