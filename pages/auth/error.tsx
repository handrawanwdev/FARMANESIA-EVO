import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';

const errors: Record<string, string> = {
  default: "Terjadi kesalahan pada autentikasi.",
  configuration: "Terdapat masalah pada konfigurasi server.",
  accessdenied: "Anda tidak memiliki akses ke halaman ini.",
  verification: "Link verifikasi telah digunakan atau tidak valid.",
  signin: "Gagal untuk masuk ke akun.",
  callbackerror: "Terjadi kesalahan saat melakukan autentikasi.",
  sessionrequired: "Anda harus login untuk mengakses halaman ini."
};

export default function ErrorPage() {
  const router = useRouter();
  const [errorType, setErrorType] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("Terjadi kesalahan.");

  useEffect(() => {
    // Ambil error dari query parameter
    const error = router.query.error as string;
    if (error) {
      setErrorType(error);
      setErrorMessage(errors[error] || errors.default);
    }
  }, [router.query]);

  return (
    <>
      <Head>
        <title>Kesalahan Autentikasi | FARMANESIA-EVO</title>
      </Head>

      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="text-center">
            <svg 
              className="mx-auto h-16 w-16 text-red-600" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
              />
            </svg>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Terjadi Kesalahan
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              {errorMessage}
            </p>
          </div>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <div className="space-y-6">
              <div className="text-sm text-gray-600">
                <p className="mb-4">
                  Informasi tambahan untuk error <strong>"{errorType}"</strong> {errorType === "sessionrequired" && "(sesi habis atau belum login)"}
                </p>
                
                <ul className="list-disc pl-5 space-y-1">
                  {errorType === "configuration" && (
                    <>
                      <li>Periksa konfigurasi server autentikasi</li>
                      <li>Pastikan secret key telah dikonfigurasi dengan benar</li>
                    </>
                  )}
                  
                  {errorType === "accessdenied" && (
                    <>
                      <li>Anda tidak memiliki izin untuk mengakses halaman tersebut</li>
                      <li>Hubungi administrator jika Anda yakin seharusnya memiliki akses</li>
                    </>
                  )}
                  
                  {errorType === "verification" && (
                    <>
                      <li>Link verifikasi mungkin telah kedaluwarsa</li>
                      <li>Link mungkin telah digunakan sebelumnya</li>
                      <li>Coba minta link verifikasi baru</li>
                    </>
                  )}
                  
                  {(errorType === "signin" || errorType === "callbackerror") && (
                    <>
                      <li>Periksa kredensial login Anda</li>
                      <li>Pastikan email dan password Anda benar</li>
                      <li>Server autentikasi mungkin sedang mengalami masalah</li>
                    </>
                  )}
                  
                  {errorType === "sessionrequired" && (
                    <>
                      <li>Sesi login Anda telah berakhir</li>
                      <li>Anda perlu login kembali untuk mengakses halaman tersebut</li>
                    </>
                  )}
                  
                  {(!errorType || errorType === "default") && (
                    <>
                      <li>Terjadi kesalahan yang tidak terduga</li>
                      <li>Coba segarkan halaman atau login kembali</li>
                    </>
                  )}
                </ul>
              </div>
              
              <div className="flex items-center justify-between">
                <Link 
                  href="/auth/login" 
                  className="inline-flex justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                >
                  Kembali ke Login
                </Link>
                
                <button
                  onClick={() => router.back()}
                  className="inline-flex justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Kembali
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
