import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { 
  FaStethoscope, FaUserMd, FaTooth, FaUserNurse,
  FaFlask, FaXRay, FaPills, FaMoneyBillWave, 
  FaNotesMedical, FaCalendarAlt, FaBoxes, 
  FaChartBar, FaShieldAlt, FaArrowRight,
  FaSyncAlt, FaInfoCircle, FaUserInjured,
  FaSearch, FaFilter, FaCalendar, FaHospital
} from 'react-icons/fa';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Import clinic components
import PatientVisitsChart from '@/components/clinic/charts/PatientVisitsChart';
import PatientDistributionChart from '@/components/clinic/charts/PatientDistributionChart';
import KlinikStatCards from '@/components/clinic/KlinikStatCards';
import PatientQueueStatus from '@/components/clinic/PatientQueueStatus';
import DiagnosisChart from '@/components/clinic/DiagnosisChart';

// Import data mockup klinik
import { patientStatistics, mockPatients } from '@/data/mockup/clinic-patients';

// Import layout if available
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

const KlinikDashboard = () => {
  // State untuk time refresh dan data loading
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30days');
  const [selectedPolyclinic, setSelectedPolyclinic] = useState('all');
  
  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 60000);
    
    return () => clearInterval(timer);
  }, []);
  
  // Simulate data loading on mount
  useEffect(() => {
    // Simulate API call with loading state
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [dateRange, selectedPolyclinic]);
  
  const dateOptions: Intl.DateTimeFormatOptions = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit'
  };
  
  // Data untuk chart tren kunjungan
  const visitTrendData = {
    series: [
      // Poli Umum
      [30, 42, 25, 38, 56, 48, 52, 47, 63, 56, 45, 57],
      // Poli Gigi
      [24, 31, 19, 23, 33, 35, 30, 39, 28, 26, 32, 31],
      // Poli Spesialis
      [15, 22, 17, 28, 23, 29, 24, 19, 22, 25, 35, 32]
    ],
    categories: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']
  };

  // Data klinik modules
  const klinikModules = [
    { title: 'Pendaftaran & Antrian', path: '/klinik/pendaftaran', icon: <FaUserInjured />, color: 'from-red-600 to-orange-500', bgIcon: 'bg-red-50' },
    { title: 'Poliklinik Umum', path: '/klinik/poli-umum', icon: <FaUserMd />, color: 'from-red-600 to-orange-500', bgIcon: 'bg-red-50' },
    { title: 'Poliklinik Gigi', path: '/klinik/poli-gigi', icon: <FaTooth />, color: 'from-red-600 to-orange-500', bgIcon: 'bg-red-50' },
    { title: 'Poli Spesialis', path: '/klinik/poli-spesialis', icon: <FaUserNurse />, color: 'from-red-600 to-orange-500', bgIcon: 'bg-red-50' },
    { title: 'Laboratorium', path: '/klinik/laboratorium', icon: <FaFlask />, color: 'from-red-600 to-orange-500', bgIcon: 'bg-red-50' },
    { title: 'Radiologi', path: '/klinik/radiologi', icon: <FaXRay />, color: 'from-red-600 to-orange-500', bgIcon: 'bg-red-50' },
    { title: 'Rekam Medis Elektronik', path: '/klinik/rme', icon: <FaNotesMedical />, color: 'from-red-600 to-orange-500', bgIcon: 'bg-red-50' },
    { title: 'Manajemen Dokter & Jadwal', path: '/klinik/dokter', icon: <FaCalendarAlt />, color: 'from-red-600 to-orange-500', bgIcon: 'bg-red-50' },
    { title: 'Audit Trail & Keamanan', path: '/klinik/audit-trail', icon: <FaShieldAlt />, color: 'from-red-600 to-orange-500', bgIcon: 'bg-red-50' },
  ];
  
  // Integrated modules
  const integratedModules = [
    { title: 'Farmasi', path: '/klinik/farmasi', icon: <FaPills />, color: 'from-orange-500 to-red-600', bgIcon: 'bg-orange-50', description: 'Akses ke modul farmasi terintegrasi' },
    { title: 'Kasir & Billing', path: '/klinik/kasir', icon: <FaMoneyBillWave />, color: 'from-orange-500 to-red-600', bgIcon: 'bg-orange-50', description: 'Manajemen pembayaran dan billing pasien' },
    { title: 'Inventori Obat & Alkes', path: '/klinik/inventori', icon: <FaBoxes />, color: 'from-orange-500 to-red-600', bgIcon: 'bg-orange-50', description: 'Manajemen stok obat dan alat kesehatan' },
    { title: 'Laporan & Pelaporan', path: '/klinik/laporan', icon: <FaChartBar />, color: 'from-orange-500 to-red-600', bgIcon: 'bg-orange-50', description: 'Laporan klinik dan pelaporan resmi' },
  ];

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Dashboard Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #fee2e2;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #ef4444, #f97316);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #dc2626, #ea580c);
        }
        
        /* Hide scrollbar for Chrome, Safari and Opera */
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
          height: 0;
          width: 0;
        }
        
        /* Hide scrollbar for IE, Edge and Firefox */
        .hide-scrollbar {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
      `}</style>
      
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-gradient-to-br from-red-500/10 to-orange-400/5 blur-xl"></div>
        <div className="absolute top-1/3 -left-40 w-80 h-80 rounded-full bg-gradient-to-tr from-orange-400/10 to-red-500/5 blur-xl"></div>
        <div className="absolute -bottom-40 right-1/4 w-96 h-96 rounded-full bg-gradient-to-tl from-orange-400/5 to-red-500/10 blur-xl"></div>
      </div>
      
      {/* Menu Navigasi Modul Utama */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-red-100 shadow-sm py-3 mb-6">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex items-center space-x-1 overflow-x-auto hide-scrollbar">
            {klinikModules.map((module, index) => (
              <Link 
                href={module.path} 
                key={index}
                className="flex items-center gap-2 px-3 py-2 whitespace-nowrap text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors duration-200"
              >
                <div className="w-7 h-7 rounded-md bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center text-white">
                  {module.icon}
                </div>
                <span className="text-sm font-medium">{module.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-2 space-y-6 mb-24 max-w-7xl">
        {/* Header Section */}
        <Card className="border-red-100 bg-white shadow-sm overflow-hidden relative">
          {/* Ornamental elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-red-600/10 to-orange-500/10 rounded-bl-full z-0"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-orange-500/10 to-red-600/10 rounded-tr-full z-0"></div>
          <div className="absolute top-3 right-3">
            <div className="text-xs font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">FARMANESIA</div>
          </div>
          
          <div className="absolute top-0 left-6 h-1 w-16 bg-gradient-to-r from-red-600 to-orange-500"></div>
          <div className="absolute bottom-0 right-6 h-1 w-16 bg-gradient-to-r from-orange-500 to-red-600"></div>
          
          <CardContent className="py-6 relative z-10">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
              <div>
                <div className="flex items-center">
                  <div className="mr-3 h-10 w-10 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center hover:scale-110 transition-transform duration-300">
                    <FaHospital className="text-white text-lg" />
                  </div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text hover:scale-105 transition-transform duration-500">
                    Dashboard Klinik
                  </h1>
                </div>
                <p className="text-gray-600 mt-1 ml-11">
                  Business Intelligence & Analytics untuk Klinik FARMANESIA-EVO
                </p>
              </div>
              
              <div className="flex flex-col md:flex-row items-center md:space-x-4">
                <Button 
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white font-medium shadow-md hover:shadow-lg transition-all transform hover:scale-105 px-4 py-2 rounded-lg"
                  size="lg"
                  asChild
                >
                  <Link href="/klinik/pendaftaran" className="flex items-center gap-2">
                    <div className="bg-white/20 rounded-full p-1">
                      <FaUserInjured className="text-white" size={16} />
                    </div>
                    <span>Daftarkan Pasien Baru</span>
                  </Link>
                </Button>
                <div className="flex flex-col items-end space-y-1 mt-2 md:mt-0">
                  <div className="text-sm font-medium text-gray-700">
                    {currentDateTime.toLocaleDateString('id-ID', dateOptions)}
                  </div>
                  <div className="text-sm font-medium text-gray-600">
                    {currentDateTime.toLocaleTimeString('id-ID', timeOptions)} WIB
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Filters and controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-5 lg:col-span-7">
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} />
                <Input 
                  className="pl-9 border-red-100 rounded-md focus-visible:ring-red-500 w-full sm:w-60 text-sm" 
                  placeholder="Cari data, pasien, dokter..."
                />
              </div>
              <div className="flex gap-2 flex-1 flex-wrap">
                <Select defaultValue="all">
                  <SelectTrigger className="w-full sm:w-40 border-red-100 focus:ring-red-500 text-sm h-9">
                    <FaFilter size={12} className="mr-2 text-gray-500" />
                    <SelectValue placeholder="Semua Poli" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Poliklinik</SelectItem>
                    <SelectItem value="umum">Poli Umum</SelectItem>
                    <SelectItem value="gigi">Poli Gigi</SelectItem>
                    <SelectItem value="spesialis">Poli Spesialis</SelectItem>
                    <SelectItem value="lab">Laboratorium</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger className="w-full sm:w-40 border-red-100 focus:ring-red-500 text-sm h-9">
                    <FaCalendar size={12} className="mr-2 text-gray-500" />
                    <SelectValue placeholder="30 Hari Terakhir" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7days">7 Hari Terakhir</SelectItem>
                    <SelectItem value="30days">30 Hari Terakhir</SelectItem>
                    <SelectItem value="90days">90 Hari Terakhir</SelectItem>
                    <SelectItem value="year">1 Tahun</SelectItem>
                    <SelectItem value="custom">Kustom...</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="md:col-span-7 lg:col-span-5 flex justify-start md:justify-end gap-2">
            <Button variant="outline" className="border-red-100 hover:bg-red-50 text-sm h-9 gap-1">
              <FaSyncAlt size={12} />
              Refresh
            </Button>
            <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white text-sm h-9 gap-1">
              <FaChartBar size={12} />
              Laporan Lengkap
            </Button>
          </div>
        </div>
        
        {/* Stats Cards */}
        <KlinikStatCards loading={loading} />
        
        {/* Charts Grid: First Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Patient Visit Trends */}
          <PatientVisitsChart data={visitTrendData} loading={loading} />
          
          {/* Patient Demographics */}
          <PatientDistributionChart 
            data={{
              gender: patientStatistics.genderDistribution,
              age: patientStatistics.ageDistribution,
              insurance: patientStatistics.insuranceDistribution
            }} 
            loading={loading} 
          />
        </div>
        
        {/* Charts Grid: Second Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top Diagnoses */}
          <DiagnosisChart 
            data={{
              diagnosis: patientStatistics.commonDiagnoses.map(d => d.diagnosis),
              counts: patientStatistics.commonDiagnoses.map(d => d.count)
            }}
            loading={loading}
            className="lg:col-span-2"
          />
          
          {/* Patient Queue Status */}
          <PatientQueueStatus loading={loading} />
        </div>
        
        {/* Modules Section */}
        <Card className="border-red-100 bg-white shadow-sm overflow-hidden">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-800">Menu Akses Cepat</CardTitle>
            <CardDescription className="text-gray-500">
              Akses modul klinik dan layanan terintegrasi
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <Tabs defaultValue="modules" className="w-full">
              <TabsList className="bg-white border border-red-100 p-1 rounded-lg mb-6">
                <TabsTrigger 
                  value="modules" 
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                >
                  Modul Utama
                </TabsTrigger>
                <TabsTrigger 
                  value="integrated" 
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                >
                  Modul Terintegrasi
                </TabsTrigger>
              </TabsList>
              
              {/* Modules Tab Content */}
              <TabsContent value="modules" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {klinikModules.map((module, index) => (
                    <Link href={module.path} key={index} className="group">
                      <Card className="border-red-100 hover:shadow-md transition-all hover:scale-[1.02] h-full">
                        <div className="h-1.5 w-full bg-gradient-to-r from-red-600 to-orange-500 opacity-80 group-hover:opacity-100"></div>
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-center">
                            <CardTitle className="text-lg font-bold text-gray-800 group-hover:text-red-700">
                              {module.title}
                            </CardTitle>
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${module.bgIcon}`}>
                              <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${module.color} flex items-center justify-center shadow-sm text-white`}>
                                {module.icon}
                              </div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardFooter className="pt-0 flex justify-end">
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50 group-hover:translate-x-1 transition-transform">
                            Akses <FaArrowRight className="ml-2 h-3 w-3 transition-transform group-hover:ml-3" />
                          </Button>
                        </CardFooter>
                      </Card>
                    </Link>
                  ))}
                </div>
              </TabsContent>
              
              {/* Integrated Tab Content */}
              <TabsContent value="integrated" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {integratedModules.map((module, index) => (
                    <Link href={module.path} key={index} className="group">
                      <Card className="border-red-100 hover:shadow-md transition-all hover:scale-[1.01] h-full">
                        <div className="h-1.5 w-full bg-gradient-to-r from-orange-500 to-red-600 opacity-80 group-hover:opacity-100"></div>
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-center">
                            <div>
                              <CardTitle className="text-lg font-bold text-gray-800 group-hover:text-red-700">
                                {module.title}
                              </CardTitle>
                              <CardDescription className="text-gray-500">
                                {module.description}
                              </CardDescription>
                            </div>
                            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${module.bgIcon}`}>
                              <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${module.color} flex items-center justify-center shadow-sm text-white`}>
                                {module.icon}
                              </div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardFooter className="pt-0 flex justify-end">
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50 group-hover:translate-x-1 transition-transform">
                            Integrasi <FaArrowRight className="ml-2 h-3 w-3 transition-transform group-hover:ml-3" />
                          </Button>
                        </CardFooter>
                      </Card>
                    </Link>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default KlinikDashboard;
