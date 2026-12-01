// Safe localStorage helpers. Storage can be missing (private mode) or full.
export function readJSON(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

// Returns true when written, false when storage is unavailable.
// Throws a StorageFullError when the browser quota is exceeded.
export class StorageFullError extends Error {}

export function writeJSON(key, value) {
  let raw
  try {
    raw = JSON.stringify(value)
    if (window.localStorage.getItem(key) === raw) return true
    window.localStorage.setItem(key, raw)
    return true
  } catch (err) {
    if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
      throw new StorageFullError('Browser storage is full. Remove some demo reports with photos, or reset the demo data in Admin › Settings.')
    }
    return false
  }
}

export function removeKey(key) {
  try { window.localStorage.removeItem(key) } catch { /* ignore */ }
}

// Per-tab session, so an admin and a resident can be signed in side by side in two tabs.
export function readSession(key) {
  try { return JSON.parse(window.sessionStorage.getItem(key) ?? 'null') } catch { return null }
}
export function writeSession(key, value) {
  try {
    if (value == null) window.sessionStorage.removeItem(key)
    else window.sessionStorage.setItem(key, JSON.stringify(value))
  } catch { /* ignore */ }
}
