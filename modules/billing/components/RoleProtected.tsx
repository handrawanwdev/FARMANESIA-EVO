import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RoleProtectedProps {
  children: React.ReactNode;
  requiredPermissions: string[];
  fallback?: React.ReactNode;
}

/**
 * Higher Order Component untuk membatasi akses ke halaman atau komponen berdasarkan izin pengguna
 * @param children Komponen yang ingin dilindungi
 * @param requiredPermissions Array string yang berisi izin yang dibutuhkan, contoh: ['billing.view']
 * @param fallback Komponen yang akan ditampilkan jika pengguna tidak memiliki izin
 */
export function RoleProtected({ 
  children, 
  requiredPermissions, 
  fallback 
}: RoleProtectedProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function checkPermissions() {
      setLoading(true);
      try {
        if (status === 'loading') return;

        // Jika tidak ada sesi, pengguna tidak memiliki izin
        if (!session) {
          setHasPermission(false);
          return;
        }

        // Super Admin selalu memiliki akses ke semua fitur
        if (session.user?.role === 'Super Admin') {
          setHasPermission(true);
          return;
        }

        // Cek izin pengguna dengan API call
        const response = await fetch('/api/auth/check-permissions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            permissions: requiredPermissions,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setHasPermission(data.hasPermission);
        } else {
          console.error('Error checking permissions:', response.statusText);
          setHasPermission(false);
        }
      } catch (error) {
        console.error('Failed to check permissions:', error);
        setHasPermission(false);
      } finally {
        setLoading(false);
      }
    }

    checkPermissions();
  }, [requiredPermissions, session, status]);

  // Fallback default jika pengguna tidak memiliki izin
  const defaultFallback = (
    <div className="p-6">
      <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-800">
        <AlertCircle className="h-4 w-4 text-red-600" />
        <AlertTitle className="text-red-700">Akses Ditolak</AlertTitle>
        <AlertDescription className="text-red-700">
          Anda tidak memiliki izin untuk mengakses halaman ini. Silakan hubungi administrator untuk mendapatkan akses.
        </AlertDescription>
      </Alert>
      <div className="mt-4 flex gap-2">
        <Button
          variant="outline"
          onClick={() => router.push('/')}
          className="border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          Kembali ke Dashboard
        </Button>
        <Button
          variant="default"
          onClick={() => router.push('/settings/roles')}
          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
        >
          Pengaturan Peran
        </Button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (!hasPermission) {
    return fallback || defaultFallback;
  }

  return <>{children}</>;
}

/**
 * HOC yang dapat dibungkus ke komponen untuk melindungi halaman berdasarkan peran
 * @param Component Komponen yang akan dilindungi
 * @param requiredPermissions Array string yang berisi izin yang dibutuhkan
 */
export function withRoleProtection(
  Component: React.ComponentType<any>,
  requiredPermissions: string[]
) {
  return function ProtectedComponent(props: any) {
    return (
      <RoleProtected requiredPermissions={requiredPermissions}>
        <Component {...props} />
      </RoleProtected>
    );
  };
}
