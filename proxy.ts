import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/config";

/**
 * Optimistic auth redirects (Architecture.md §7, Rules.md §3).
 *
 * This is a convenience layer only — it bounces visitors *before* a page
 * render based on the session cookie. It is NOT the security boundary: every
 * Server Action and the app layout still verify the session server-side with
 * `getCurrentUser()`.
 *
 * Next.js 16: middleware.ts was renamed to proxy.ts.
 */
export async function proxy(request: NextRequest) {
  // The response object we eventually return; Supabase writes session cookies
  // onto it when the token is refreshed below.
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    getSupabaseUrl(),
    getSupabasePublishableKey(),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Refreshes the session cookie when the access token has expired —
  // this is why the Supabase client is created here at all.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isAuthPage = path === "/login" || path === "/signup";
  // Password-recovery pages: reachable while signed out (the email link
  // lands here before a session exists) and never bounced when a session
  // appears mid-reset — /login and /signup keep their redirect rules.
  const isRecoveryPage =
    path === "/forgot-password" || path === "/reset-password";
  const isApiRoute = path.startsWith("/api");

  // Signed out → login (API routes handle their own 401 JSON instead).
  if (!user && !isAuthPage && !isRecoveryPage && !isApiRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Signed in → away from the auth pages.
  if (user && isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  // Skip Next.js internals and static assets so they are never redirected.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)",
  ],
};
