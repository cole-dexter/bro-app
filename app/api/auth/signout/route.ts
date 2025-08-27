import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies();
    
    // Clear authentication cookies
    cookieStore.delete('auth-session');
    cookieStore.delete('user-info');
    
    // Redirect to home page with 303 See Other status
    // This ensures the redirect happens server-side and is more secure
    return NextResponse.redirect(new URL('/', request.url), 303);
    
  } catch (error) {
    console.error('Logout error:', error);
    // Even if there's an error, try to redirect to home page
    return NextResponse.redirect(new URL('/', request.url), 303);
  }
}
