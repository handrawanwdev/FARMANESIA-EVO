import { NextRequest, NextResponse } from 'next/server';

// Role types
export type UserRole = 'ADMIN' | 'MANAGER' | 'PHARMACIST' | 'CASHIER' | 'STAFF' | 'FINANCE_STAFF' | 'DOCTOR' | 'NURSE' | 'CLINICIAN' | 'RECEPTIONIST' | 'SUPER_ADMIN' | 'ADMIN_OPERASIONAL' | 'OWNER' | 'PARTNER';

// User object with role
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  branchId?: string;
  permissions?: string[];
  tenantId?: string;
}

// Mock user database - in real app, this would be fetched from a database
const MOCK_USERS: { [key: string]: User } = {
  'admin@farmanesia.com': {
    id: 'user-1',
    name: 'Super Admin',
    email: 'admin@farmanesia.com',
    role: 'ADMIN' as UserRole,
    permissions: ['*']
  },
  'manager@farmanesia.com': {
    id: 'user-2',
    name: 'Branch Manager',
    email: 'manager@farmanesia.com',
    role: 'MANAGER' as UserRole,
    branchId: 'BR-001',
    permissions: ['finance.view', 'finance.edit', 'inventory.view']
  },
  'pharmacist@farmanesia.com': {
    id: 'user-3',
    name: 'Pharmacist',
    email: 'pharmacist@farmanesia.com',
    role: 'PHARMACIST' as UserRole,
    branchId: 'BR-001',
    permissions: ['inventory.view', 'inventory.edit']
  },
  'cashier@farmanesia.com': {
    id: 'user-4',
    name: 'Cashier',
    email: 'cashier@farmanesia.com',
    role: 'CASHIER' as UserRole,
    branchId: 'BR-001',
    permissions: ['pos.view', 'pos.edit']
  }
};

/**
 * Check if user has permission for the given action
 */
export function hasPermission(user: User, permission: string): boolean {
  if (!user || !user.permissions) return false;
  
  // Admin has all permissions
  if (user.role === 'ADMIN' || user.permissions.includes('*')) return true;
  
  return user.permissions.includes(permission);
}

/**
 * Get redirect path based on user role
 */
export function getRedirectPathByRole(role: UserRole): string {
  console.log("Ini getRedirectPathByRole: ", role);

  switch (role) {
    case 'ADMIN':
      return '/admins/dashboard';
    case 'MANAGER':
      return '/dashboard'; // Manager can access main dashboard with all modules
    case 'PHARMACIST':
      return '/inventory';
    case 'CASHIER':
      return '/pos/kasir';
    case 'DOCTOR':
      return '/clinic';
    case 'NURSE':
      return '/clinic';
    case 'CLINICIAN':
      return '/clinic';
    case 'SUPER_ADMIN':
      return '/admins/dashboard';
    case 'ADMIN_OPERASIONAL':
      return '/partner-admin/dashboard';
    case 'OWNER':
    case 'PARTNER':
      return '/partner/dashboard';
    default:
      return '/dashboard';
  }
}

/**
 * Authentication middleware that can be used on server-side or in API routes
 */
export function authMiddleware(req: NextRequest) {
  // In a real app, this would check session cookies or JWT tokens
  // For mock purposes, we'll assume a user is logged in

  // Mock current user - in real app, this would be from a session or token
  const currentUser = MOCK_USERS['admin@farmanesia.com'];
  
  // Check if user exists
  if (!currentUser) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  
  // Check if user is attempting to access a protected route
  const path = req.nextUrl.pathname;
  
  // Finance routes require finance permission
  if (path.startsWith('/finance') && !hasPermission(currentUser, 'finance.view')) {
    return NextResponse.redirect(new URL(getRedirectPathByRole(currentUser.role), req.url));
  }
  
  return NextResponse.next();
}

/**
 * Client-side authentication check
 * To be used in React components
 */
export async function checkAuth(): Promise<User | null> {
  // In a real app, this would make an API call or check localStorage
  // For mock purposes, we'll return a mock user
  return MOCK_USERS['admin@farmanesia.com'];
}

/**
 * Check if user has access to a specific module/page
 */
export function checkAccess(user: User | null, module: string): boolean {
  if (!user) return false;
  
  // Admin has access to everything
  if (user.role === 'ADMIN') return true;
  
  // Check specific module permissions
  switch (module) {
    case 'finance':
      return hasPermission(user, 'finance.view');
    case 'inventory':
      return hasPermission(user, 'inventory.view');
    case 'pos':
      return hasPermission(user, 'pos.view');
    default:
      return false;
  }
}

/**
 * Authenticate user from API request
 * Used in API routes to validate user credentials and retrieve user object
 */
export async function authenticateUser(req: any): Promise<User> {
  // DEVELOPMENT MODE: Always return admin user without checking authentication
  // This is for development purposes only
  if (process.env.NODE_ENV === 'development') {
    return {
      ...MOCK_USERS['admin@farmanesia.com'],
      tenantId: req.headers?.['x-tenant-id'] || req.query?.tenantId || 'default'
    };
  }
  
  // In a real implementation, this would validate JWT, session cookie, or auth header
  // For now, we'll extract user information from headers or query parameters
  // or use a default admin user for testing
  
  const authHeader = req.headers?.authorization;
  const userEmail = req.headers?.['x-user-email'] || req.query?.userEmail;
  
  // Find user by email from mock database
  let user: User | undefined;
  
  if (userEmail && typeof userEmail === 'string' && MOCK_USERS[userEmail]) {
    user = MOCK_USERS[userEmail];
  } else if (authHeader && authHeader.startsWith('Bearer ')) {
    // In a real app, this would validate the token
    // For mock purposes, we're just checking if it exists
    user = MOCK_USERS['admin@farmanesia.com']; // Default to admin for testing
  } else {
    // Default user for testing
    user = MOCK_USERS['admin@farmanesia.com'];
  }
  
  // Add tenant information for multi-tenancy support
  return {
    ...user,
    tenantId: req.headers?.['x-tenant-id'] || req.query?.tenantId || 'default'
  };
}

/**
 * Check if user is authorized for a specific action or role
 * @param user - User object to check
 * @param allowedRoles - Array of roles that are permitted
 * @returns boolean indicating if the user is authorized
 */
export function isAuthorized(user: User, allowedRoles: UserRole[]): boolean {
  // If user doesn't exist, they're not authorized
  if (!user) return false;
  
  // Check if user's role is in the allowed roles array
  return allowedRoles.includes(user.role);
}
