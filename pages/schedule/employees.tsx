import React from 'react';
import MainLayout from '@/components/layouts/main-layout';
import Head from 'next/head';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FaUserPlus, FaCalendarAlt, FaFileDownload } from 'react-icons/fa';
import ScheduleNavigation from '@/components/schedule/ScheduleNavigation';
import EmployeeScheduleView from '@/components/schedule/EmployeeScheduleView';

const EmployeeSchedulePage = () => {
  return (
    <MainLayout>
      <Head>
        <title>Jadwal Karyawan - Farmanesia</title>
        <meta name="description" content="Kelola jadwal shift dan kerja karyawan di apotek Farmanesia" />
      </Head>
      
      <div className="container mx-auto pb-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Jadwal Karyawan</h1>
            <p className="text-gray-600">Kelola jadwal shift dan kerja seluruh karyawan</p>
          </div>
          
          <div className="flex space-x-4">
            <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
              <FaUserPlus className="mr-2" />
              Tambah Shift Baru
            </Button>
            
            <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
              <FaCalendarAlt className="mr-2" />
              Template Jadwal
            </Button>
            
            <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
              <FaFileDownload className="mr-2" />
              Ekspor Jadwal
            </Button>
          </div>
        </div>
        
        <ScheduleNavigation />
        
        <Card className="border border-red-100 shadow-sm bg-white p-6">
          <EmployeeScheduleView />
        </Card>
      </div>
    </MainLayout>
  );
};

export default EmployeeSchedulePage;
