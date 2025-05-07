import React, { useState } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const { data: session, status } = useSession();
  
  // Redirect jika sudah login
  if (session) {
    // Redirect berdasarkan role
    if (session.user?.role === 'ADMIN') {
      router.push('/partner-admin/dashboard');
    } else if (session.user?.role === 'MANAGER') {
      router.push('/admin/dashboard');
    } else if (session.user?.role === 'PHARMACIST') {
      router.push('/inventory');
    } else if (session.user?.role === 'CASHIER') {
      router.push('/pos/kasir');
    } else if (session.user?.role === 'DOCTOR' || session.user?.role === 'NURSE') {
      router.push('/clinic');
    } else {
      router.push('/dashboard');
    }
    return null;
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Email dan password harus diisi');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      const result = await signIn('credentials', {
        redirect: false,
        email,
        password
      });
      
      if (result?.error) {
        setError('Email atau password tidak valid');
      }
      
      // Jika tidak ada error, NextAuth akan meng-handle redirect di _app.tsx
    } catch (err) {
      setError('Terjadi kesalahan sistem. Silakan coba lagi.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <>
      <Head>
        <title>Login | FARMANESIA-EVO</title>
      </Head>
      
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              FARMANESIA-EVO
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Sistem Manajemen Farmasi & Klinik Terpadu
            </p>
          </div>
          
          <div className="bg-white p-8 rounded-lg shadow-md">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <div className="mt-1">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                    placeholder="Masukkan email"
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <div className="mt-1">
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                    placeholder="Masukkan password"
                  />
                </div>
              </div>
              
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                  {error}
                </div>
              )}
              
              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Sedang Masuk...
                    </>
                  ) : (
                    'Masuk'
                  )}
                </button>
              </div>
            </form>
            
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">
                    Demo User
                  </span>
                </div>
              </div>
              
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-gray-600">
                <div>
                  <p><strong>Email:</strong> admin@farmanesia.com</p>
                  <p><strong>Password:</strong> admin123</p>
                </div>
                <div>
                  <p><strong>Email:</strong> dokter@farmanesia.com</p>
                  <p><strong>Password:</strong> dokter123</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-center text-xs text-gray-500">
            &copy; {new Date().getFullYear()} FARMANESIA-EVO. All rights reserved.
          </div>
        </div>
      </div>
    </>
  );
}
