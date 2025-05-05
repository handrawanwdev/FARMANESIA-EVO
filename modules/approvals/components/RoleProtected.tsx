import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { Loader2 } from 'lucide-react';

interface RoleProtectedProps {
  children: React.ReactNode;
  requiredPermissions?: string[];
  fallback?: React.ReactNode;
}

/**
 * Higher Order Component untuk membatasi akses berdasarkan peran user
 * Digunakan di modul Approvals untuk memastikan hanya user dengan hak akses
 * yang sesuai yang dapat mengakses fitur tertentu
 */
const RoleProtected: React.FC<RoleProtectedProps> = ({
  children,
  requiredPermissions = ['approvals.view'],
  fallback = <div className="p-4 text-center text-gray-500">Anda tidak memiliki akses ke fitur ini</div>,
}) => {
  const { data: session, status } = useSession();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkPermission = async () => {
      if (status === 'loading') return;
      
      if (!session) {
        setHasPermission(false);
        setIsLoading(false);
        return;
      }

      try {
        const response = await axios.post('/api/auth/check-permissions', {
          permissions: requiredPermissions,
        });

        setHasPermission(response.data.hasPermission);
      } catch (error) {
        console.error('Error checking permissions:', error);
        setHasPermission(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkPermission();
  }, [session, status, requiredPermissions]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-red-500" />
        <span className="ml-2 text-gray-600">Memeriksa akses...</span>
      </div>
    );
  }

  if (!hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default RoleProtected;
