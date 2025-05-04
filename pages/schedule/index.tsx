import React from 'react';
import MainLayout from '@/components/layouts/main-layout';
import ModuleSchedule from '@/modules/schedule/module-schedule';
import Head from 'next/head';
import { Button } from '@/components/ui/button';
import { FaCalendarPlus, FaChartLine } from 'react-icons/fa';
import Link from 'next/link';

const SchedulePage = () => {
  return (
    <MainLayout>
      <Head>
        <title>Manajemen Jadwal - Farmanesia</title>
        <meta name="description" content="Kelola jadwal dan janji temu di apotek Farmanesia" />
      </Head>
      
      <div className="container mx-auto pb-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Jadwal & Janji Temu</h1>
            <p className="text-gray-600">Kelola jadwal dan janji temu dengan pelanggan</p>
          </div>
          
          <div className="flex space-x-4">
            <Link href="/schedule/new-appointment">
              <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                <FaCalendarPlus className="mr-2" />
                Buat Janji Temu
              </Button>
            </Link>
            
            <Link href="/schedule/reports">
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                <FaChartLine className="mr-2" />
                Lihat Laporan
              </Button>
            </Link>
          </div>
        </div>
        
        <ModuleSchedule />
      </div>
    </MainLayout>
  )
}

export default SchedulePage
