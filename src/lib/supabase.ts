import { createClient, type SupabaseClient } from "@supabase/supabase-js";
let singleton: SupabaseClient | null = null;
export function configured() { return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY); }
export function supabase(): SupabaseClient {
  if (!configured()) throw new Error("Supabase is not configured");
  if (!singleton) singleton = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  return singleton;
}
