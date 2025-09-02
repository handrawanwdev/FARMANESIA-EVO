import React from 'react';
import { useRolePermissions } from '@/hooks/useRolePermissions';

interface PermissionGateProps {
  resource: string;
  action: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Component that conditionally renders children based on user permissions
 * Uses role-based permission system
 */
export const RolePermissionGate: React.FC<PermissionGateProps> = ({ 
  resource, 
  action, 
  fallback = null, 
  children 
}) => {
  const { hasPermission } = useRolePermissions();

  if (!hasPermission(resource, action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default RolePermissionGate;
