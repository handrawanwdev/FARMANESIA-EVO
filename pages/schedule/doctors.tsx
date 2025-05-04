import React from 'react';
import MainLayout from '@/components/layouts/main-layout';
import Head from 'next/head';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FaUserMd, FaPrint, FaCalendarPlus } from 'react-icons/fa';
import ScheduleNavigation from '@/components/schedule/ScheduleNavigation';
import DoctorScheduleView from '@/components/schedule/DoctorScheduleView';

const DoctorSchedulePage = () => {
  return (
    <MainLayout>
      <Head>
        <title>Jadwal Dokter - Farmanesia</title>
        <meta name="description" content="Kelola jadwal praktik dokter di apotek Farmanesia" />
      </Head>
      
      <div className="container mx-auto pb-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center">
              <FaUserMd className="mr-2 text-red-500" />
              Jadwal Praktik Dokter
            </h1>
            <p className="text-gray-600">Kelola jadwal praktik dokter dan janji temu pasien</p>
          </div>
          
          <div className="flex space-x-4">
            <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
              <FaCalendarPlus className="mr-2" />
              Jadwal Dokter Baru
            </Button>
            
            <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
              <FaPrint className="mr-2" />
              Cetak Jadwal
            </Button>
          </div>
        </div>
        
        <ScheduleNavigation />
        
        <Card className="border border-red-100 shadow-sm bg-white p-6">
          <DoctorScheduleView />
        </Card>
      </div>
    </MainLayout>
  );
};

export default DoctorSchedulePage;
