import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

// Define user roles
export type UserRole = 'ADMIN' | 'MANAGER' | 'PHARMACIST' | 'CASHIER' | 'STAFF';

// Define role-based redirect paths
export const roleRedirectPaths: Record<UserRole, string> = {
  ADMIN: '/partner-admin/dashboard',
  MANAGER: '/partner-admin/dashboard',
  PHARMACIST: '/inventory',
  CASHIER: '/pos/kasir',
  STAFF: '/dashboard'
};

// Module access permissions by role
export const moduleAccess: Record<UserRole, string[]> = {
  ADMIN: ['dashboard', 'admin', 'admins', 'inventory', 'pos', 'reports', 'settings', 'customers'],
  MANAGER: ['dashboard', 'admin', 'inventory', 'pos', 'reports', 'settings', 'customers'],
  PHARMACIST: ['inventory', 'reports'],
  CASHIER: ['pos', 'pos/kasir'],
  STAFF: ['dashboard']
};

// Mock user authentication - In production, this would be replaced with actual auth logic
const mockAuth = {
  isAuthenticated: true,
  role: 'CASHIER' as UserRole,
  // Function to simulate getting user data
  getUserData: () => {
    return {
      isAuthenticated: mockAuth.isAuthenticated,
      role: mockAuth.role
    };
  }
};

export default function useRoleAccess() {
  const router = useRouter();
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check user authentication and role
  useEffect(() => {
    // In production, this would be an API call to check user auth status
    const checkAuth = async () => {
      try {
        // Simulate a delay like a real API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Get user data
        const userData = mockAuth.getUserData();
        
        setIsAuthenticated(userData.isAuthenticated);
        setUserRole(userData.role);
        setIsLoading(false);
      } catch (error) {
        console.error('Error checking authentication:', error);
        setIsAuthenticated(false);
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Check if user has access to current path
  const hasAccessToPath = (path: string): boolean => {
    if (!userRole) return false;
    
    // Super Admin has access to everything
    if (userRole === 'ADMIN') return true;
    
    // Check if the path starts with any of the allowed modules for the user's role
    return moduleAccess[userRole].some(module => 
      path === `/${module}` || path.startsWith(`/${module}/`)
    );
  };

  // Handle redirection based on role
  const redirectToRoleDashboard = () => {
    if (!userRole) return;
    router.push(roleRedirectPaths[userRole]);
  };

  return {
    userRole,
    isAuthenticated,
    isLoading,
    hasAccessToPath,
    redirectToRoleDashboard
  };
}
