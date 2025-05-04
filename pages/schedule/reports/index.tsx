import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { NextPage } from 'next';
import { format, subDays } from 'date-fns';
import { id } from 'date-fns/locale';
import { useRouter } from 'next/router';
import MainLayout from '@/components/layouts/main-layout';
import Head from 'next/head';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { useToast } from '@/components/ui/use-toast';
import { FaCalendarAlt, FaExchangeAlt, FaFilePdf, FaFileExcel, FaArrowLeft } from 'react-icons/fa';
import Link from 'next/link';

const ScheduleReportsPage: NextPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('attendance');
  const [dateRange, setDateRange] = useState({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [isLoading, setIsLoading] = useState(false);

  // Jika tidak login, redirect ke login page
  if (status === 'unauthenticated') {
    router.push('/auth/login');
    return null;
  }

  // Menangani export laporan (akan diimplementasikan nanti)
  const handleExport = (format: 'pdf' | 'excel') => {
    toast({
      title: 'Fitur Export',
      description: `Export ke ${format.toUpperCase()} akan diimplementasikan nanti`,
      variant: 'default',
    });
  };

  return (
    <MainLayout>
      <Head>
        <title>Laporan Absensi & Kehadiran - Farmanesia</title>
        <meta name="description" content="Laporan absensi, kehadiran, dan pergantian shift di apotek Farmanesia" />
      </Head>
      
      <div className="container mx-auto pb-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link href="/schedule" className="text-red-600 hover:text-red-700">
                <FaArrowLeft />
              </Link>
              <h1 className="text-2xl font-bold text-gray-800">Laporan Absensi & Kehadiran</h1>
            </div>
            <p className="text-gray-600">Lihat dan kelola laporan absensi, kehadiran, dan pergantian shift</p>
          </div>
          
          <div className="flex space-x-4">
            <Button 
              variant="outline" 
              className="flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50"
              onClick={() => handleExport('excel')}
            >
              <FaFileExcel />
              <span>Export Excel</span>
            </Button>
            <Button 
              variant="outline" 
              className="flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50"
              onClick={() => handleExport('pdf')}
            >
              <FaFilePdf />
              <span>Export PDF</span>
            </Button>
          </div>
        </div>
        <div className="flex flex-col space-y-4">
          <Card className="p-5 bg-white border-red-100">
            <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
              <div className="flex-1">
                <DateRangePicker
                  from={dateRange.from}
                  to={dateRange.to}
                  onSelect={(range) => {
                    if (range?.from && range?.to) {
                      setDateRange({ from: range.from, to: range.to });
                    }
                  }}
                />
              </div>
            </div>

            <Tabs defaultValue="attendance" value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="attendance" className="flex items-center gap-2">
                  <FaCalendarAlt />
                  <span>Absensi & Kehadiran</span>
                </TabsTrigger>
                <TabsTrigger value="shift-changes" className="flex items-center gap-2">
                  <FaExchangeAlt />
                  <span>Pergantian Shift</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="attendance">
                <div className="p-4 border rounded-md">
                  <h3 className="text-lg font-medium">Laporan Absensi & Kehadiran</h3>
                  <p className="text-gray-500">
                    Periode: {format(dateRange.from, 'd MMMM yyyy', { locale: id })} - {format(dateRange.to, 'd MMMM yyyy', { locale: id })}
                  </p>
                  <div className="mt-4 p-8 border border-dashed rounded-md flex justify-center items-center">
                    <p className="text-gray-500">Fitur ini akan segera tersedia.</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="shift-changes">
                <div className="p-4 border rounded-md">
                  <h3 className="text-lg font-medium">Laporan Pergantian Shift</h3>
                  <p className="text-gray-500">
                    Periode: {format(dateRange.from, 'd MMMM yyyy', { locale: id })} - {format(dateRange.to, 'd MMMM yyyy', { locale: id })}
                  </p>
                  <div className="mt-4 p-8 border border-dashed rounded-md flex justify-center items-center">
                    <p className="text-gray-500">Fitur ini akan segera tersedia.</p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
};

export default ScheduleReportsPage;
