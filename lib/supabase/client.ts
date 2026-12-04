import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublishableKey, getSupabaseUrl } from "./config";

/**
 * Supabase client for Client Components (Architecture.md §5) — auth UI only.
 * Never queries data directly: all reads/writes go through the DAL in
 * `lib/supabase/queries.ts` (Rules.md §11).
 */
export function createClient() {
  return createBrowserClient(getSupabaseUrl(), getSupabasePublishableKey());
}
