import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FaArrowLeft, FaCalendarPlus } from 'react-icons/fa';
import DoctorScheduleClinic from '@/components/clinic/schedule/DoctorScheduleClinic';

// Import layout
import dynamic from 'next/dynamic';
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

const DoctorSchedulePage = () => {
  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Jadwal Dokter | Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="container mx-auto px-4 py-6 max-w-7xl space-y-6 mb-24">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center">
            <Link href="/klinik/poli-umum" passHref>
              <Button variant="ghost" size="sm" className="mr-2">
                <FaArrowLeft className="mr-2" />
                Kembali
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Jadwal Dokter</h1>
              <p className="text-gray-600 text-sm">
                Lihat dan kelola jadwal dokter di klinik
              </p>
            </div>
          </div>
          
          <Link href="/schedule/new-appointment" passHref>
            <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
              <FaCalendarPlus className="mr-2" />
              Buat Janji Temu
            </Button>
          </Link>
        </div>
        
        {/* Main Content */}
        <Card className="border-red-100">
          <CardHeader className="pb-0">
            <CardTitle className="text-xl font-semibold">Jadwal Dokter dan Apoteker</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <DoctorScheduleClinic hidePatientActions={true} />
          </CardContent>
        </Card>
        
        {/* Info Card */}
        <Card className="border-blue-100 bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-medium text-blue-900 mb-1">Informasi Jadwal</h3>
                <p className="text-blue-700 text-sm">
                  Jadwal dokter dan apoteker ditampilkan berdasarkan data yang tersedia di sistem. 
                  Untuk mendaftarkan pasien, pilih jadwal dokter pada halaman pendaftaran pasien 
                  atau melalui rekam medis pasien.
                </p>
                
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/klinik/pendaftaran" passHref>
                    <Button variant="outline" size="sm" className="border-blue-200 text-blue-700 hover:bg-blue-100">
                      Pendaftaran Pasien
                    </Button>
                  </Link>
                  
                  <Link href="/settings/schedules" passHref>
                    <Button variant="outline" size="sm" className="border-blue-200 text-blue-700 hover:bg-blue-100">
                      Pengaturan Jadwal
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default DoctorSchedulePage;
