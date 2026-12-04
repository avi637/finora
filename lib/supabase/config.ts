/**
 * Supabase project settings, read from environment variables.
 *
 * These two values are intentionally public (NEXT_PUBLIC_*): the publishable
 * key is designed to be shipped to the browser — real security comes from RLS
 * (Rules.md §12), not from hiding this key. Server-only secrets (AI keys) live
 * elsewhere and never pass through this file (Rules.md §14).
 *
 * Accepts both modern (`_PUBLISHABLE_KEY`) and classic (`_ANON_KEY`) names so
 * the app works with either Supabase key naming scheme.
 */

function requireEnv(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name];
    if (value) return value;
  }
  throw new Error(
    `Missing Supabase environment variable. Set ${names.join(" or ")} in .env.local ` +
      `(Supabase Dashboard → Project Settings → API).`,
  );
}

export function getSupabaseUrl(): string {
  return requireEnv("NEXT_PUBLIC_SUPABASE_URL");
}

export function getSupabasePublishableKey(): string {
  return requireEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  );
}
