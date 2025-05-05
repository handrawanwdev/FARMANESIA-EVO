import React from 'react';
import { NextPage } from 'next';
import { useSession } from 'next-auth/react';
import NotificationTester from '@/components/tests/NotificationTester';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AuthorizedLayout from '@/components/layout/AuthorizedLayout';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { InfoIcon, ShieldAlertIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

/**
 * Halaman pengujian notifikasi untuk memverifikasi integrasi Billing dengan Finance
 * Memungkinkan developer mengirim notifikasi test dan memeriksa tampilan di dropdown
 */
const NotificationsTestPage: NextPage = () => {
  const { data: session, status } = useSession();
  const loading = status === 'loading';
  const isAdmin = session?.user && (session.user as any).role === 'admin';

  // Proteksi halaman dari pengguna non-admin
  if (!loading && !isAdmin) {
    return (
      <AuthorizedLayout title="Pengujian Notifikasi">
        <div className="p-6">
          <Alert variant="destructive" className="mb-6">
            <ShieldAlertIcon className="h-4 w-4" />
            <AlertTitle>Akses Ditolak</AlertTitle>
            <AlertDescription>
              Halaman ini hanya tersedia untuk administrator sistem.
            </AlertDescription>
          </Alert>
          <Button asChild>
            <Link href="/">Kembali ke Dashboard</Link>
          </Button>
        </div>
      </AuthorizedLayout>
    );
  }

  return (
    <AuthorizedLayout title="Pengujian Notifikasi">
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6 text-red-600">
          Pengujian Notifikasi Sistem
        </h1>

        <Alert className="mb-6 border-red-100 bg-red-50">
          <InfoIcon className="h-4 w-4 text-red-600" />
          <AlertTitle>Mode Pengujian</AlertTitle>
          <AlertDescription>
            Halaman ini digunakan untuk menguji sistem notifikasi, terutama integrasi antara Billing dan Finance. 
            Notifikasi yang dikirim dari halaman ini akan muncul di dropdown notifikasi dan disimpan di database.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <NotificationTester />
          </div>
          
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-700">Petunjuk Pengujian</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-4">
                <div>
                  <h3 className="font-semibold text-red-600">Pengujian Lokal</h3>
                  <p className="text-gray-600">
                    Tombol "Tambah Lokal" akan menambahkan notifikasi secara client-side tanpa menyimpan ke database.
                    Berguna untuk menguji tampilan UI secara cepat.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-red-600">Pengujian API</h3>
                  <p className="text-gray-600">
                    Tombol "Kirim Via API" akan mengirim notifikasi ke server dan menyimpannya di database.
                    Berguna untuk menguji integrasi penuh dengan backend.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-red-600">Pengujian Terminal</h3>
                  <p className="text-gray-600">
                    Untuk pengujian batch, gunakan script:
                  </p>
                  <pre className="bg-gray-100 p-2 rounded text-xs mt-1 overflow-x-auto">
                    node scripts/test-invoice-notification.js
                  </pre>
                  <pre className="bg-gray-100 p-2 rounded text-xs mt-1 overflow-x-auto">
                    node scripts/test-billing-payment-integration.js
                  </pre>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthorizedLayout>
  );
};

export default NotificationsTestPage;
