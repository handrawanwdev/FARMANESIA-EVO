import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';

export async function partnerAuthMiddleware(request: NextRequest) {
  const token = await getToken({ 
    req: request, 
    secret: process.env.JWT_SECRET || "FARMANESIA-EVO-SECRET-KEY" 
  });

  const { pathname } = request.nextUrl;

  // Check if accessing partner routes
  if (pathname.startsWith('/partner')) {
    // Allow access to partner login page
    if (pathname === '/partner/login') {
      // Redirect to dashboard if already logged in as partner
      if (token?.role === 'OWNER' || token?.role === 'PARTNER') {
        return NextResponse.redirect(new URL('/partner/dashboard', request.url));
      }
      return NextResponse.next();
    }

    // For other partner routes, check authentication and role
    if (!token) {
      return NextResponse.redirect(new URL('/partner/login', request.url));
    }

    // Check if user has partner/owner role
    if (token.role !== 'OWNER' && token.role !== 'PARTNER') {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/partner/:path*']
};
