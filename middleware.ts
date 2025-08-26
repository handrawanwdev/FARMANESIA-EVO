import { NextRequest, NextResponse } from 'next/server';
import { getRedirectPathByRole, UserRole } from './middleware/auth';

/**
 * Next.js middleware for handling role-based redirects
 * This will run on every request and redirect users to their appropriate
 * role-specific paths when they visit general URLs
 */
export function middleware(req: NextRequest) {
  // DEVELOPMENT MODE: Completely bypass authentication
  // This is for development purposes only and should be removed in production
  if (process.env.NODE_ENV === 'development') {
    return NextResponse.next();
  }

  // Get the pathname from the URL
  const { pathname } = req.nextUrl;

  // Get the user information from the request cookie or JWT
  // In a real application, decode the JWT token here
  let userRole: UserRole | null = null;
  
  // For testing/mocking purposes: parse role from cookies
  const authCookie = req.cookies.get('farmanesia_auth')?.value;
  if (authCookie) {
    try {
      const userData = JSON.parse(authCookie);
      // Type assertion to ensure we get a valid UserRole
      userRole = userData.role as UserRole;
    } catch (error) {
      console.error('Error parsing auth cookie:', error);
    }
  }
  
  // Apply redirects based on specific paths and roles
  if (pathname === '/dashboard' && userRole) {
    const redirectPath = getRedirectPathByRole(userRole);
    if (redirectPath !== '/dashboard') {
      return NextResponse.redirect(new URL(redirectPath, req.url));
    }
  }
  
  if (pathname === '/pos' && userRole === 'CASHIER') {
    return NextResponse.redirect(new URL('/pos/kasir', req.url));
  }
  
  if (userRole === 'ADMIN' && !req.nextUrl.pathname.startsWith('/partner-admin')) {
    return NextResponse.redirect(new URL('/partner-admin/dashboard', req.url));
  }
  
  // Continue with the request if no redirects are needed
  return NextResponse.next();
}

/**
 * Configure which paths the middleware should run on
 */
export const config = {
  matcher: [
    // Apply middleware to these paths
    '/dashboard',
    '/pos',
    '/admin',
    '/admin/dashboard',
    '/partner-admin',
    '/partner-admin/dashboard',
  ],
};
