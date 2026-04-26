// middleware.ts
import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip everything except protected routes for now
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.includes('.') ||
    pathname.startsWith('/favicon')
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get('auth_token')?.value;

  // If accessing protected route without token → login
  if (pathname.startsWith('/patient') || 
      pathname.startsWith('/provider') || 
      pathname.startsWith('/admin') || 
      pathname.startsWith('/dashboard')) {
    
    if (!token) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }
  }

  // If on login page but already has token → go to dashboard
  if (pathname.startsWith('/auth/login') && token) {
    return NextResponse.redirect(new URL('/patient/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/patient/:path*',
    '/provider/:path*',
    '/admin/:path*',
    '/dashboard/:path*',
    '/auth/login',
  ],
};