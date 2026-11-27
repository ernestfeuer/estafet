// Klien Supabase untuk aplikasi Estafet.
// Hanya publishable key yang dipakai; service_role tidak pernah masuk browser.
// Akses dibatasi oleh policy RLS di supabase/002_rls.sql.

import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const siapSupabase = Boolean(url && key)

export const supabase = siapSupabase
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
