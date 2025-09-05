import React, { useState, useEffect } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { ArrowLeftCircleIcon, Users, Building2 } from 'lucide-react';

export default function Login() {
  const [loginType, setLoginType] = useState<'staff' | 'partner'>('staff');
  const [email, setEmail] = useState('manager@farmanesia.com');
  const [password, setPassword] = useState('manager123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { data: session, status } = useSession();

  // Update form values when login type changes
  useEffect(() => {
    if (loginType === 'staff') {
      setEmail('manager@farmanesia.com');
      setPassword('manager123');
    } else {
      setEmail('owner@apotek-sehat.com');
      setPassword('owner123');
    }
    setError('');
  }, [loginType]);

  // Redirect jika sudah login
  if (session) {
    // Redirect berdasarkan role
    if (session.user?.role === 'ADMIN') {
      router.push('/admin/dashboard');
    } else if (session.user?.role === 'MANAGER') {
      router.push('/dashboard');
    } else if (session.user?.role === 'PHARMACIST') {
      router.push('/inventory/master');
    } else if (session.user?.role === 'CASHIER') {
      router.push('/pos/kasir');
    } else if (session.user?.role === 'DOCTOR' || session.user?.role === 'NURSE') {
      router.push('/clinic');
    } else if (session.user?.role === 'OWNER' || session.user?.role === 'PARTNER') {
      router.push('/partner/dashboard');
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

      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className='container relative h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0'>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "absolute right-4 top-4 md:right-8 md:top-8 text-[#e05e46] font-poppins text-[13px]"
            )}
          >
            <ArrowLeftCircleIcon className='w-4 h-4 mr-2' /> Beranda
          </Link>
          
          {/* Left side - Image/Slider */}
          <div className="relative hidden h-full flex-col bg-muted text-white lg:flex overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-red-600/90 via-red-500/85 to-orange-500/90" />
            <div className="relative z-10 flex items-center text-lg font-medium p-8">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10">
                  <Image
                    src="/icons/analytics.png"
                    alt="Farmanesia Logo"
                    fill
                    className="object-contain drop-shadow-lg"
                  />
                </div>
                <span className="font-bold text-xl">FARMANESIA</span>
              </div>
            </div>
            
            <div className="relative z-10 mt-10 flex-1 flex flex-col items-center justify-center p-8">
              <div className="w-full max-w-sm">
                <div className="bg-white/10 backdrop-blur-sm p-6 rounded-lg border border-white/20 shadow-xl">
                  <h3 className="text-xl font-bold mb-5">Demo Accounts</h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold mb-2 text-orange-200">Staff Login</h4>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span>Admin:</span>
                          <span>admin@farmanesia.com / admin123</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Dokter:</span>
                          <span>dokter@farmanesia.com / dokter123</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Apoteker:</span>
                          <span>apoteker@farmanesia.com / apoteker123</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Kasir:</span>
                          <span>kasir@farmanesia.com / kasir123</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Manager:</span>
                          <span>manager@farmanesia.com / manager123</span>
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-white/20 pt-3">
                      <h4 className="text-sm font-semibold mb-2 text-orange-200">Partner Login</h4>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span>Owner:</span>
                          <span>owner@apotek-sehat.com / owner123</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Partner:</span>
                          <span>partner@kimiafarma.com / partner123</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="relative z-10 p-8">
              <blockquote className="space-y-2">
                <p className="text-lg">
                  "Sistem manajemen apotek dan klinik terpadu untuk meningkatkan efisiensi operasional."
                </p>
                <footer className="text-sm font-medium text-orange-200">FARMANESIA-EVO</footer>
              </blockquote>
            </div>
          </div>
          
          <div className="lg:p-8">
            <div className='mx-auto flex w-full flex-col justify-center space-y-6 lg:max-w-lg'>
              <div>
                <CardHeader className="space-y-1">
                  <div className="flex justify-center mb-3">
                    <div className="relative w-12 h-12">
                      <Image
                        src="/images/farmanesia.png"
                        alt="Farmanesia Logo"
                        fill
                        className="object-contain filter drop-shadow-lg"
                      />
                    </div>
                  </div>
                  <CardTitle className="text-2xl text-center font-poppins">
                    Farmanesia
                  </CardTitle>
                  <CardDescription className="text-center font-poppins text-[13px]">
                    Sistem Manajemen Farmasi & Klinik Terpadu
                  </CardDescription>
                </CardHeader>
              </div>

              <div className="w-[80%] mx-auto"> {/* bg-white p-8 rounded-lg shadow-md */}
                
                {/* Login Type Tabs */}
                <div className="mb-6">
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => setLoginType('staff')}
                      className={cn(
                        "flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200",
                        loginType === 'staff'
                          ? "bg-white text-red-600 shadow-sm"
                          : "text-gray-600 hover:text-gray-900"
                      )}
                    >
                      <Users className="w-4 h-4" />
                      Staff Login
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoginType('partner')}
                      className={cn(
                        "flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200",
                        loginType === 'partner'
                          ? "bg-white text-red-600 shadow-sm"
                          : "text-gray-600 hover:text-gray-900"
                      )}
                    >
                      <Building2 className="w-4 h-4" />
                      Partner Login
                    </button>
                  </div>
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 font-poppins text-[12px]">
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
                        className="appearance-none block w-full px-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 text-[12px] font-poppins"
                        placeholder="Masukkan email"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 font-poppins text-[12px]">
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
                        className="appearance-none block w-full px-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 text-[12px] font-poppins"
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
                      className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed font-poppins"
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
                      <span className="px-2 bg-white text-gray-500 font-poppins text-[13px]">
                        Demo User
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 text-sm text-gray-600">
                    {loginType === 'staff' ? (
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p><strong>Email:</strong> manager@farmanesia.com</p>
                          <p><strong>Password:</strong> manager123</p>
                        </div>
                        <div>
                          <p><strong>Email:</strong> admin@farmanesia.com</p>
                          <p><strong>Password:</strong> admin123</p>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p><strong>Email:</strong> owner@apotek-sehat.com</p>
                        <p><strong>Password:</strong> owner123</p>
                        <p className="text-xs text-gray-500 mt-2">Akun demo untuk pemilik apotek</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-center text-xs text-gray-500" suppressHydrationWarning>
                &copy; {new Date().getFullYear()} FARMANESIA-EVO. All rights reserved.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
