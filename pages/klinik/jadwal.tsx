import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FaCalendarPlus, FaChartLine, FaSync } from 'react-icons/fa';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

// Import our custom components
import ScheduleStatisticsDisplay from '@/components/klinik/ScheduleStatisticsDisplay';
import ScheduleList from '@/components/klinik/ScheduleList';
import ScheduleCalendar from '@/components/klinik/ScheduleCalendar';
import KlinikDashboard from '@/components/klinik/KlinikDashboard';

// Import layout
import dynamic from 'next/dynamic';
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

const JadwalPage = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [filterDoctorId, setFilterDoctorId] = useState('');

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Jadwal Klinik | FARMANESIA-EVO</title>
        <meta name="description" content="Kelola jadwal klinik di FARMANESIA" />
      </Head>
      
      <div className="container mx-auto pb-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Jadwal Klinik</h1>
            <p className="text-gray-600">Kelola jadwal klinik dan janji temu pasien</p>
          </div>
          
          <div className="flex space-x-4">
            <Link href="/klinik/jadwal/tambah" passHref>
              <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                <FaCalendarPlus className="mr-2" />
                Buat Jadwal Baru
              </Button>
            </Link>
            
            <Link href="/klinik/reports" passHref>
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
              <TabsList className="grid grid-cols-3 w-80 mb-4">
                <TabsTrigger 
                  value="dashboard"
                  className={`${
                    activeTab === "dashboard" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  Dashboard
                </TabsTrigger>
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
            
            <TabsContent value="dashboard" className="p-4">
              <KlinikDashboard />
            </TabsContent>

            <TabsContent value="list" className="p-4">
              <div className="space-y-6">
                <ScheduleStatisticsDisplay />
                <ScheduleList />
              </div>
            </TabsContent>

            <TabsContent value="calendar" className="p-4">
              <div className="space-y-6">
                <ScheduleStatisticsDisplay />
                <ScheduleCalendar />
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        {/* Info Card */}
        <div className="mt-6">
          <Card className="border-red-100 bg-red-50">
            <div className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-red-100 p-3 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-red-900 mb-1">Informasi Jadwal Klinik</h3>
                  <p className="text-red-700 text-sm">
                    Jadwal klinik diperbarui secara real-time dan disimpan dalam cache untuk performa optimal. 
                    Anda dapat membuat jadwal baru, mengedit jadwal yang ada, dan melihat statistik jadwal klinik.
                  </p>
                  
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href="/klinik/dokter" passHref>
                      <Button variant="outline" size="sm" className="border-red-200 text-red-700 hover:bg-red-100">
                        Jadwal Dokter
                      </Button>
                    </Link>
                    
                    <Link href="/klinik/pendaftaran" passHref>
                      <Button variant="outline" size="sm" className="border-red-200 text-red-700 hover:bg-red-100">
                        Pendaftaran Pasien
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

export default JadwalPage;
