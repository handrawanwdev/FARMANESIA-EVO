import React from 'react';
import MainLayout from '@/components/layouts/main-layout';
import Head from 'next/head';
import { Card } from '@/components/ui/card';
import { FaExchangeAlt } from 'react-icons/fa';
import ScheduleNavigation from '@/components/schedule/ScheduleNavigation';
import ScheduleExchangeView from '@/components/schedule/ScheduleExchangeView';

const ScheduleExchangePage = () => {
  return (
    <MainLayout>
      <Head>
        <title>Pertukaran Jadwal - Farmanesia</title>
        <meta name="description" content="Kelola pertukaran jadwal karyawan di apotek Farmanesia" />
      </Head>
      
      <div className="container mx-auto pb-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center">
              <FaExchangeAlt className="mr-2 text-red-500" />
              Pertukaran Jadwal Karyawan
            </h1>
            <p className="text-gray-600">Kelola permintaan dan persetujuan pertukaran jadwal antar karyawan</p>
          </div>
        </div>
        
        <ScheduleNavigation />
        
        <Card className="border border-red-100 shadow-sm bg-white p-6">
          <ScheduleExchangeView />
        </Card>
      </div>
    </MainLayout>
  );
};

export default ScheduleExchangePage;
