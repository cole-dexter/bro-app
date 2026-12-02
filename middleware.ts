import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedPaths = ['/protected', '/send-bro', '/search-friends'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const authSession = request.cookies.get('auth-session');
  const userInfo = request.cookies.get('user-info');
  const isAuthenticated = Boolean(authSession && userInfo);

  const isProtectedRoute =
    protectedPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`)) ||
    pathname === '/profile';

  if (isProtectedRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (
    isAuthenticated &&
    (pathname === '/login' || pathname === '/register' || pathname === '/verify-email')
  ) {
    return NextResponse.redirect(new URL('/protected', request.url));
  }

  if (isAuthenticated && pathname === '/') {
    return NextResponse.redirect(new URL('/protected', request.url));
  }

  return NextResponse.next();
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
