import React, { useState } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import { Eye, EyeOff, ArrowLeft, Building2, Shield } from 'lucide-react';

export default function PartnerLogin() {
  const [formData, setFormData] = useState({
    email: 'owner@apotek-sehat.com',
    password: 'owner123'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        setError('Email atau password tidak valid');
      } else {
        // Check if user is a partner/owner
        const session = await getSession();
        if (session?.user?.role === 'OWNER' || session?.user?.role === 'PARTNER') {
          router.push('/partner/dashboard');
        } else {
          setError('Akses ini khusus untuk pemilik apotek');
        }
      }
    } catch (error) {
      setError('Terjadi kesalahan saat login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="container relative h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
        {/* Back to home button */}
        <Link 
          href="/"
          className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground px-4 py-3 absolute right-4 top-4 md:right-8 md:top-8 text-[#e05e46] font-poppins text-[13px]"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Beranda
        </Link>

        {/* Left side - Branding */}
        <div className="relative hidden h-full flex-col bg-muted text-white lg:flex overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-red-600/90 via-red-500/85 to-orange-500/90"></div>
          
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
                <div className="flex items-center gap-3 mb-4">
                  <Building2 className="w-6 h-6" />
                  <h3 className="text-xl font-bold">Akses Partner</h3>
                </div>
                <p className="text-sm text-white/90 mb-4">
                  Portal khusus untuk pemilik apotek dan partner bisnis
                </p>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    <span>Dashboard manajemen apotek</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    <span>Kontrol penuh atas bisnis Anda</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 p-8">
            <blockquote className="space-y-2">
              <p className="text-lg">&quot;Portal khusus untuk mengelola apotek Anda dengan kontrol penuh.&quot;</p>
              <footer className="text-sm font-medium text-orange-200">FARMANESIA Partner Portal</footer>
            </blockquote>
          </div>
        </div>

        {/* Right side - Login form */}
        <div className="lg:p-8">
          <div className="mx-auto flex w-full flex-col justify-center space-y-6 lg:max-w-lg">
            <div>
              <div className="flex flex-col p-6 space-y-1">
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
                <h3 className="font-semibold tracking-tight text-2xl text-center font-poppins">
                  Partner Login
                </h3>
                <p className="text-muted-foreground text-center font-poppins text-[13px]">
                  Akses khusus untuk pemilik apotek
                </p>
              </div>
            </div>

            <div className="w-[80%] mx-auto">
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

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
                      className="appearance-none block w-full px-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 text-[12px] font-poppins"
                      placeholder="Masukkan email"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 font-poppins text-[12px]">
                    Password
                  </label>
                  <div className="mt-1 relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      className="appearance-none block w-full px-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 text-[12px] font-poppins pr-10"
                      placeholder="Masukkan password"
                      value={formData.password}
                      onChange={handleInputChange}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed font-poppins"
                  >
                    {isLoading ? 'Memproses...' : 'Masuk sebagai Partner'}
                  </button>
                </div>
              </form>

              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500 font-poppins text-[13px]">
                      Demo Partner Account
                    </span>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">
                    <p><strong>Email:</strong> owner@apotek-sehat.com</p>
                    <p><strong>Password:</strong> owner123</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Akun demo untuk pemilik apotek
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center text-xs text-gray-500">
              © 2025 FARMANESIA-EVO. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
