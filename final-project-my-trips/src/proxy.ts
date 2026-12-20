import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "skybooker_session";

/**
 * Next.js 16 Proxy (replaces legacy middleware.ts).
 * Runs before routes are rendered to redirect unauthenticated visitors to /login?next=...
 * Note: Every protected page, Server Action, and Route Handler still verifies
 * the signed session and permissions on the server.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSessionCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);

  // Redirect unauthenticated users away from protected /trips routes
  if (pathname.startsWith("/trips") && !hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/trips/:path*"],
};
