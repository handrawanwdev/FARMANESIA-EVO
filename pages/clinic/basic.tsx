import React from 'react';
import Head from 'next/head';
import Link from 'next/link';

// Halaman sederhana untuk klinik (tanpa autentikasi atau komponen kompleks)
export default function BasicClinicPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Klinik Farmanesia | Versi Dasar</title>
      </Head>
      
      <header className="bg-gradient-to-r from-red-600 to-orange-500 shadow">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-white">FARMANESIA-EVO</h1>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="bg-white overflow-hidden shadow rounded-lg divide-y divide-gray-200">
          <div className="px-4 py-5 sm:px-6">
            <h2 className="text-lg font-medium text-gray-900">Modul Klinik (Versi Dasar)</h2>
            <p className="mt-1 text-sm text-gray-500">
              Halaman dasar klinik tanpa komponen yang kompleks untuk mendiagnosis masalah.
            </p>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="bg-orange-50 overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-orange-800">Rekam Medis</h3>
                  <div className="mt-4">
                    <Link href="/clinic/medical-records">
                      <span className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700">
                        Akses Rekam Medis
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
              
              <div className="bg-red-50 overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-red-800">Janji Temu</h3>
                  <div className="mt-4">
                    <Link href="/clinic/appointments">
                      <span className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700">
                        Kelola Janji Temu
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-8 bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900">Diagnostik</h3>
            <p className="mt-1 text-sm text-gray-500">
              Gunakan halaman ini untuk melakukan diagnostik jika mengalami halaman kosong (white blank) pada modul klinik.
            </p>
            <div className="mt-4 space-y-2">
              <p className="text-sm text-gray-700">
                <strong>Status Server:</strong> Berjalan di port 7071
              </p>
              <p className="text-sm text-gray-700">
                <strong>Navigasi Alternatif:</strong>
              </p>
              <ul className="mt-2 space-y-1 text-sm text-gray-700 list-disc list-inside">
                <li>
                  <Link href="/clinic/medical-records/new">
                    <span className="text-blue-600 hover:text-blue-800">Buat Rekam Medis Baru</span>
                  </Link>
                </li>
                <li>
                  <Link href="/clinic/patients">
                    <span className="text-blue-600 hover:text-blue-800">Daftar Pasien</span>
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard">
                    <span className="text-blue-600 hover:text-blue-800">Dashboard Utama</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
