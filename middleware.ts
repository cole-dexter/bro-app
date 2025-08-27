import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get authentication cookies
  const authSession = request.cookies.get('auth-session');
  const userInfo = request.cookies.get('user-info');
  
  // Check if user is authenticated
  const isAuthenticated = authSession && userInfo;
  
  // Protected routes
  if (pathname.startsWith('/protected')) {
    if (!isAuthenticated) {
      // Redirect to login if not authenticated
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }
  
  // Auth pages - redirect if already authenticated
  if (isAuthenticated && (pathname === '/login' || pathname === '/register' || pathname === '/verify-email')) {
    return NextResponse.redirect(new URL('/protected', request.url));
  }
  
  // Home page - redirect authenticated users to dashboard
  if (isAuthenticated && pathname === '/') {
    return NextResponse.redirect(new URL('/protected', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/protected/:path*',
    '/login',
    '/register', 
    '/verify-email'
  ],
};
