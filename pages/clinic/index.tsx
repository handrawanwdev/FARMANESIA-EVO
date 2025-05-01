import React, { useState } from 'react';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ClinicDashboard from '@/components/clinic/ClinicDashboard';
import Layout from '@/components/Layout';
import AccessDenied from '@/components/AccessDenied';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function ClinicHome() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Cek loading status
  if (status === 'loading') {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-screen">
          <LoadingSpinner size="large" />
        </div>
      </Layout>
    );
  }

  // Cek akses - hanya role yang diizinkan
  if (!session || !['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'CLINICIAN'].includes(session.user.role)) {
    return <AccessDenied />;
  }

  // Handler untuk navigasi tab
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    router.push(`/clinic/${tab === 'dashboard' ? '' : tab}`);
  };

  return (
    <Layout>
      <Head>
        <title>Modul Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Modul Klinik</h1>
          <div className="flex space-x-2">
            <button 
              className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md hover:from-red-700 hover:to-orange-600 transition-all"
              onClick={() => router.push('/clinic/appointments/new')}
            >
              Janji Temu Baru
            </button>
            <button 
              className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md hover:from-red-700 hover:to-orange-600 transition-all"
              onClick={() => router.push('/clinic/patients/new')}
            >
              Pasien Baru
            </button>
          </div>
        </div>
        
        {/* Horizontal Tab Navigation */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex space-x-8">
            <button
              onClick={() => handleTabChange('dashboard')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'dashboard'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => handleTabChange('appointments')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'appointments'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Janji Temu
            </button>
            <button
              onClick={() => handleTabChange('patients')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'patients'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Pasien
            </button>
            <button
              onClick={() => handleTabChange('doctors')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'doctors'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Dokter
            </button>
            <button
              onClick={() => handleTabChange('schedules')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'schedules'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Jadwal
            </button>
            <button
              onClick={() => handleTabChange('reports')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'reports'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Laporan
            </button>
          </nav>
        </div>
        
        {/* Main Content Area */}
        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <ClinicDashboard />
        </div>
      </div>
    </Layout>
  );
}
