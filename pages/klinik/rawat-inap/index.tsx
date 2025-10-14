import React from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import WardDashboard from '@/components/inpatient/WardDashboard';

// Import layout
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

const InpatientWardPage: React.FC = () => {
  return (
    <>
      <Head>
        <title>Rawat Inap - FARMANESIA</title>
        <meta name="description" content="Sistem manajemen rawat inap - kamar, bed, dan pasien" />
      </Head>
      
      <FarmanesiaDashboardLayout>
        <div className="min-h-screen bg-gray-50 p-6">
          <WardDashboard />
        </div>
      </FarmanesiaDashboardLayout>
    </>
  );
};

export default InpatientWardPage;
