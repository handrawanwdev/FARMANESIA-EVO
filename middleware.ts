import { NextRequest, NextResponse } from 'next/server';
import { getRedirectPathByRole, UserRole } from './middleware/auth';
import { getToken } from 'next-auth/jwt';

/**
 * Next.js middleware for handling role-based redirects and partner authentication
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  
  // Get JWT token for authentication
  const token = await getToken({ 
    req, 
    secret: process.env.JWT_SECRET || "FARMANESIA-EVO-SECRET-KEY" 
  });

  // Handle partner routes
  if (pathname.startsWith('/partner')) {
    // Allow access to partner login page
    if (pathname === '/partner/login') {
      // Redirect to dashboard if already logged in as partner
      if (token?.role === 'OWNER' || token?.role === 'PARTNER') {
        return NextResponse.redirect(new URL('/partner/dashboard', req.url));
      }
      return NextResponse.next();
    }

    // For other partner routes, check authentication and role
    if (!token) {
      return NextResponse.redirect(new URL('/partner/login', req.url));
    }

    // Check if user has partner/owner role
    if (token.role !== 'OWNER' && token.role !== 'PARTNER') {
      return NextResponse.redirect(new URL('/auth/login', req.url));
    }
  }

  // Apply redirects based on specific paths and roles
  if (pathname === '/dashboard' && token?.role) {
    // Allow ADMIN, SUPER_ADMIN, OWNER, PARTNER, and MANAGER to access business intelligence dashboard
    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'OWNER', 'PARTNER', 'MANAGER'];
    
    if (!allowedRoles.includes(token.role as string)) {
      const redirectPath = getRedirectPathByRole(token.role as UserRole);
      return NextResponse.redirect(new URL(redirectPath, req.url));
    }
  }
  
  if (pathname === '/pos' && token?.role === 'CASHIER') {
    return NextResponse.redirect(new URL('/pos/kasir', req.url));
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
    '/pos/:path*',
    '/inventory',
    '/inventory/:path*',
    '/purchasing',
    '/purchasing/:path*',
    '/finance',
    '/finance/:path*',
    '/admin',
    '/admin/dashboard',
    '/partner-admin',
    '/partner-admin/dashboard',
    '/partner/:path*',
    '/approvals',
    '/approvals/:path*',
    '/clinic',
    '/clinic/:path*',
  ],
};
