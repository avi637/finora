import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublishableKey, getSupabaseUrl } from "./config";

/**
 * Supabase client for Server Components, Server Actions, and the route
 * handler (Architecture.md §5). Session cookies are read/written via
 * `next/headers` — because Cache Components is on, callers outside Server
 * Actions must sit inside a `<Suspense>` boundary.
 *
 * `import 'server-only'` is a build-time guard: importing this file from a
 * client component fails the build, so the session can never leak (Rules.md §14).
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(getSupabaseUrl(), getSupabasePublishableKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch (error) {
          // Writing cookies only works inside Server Actions and Route
          // Handlers. In a plain Server Component the session cookie is
          // already correct, so there is nothing to persist — but any other
          // failure must surface instead of being swallowed (Rules.md R7).
          const message = error instanceof Error ? error.message : String(error);
          if (!message.includes("Cookies can only be modified")) {
            throw error;
          }
        }
      },
    },
  });
}
