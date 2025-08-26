import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

export default function DevLogin() {
  const router = useRouter();
  const [status, setStatus] = useState('Mengaktifkan bypass autentikasi...');
  const [error, setError] = useState('');

  useEffect(() => {
    const activateBypass = async () => {
      try {
        const response = await fetch('/api/auth/dev-bypass');
        
        if (response.ok) {
          const data = await response.json();
          setStatus('Login bypass berhasil! Mengalihkan...');
          
          // Redirect to inventory page after successful bypass
          setTimeout(() => {
            router.push('/inventory/master');
          }, 1000);
        } else {
          setError('Gagal aktivasi bypass. Pastikan server berjalan dalam mode development.');
        }
      } catch (err) {
        setError('Error saat menghubungi server: ' + (err instanceof Error ? err.message : String(err)));
      }
    };

    activateBypass();
  }, [router]);

  return (
    <>
      <Head>
        <title>Dev Login Bypass | FARMANESIA-EVO</title>
      </Head>
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="max-w-md w-full space-y-8 p-10 bg-white rounded-xl shadow-md">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Development Login Bypass
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              {status}
            </p>
            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 p-4 rounded-md">
                {error}
              </div>
            )}
          </div>
          
          <div className="animate-pulse flex justify-center">
            <div className="h-2 w-24 bg-gradient-to-r from-red-600 to-orange-500 rounded"></div>
          </div>
          
          <div className="text-center text-sm text-gray-500">
            <p>Mode ini hanya untuk lingkungan pengembangan.</p>
            <p className="mt-1">User: admin@farmanesia.com | Role: ADMIN</p>
          </div>
        </div>
      </div>
    </>
  );
}
