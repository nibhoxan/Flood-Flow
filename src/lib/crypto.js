// DEMO ONLY: passwords are hashed in the browser so they are not stored as plain text,
// but this is not real security. Replace with a proper backend auth service before launch.
export async function hashPassword(email, password) {
  const data = new TextEncoder().encode(`floodflow:${email.trim().toLowerCase()}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const newId = (prefix) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
