import React from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { FaHome, FaCalendarAlt, FaUserClock } from 'react-icons/fa';
import SchedulerLayout from '@/components/layouts/scheduler-layout';

// Import ShiftModule dynamically to prevent SSR issues
const ShiftModule = dynamic(() => import('@/modules/scheduler/shift-module'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-[400px] bg-orange-50/50 border border-orange-100 rounded-md animate-pulse">
      <div className="flex flex-col items-center">
        <div className="h-8 w-8 bg-orange-200 rounded-full mb-2"></div>
        <div className="h-4 w-32 bg-orange-100 rounded-md"></div>
      </div>
    </div>
  )
});

// Definisi Shift page - Halaman untuk mengelola jenis-jenis shift
const ShiftsPage = () => {
  return (
    <SchedulerLayout>
      <Head>
        <title>Definisi Shift - FARMAX</title>
        <meta name="description" content="Kelola definisi jenis-jenis shift di apotek FARMAX" />
      </Head>
      
      <div className="space-y-6">
        {/* Header with decorative elements */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-600 to-amber-600">
              Definisi Shift
            </span>
          </h1>
          
          {/* Decorative element */}
          <div className="hidden md:block relative w-32 h-8 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-200/30 to-amber-200/30 rounded-full blur-xl"></div>
            <div className="absolute inset-0 border border-orange-200 rounded-full"></div>
          </div>
        </div>
        
        {/* Top decorative banner */}
        <div className="w-full h-3 bg-gradient-to-r from-orange-400 to-amber-400 rounded-full opacity-80"></div>
        
        {/* Description banner */}
        <div className="p-4 rounded-md border border-orange-200 bg-orange-50 text-orange-700 shadow-sm">
          <div className="flex items-start">
            <div className="rounded-full bg-gradient-to-r from-orange-400 to-amber-400 p-2 mr-3">
              <FaUserClock className="text-white" />
            </div>
            <div>
              <h3 className="font-medium mb-1">Definisi Jenis Shift</h3>
              <p className="text-sm text-orange-600">
                Kelola definisi jenis-jenis shift yang digunakan di apotek Anda seperti shift pagi, siang, malam, atau administrasi.
                Setiap shift dapat memiliki waktu, deskripsi, dan warna yang berbeda untuk memudahkan pengaturan jadwal.
              </p>
            </div>
          </div>
        </div>
        
        {/* Shift Module */}
        <ShiftModule />
        
        {/* Bottom decorative elements */}
        <div className="relative">
          <div className="absolute -bottom-10 left-1/4 w-48 h-48 bg-orange-200/10 rounded-full blur-xl -z-10"></div>
          <div className="absolute -bottom-10 right-1/3 w-32 h-32 bg-amber-200/10 rounded-full blur-xl -z-10"></div>
        </div>
      </div>
    </SchedulerLayout>
  );
}

export default ShiftsPage;
