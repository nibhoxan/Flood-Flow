import { createClient } from '@supabase/supabase-js'

// Values come from the .env file (local) or from build settings (hosting).
// The anon key is meant to be public: data is protected by the database's Row Level Security rules.
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isConfigured = Boolean(url && anonKey && !url.includes('YOUR-PROJECT'))

export const supabase = isConfigured
  ? createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true } })
  : null

export const PHOTO_BUCKET = 'report-photos'
