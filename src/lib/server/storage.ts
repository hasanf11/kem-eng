import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let admin: SupabaseClient | null = null

export function storageConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
}

export function uploadsBucket() {
  return process.env.SUPABASE_UPLOADS_BUCKET || 'uploads'
}

/** Server-only Supabase client with the service role. Never send it to the browser. */
export function supabaseAdmin(): SupabaseClient | null {
  if (!storageConfigured()) return null
  if (!admin) {
    admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return admin
}

/** Temporary download link for a private file. */
export async function signedDownloadUrl(path: string, expiresInSeconds = 60 * 60 * 24 * 7, downloadName?: string) {
  const client = supabaseAdmin()
  if (!client) return null
  const { data, error } = await client.storage.from(uploadsBucket()).createSignedUrl(path, expiresInSeconds, downloadName ? { download: downloadName } : undefined)
  if (error) return null
  return data.signedUrl
}
