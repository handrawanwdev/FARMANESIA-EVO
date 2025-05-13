import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ClinicDashboard from '../../components/clinic/ClinicDashboard';
import ClinicLayout from '../../components/layouts/clinic-layout';
import AccessDenied from '../../components/AccessDenied';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FaCalendarCheck, FaUserInjured, FaUserMd, FaFileMedical, FaChartBar, FaChevronRight } from 'react-icons/fa';

export default function ClinicHome() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');

  // Cek loading status
  if (status === 'loading') {
    return (
      <ClinicLayout>
        <div className="flex justify-center items-center min-h-screen">
          <LoadingSpinner size="large" />
        </div>
      </ClinicLayout>
    );
  }

  // Cek akses - hanya role yang diizinkan
  if (!session || !['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'CLINICIAN'].includes(session.user.role)) {
    return <AccessDenied />;
  }

  // Data fitur modul klinik 
  const featureCards = [
    { 
      title: 'Janji Temu',
      description: 'Kelola jadwal dan janji temu pasien',
      icon: <FaCalendarCheck className="w-5 h-5 text-white" />,
      path: '/clinic/appointments',
      color: 'from-red-600 to-orange-500',
      bgIcon: 'bg-red-100',
      iconColor: 'text-red-600',
      borderColor: 'border-red-200'
    },
    { 
      title: 'Pasien',
      description: 'Data pasien dan riwayat kunjungan',
      icon: <FaUserInjured className="w-5 h-5 text-white" />,
      path: '/clinic/patients',
      color: 'from-red-600 to-orange-500',
      bgIcon: 'bg-orange-100',
      iconColor: 'text-red-600',
      borderColor: 'border-orange-200'
    },
    { 
      title: 'Dokter',
      description: 'Jadwal praktek dan info dokter',
      icon: <FaUserMd className="w-5 h-5 text-white" />,
      path: '/clinic/doctors',
      color: 'from-red-600 to-orange-500',
      bgIcon: 'bg-red-100',
      iconColor: 'text-red-600',
      borderColor: 'border-red-200'
    },
    { 
      title: 'Rekam Medis',
      description: 'Pencatatan dan riwayat medis',
      icon: <FaFileMedical className="w-5 h-5 text-white" />,
      path: '/clinic/medical-records',
      color: 'from-red-600 to-orange-500',
      bgIcon: 'bg-orange-100',
      iconColor: 'text-red-600',
      borderColor: 'border-orange-200'
    },
    { 
      title: 'Analisis & Laporan',
      description: 'Laporan dan statistik klinik',
      icon: <FaChartBar className="w-5 h-5 text-white" />,
      path: '/clinic/reports',
      color: 'from-red-600 to-orange-500',
      bgIcon: 'bg-red-100',
      iconColor: 'text-red-600',
      borderColor: 'border-red-200'
    }
  ];

  return (
    <ClinicLayout>
      <Head>
        <title>Modul Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Modul Klinik</h1>
          <p className="text-gray-600">Kelola pasien, janji temu, dan rekam medis</p>
        </div>
        
        {/* Quick Actions */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button 
              onClick={() => router.push('/clinic/appointments/new')}
              className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
            >
              <FaCalendarCheck className="mr-2" /> Janji Temu Baru
            </Button>
            <Button 
              onClick={() => router.push('/clinic/patients/new')}
              className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
            >
              <FaUserInjured className="mr-2" /> Pasien Baru
            </Button>
            <Button 
              onClick={() => router.push('/clinic/medical-records/new')}
              className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
            >
              <FaFileMedical className="mr-2" /> Rekam Medis Baru
            </Button>
            <Button 
              onClick={() => router.push('/clinic/basic')}
              variant="outline"
              className="border-orange-500 text-orange-600 hover:bg-orange-50"
            >
              Dashboard Dasar
            </Button>
          </div>
        </div>
        
        {/* Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6" onValueChange={setActiveTab}>
          <TabsList className="bg-gray-100">
            <TabsTrigger value="overview">Ikhtisar</TabsTrigger>
            <TabsTrigger value="modules">Modul Klinik</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow-sm border border-orange-100">
              <ClinicDashboard />
            </div>
          </TabsContent>
          
          <TabsContent value="modules" className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featureCards.map((card, index) => (
                <Link href={card.path} key={index} className="block">
                  <Card className={`hover:shadow-md transition-all ${card.borderColor} overflow-hidden h-full`}>
                    <div className={`h-1.5 w-full bg-gradient-to-r ${card.color}`}></div>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-bold text-gray-800">{card.title}</CardTitle>
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.bgIcon}`}>
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${card.color} flex items-center justify-center shadow-sm`}>
                            {card.icon}
                          </div>
                        </div>
                      </div>
                      <CardDescription>{card.description}</CardDescription>
                    </CardHeader>
                    <CardFooter className="pt-0 flex justify-end">
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                        Buka <FaChevronRight className="h-3 w-3 ml-1" />
                      </Button>
                    </CardFooter>
                  </Card>
                </Link>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ClinicLayout>
  );
}
