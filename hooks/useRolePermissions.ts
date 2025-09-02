import { useAuth } from '@/contexts/AuthContext';
import { useMemo } from 'react';

// Define permission mapping for each role
const ROLE_PERMISSIONS = {
  SUPER_ADMIN: ['all'], // Super admin has all permissions
  ADMIN: ['all'], // Admin has all permissions
  PARTNER: [
    'dashboard.view',
    'inventory.view',
    'pos.view',
    'finance.view',
    'reports.view',
    'approvals.view',
    'approvals.approve',
    'approvals.manage'
  ],
  MANAGER: [
    'dashboard.view',
    'inventory.view',
    'pos.view',
    'finance.view',
    'reports.view',
    'employees.view',
    'approvals.view',
    'approvals.approve'
  ],
  PHARMACIST: [
    'dashboard.view',
    'inventory.view',
    'inventory.edit',
    'prescription.view',
    'prescription.edit',
    'customers.view',
    'approvals.view'
  ],
  CASHIER: [
    'dashboard.view',
    'pos.view',
    'pos.edit',
    'customers.view'
  ],
  KARYAWAN: [
    'dashboard.view',
    'pos.view',
    'customers.view'
  ],
  STAFF: [
    'dashboard.view'
  ],
  FINANCE_STAFF: [
    'dashboard.view',
    'finance.view',
    'finance.edit',
    'reports.view',
    'approvals.view'
  ],
  DOCTOR: [
    'dashboard.view',
    'prescription.view',
    'prescription.edit',
    'customers.view'
  ],
  NURSE: [
    'dashboard.view',
    'customers.view'
  ],
  CLINICIAN: [
    'dashboard.view',
    'customers.view'
  ],
  RECEPTIONIST: [
    'dashboard.view',
    'customers.view'
  ],
  ADMIN_OPERASIONAL: [
    'dashboard.view',
    'inventory.view',
    'pos.view',
    'finance.view',
    'reports.view',
    'approvals.view',
    'approvals.approve'
  ]
};

export const useRolePermissions = () => {
  const { user } = useAuth();

  const userPermissions = useMemo(() => {
    if (!user || !user.role) return [];
    
    const rolePermissions = ROLE_PERMISSIONS[user.role] || [];
    return rolePermissions;
  }, [user]);

  const hasPermission = (resource: string, action: string): boolean => {
    if (!user || !user.role) return false;

    // Super admin and admin have all permissions
    if (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') {
      return true;
    }

    // Check if user has the specific permission
    const permission = `${resource}.${action}`;
    return userPermissions.includes(permission) || userPermissions.includes('all');
  };

  const hasAnyPermission = (permissions: string[]): boolean => {
    return permissions.some(permission => {
      const [resource, action] = permission.split('.');
      return hasPermission(resource, action);
    });
  };

  return {
    hasPermission,
    hasAnyPermission,
    userPermissions,
    userRole: user?.role
  };
};
