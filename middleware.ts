import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from 'app/auth';

const protectedPaths = ['/protected', '/send-bro', '/search-friends'];
const LEGACY_COOKIES = ['auth-session', 'user-info'] as const;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);
  const payload = sessionCookie?.value
    ? await verifySessionToken(sessionCookie.value)
    : null;
  const isAuthenticated = payload !== null;

  const hasLegacyCookies = LEGACY_COOKIES.some((name) => request.cookies.has(name));
  const hasInvalidSession = Boolean(sessionCookie?.value) && !isAuthenticated;

  const isProtectedRoute =
    protectedPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`)) ||
    pathname === '/profile';

  const attachCookieCleanup = (response: NextResponse) => {
    if (hasLegacyCookies) {
      for (const name of LEGACY_COOKIES) {
        response.cookies.delete(name);
      }
    }
    if (hasInvalidSession) {
      response.cookies.delete(SESSION_COOKIE_NAME);
    }
    return response;
  };

  // Only guard protected routes in middleware; authenticated redirects from
  // /login, /register, /verify-email, and / are handled by server pages after
  // full DB verification, making redirect loops impossible.
  if (isProtectedRoute && !isAuthenticated) {
    return attachCookieCleanup(NextResponse.redirect(new URL('/login', request.url)));
  }

  return attachCookieCleanup(NextResponse.next());
}

export const config = {
  matcher: [
    '/',
    '/protected/:path*',
    '/send-bro',
    '/search-friends',
    '/profile',
    '/login',
    '/register',
    '/verify-email',
  ],
};
