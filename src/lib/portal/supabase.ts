/** Supabase sign-in for the client portal is available once the project keys are set. */
export function portalAuthConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
}

export const supabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL!
export const supabaseAnonKey = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
