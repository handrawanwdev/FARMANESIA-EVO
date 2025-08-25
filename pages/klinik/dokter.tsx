import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FaCalendarPlus, FaChartLine } from 'react-icons/fa';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import DoctorScheduleClinic from '@/components/clinic/schedule/DoctorScheduleClinic';

// Import layout
import dynamic from 'next/dynamic';
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

const DoctorPage = () => {
  const [activeTab, setActiveTab] = React.useState('list');

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Jadwal Dokter | Klinik | FARMANESIA-EVO</title>
        <meta name="description" content="Kelola jadwal dokter di klinik FARMANESIA" />
      </Head>
      
      <div className="container mx-auto pb-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Jadwal Dokter</h1>
            <p className="text-gray-600">Kelola jadwal dan janji temu dengan dokter</p>
          </div>
          
          <div className="flex space-x-4">
            <Link href="/schedule/new-appointment">
              <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                <FaCalendarPlus className="mr-2" />
                Buat Janji Temu
              </Button>
            </Link>
            
            <Link href="/klinik/reports">
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                <FaChartLine className="mr-2" />
                Lihat Laporan
              </Button>
            </Link>
          </div>
        </div>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <Tabs 
            defaultValue={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <div className="px-4 pt-4">
              <TabsList className="grid grid-cols-2 w-56 mb-4">
                <TabsTrigger 
                  value="list"
                  className={`${
                    activeTab === "list" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  Daftar
                </TabsTrigger>
                <TabsTrigger 
                  value="calendar"
                  className={`${
                    activeTab === "calendar" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  Kalender
                </TabsTrigger>
              </TabsList>
            </div>
            
            <div className="p-4">
              <DoctorScheduleClinic hidePatientActions={false} />
            </div>
          </Tabs>
        </Card>

        {/* Info Card */}
        <div className="mt-6">
          <Card className="border-blue-100 bg-blue-50">
            <div className="p-6">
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
                    Untuk mendaftarkan pasien, pilih jadwal dokter yang tersedia dan klik tombol "Pilih".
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
            </div>
          </Card>
        </div>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default DoctorPage;
