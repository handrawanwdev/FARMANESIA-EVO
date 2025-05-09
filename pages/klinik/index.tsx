import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { 
  FaStethoscope, FaUserMd, FaTooth, FaUserNurse,
  FaFlask, FaXRay, FaPills, FaMoneyBillWave, 
  FaNotesMedical, FaCalendarAlt, FaBoxes, 
  FaChartBar, FaShieldAlt, FaArrowRight,
  FaSyncAlt, FaInfoCircle, FaUserInjured
} from 'react-icons/fa';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

// Import layout if available
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

const KlinikDashboard = () => {
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  
  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 60000);
    
    return () => clearInterval(timer);
  }, []);
  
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
        <title>Modul Klinik | FARMANESIA-EVO</title>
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
      `}</style>
      
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-gradient-to-br from-red-500/10 to-orange-400/5 blur-xl"></div>
        <div className="absolute top-1/3 -left-40 w-80 h-80 rounded-full bg-gradient-to-tr from-orange-400/10 to-red-500/5 blur-xl"></div>
        <div className="absolute -bottom-40 right-1/4 w-96 h-96 rounded-full bg-gradient-to-tl from-orange-400/5 to-red-500/10 blur-xl"></div>
      </div>
      
      <div className="container mx-auto px-4 py-6 space-y-6 mb-24">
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
                    <FaStethoscope className="text-white text-lg" />
                  </div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text hover:scale-105 transition-transform duration-500">
                    Modul Klinik
                  </h1>
                </div>
                <p className="text-gray-600 mt-1 ml-11">
                  Sistem manajemen klinik terintegrasi FARMANESIA-EVO
                </p>
              </div>
              
              <div className="flex flex-col md:items-end space-y-1">
                <div className="text-sm font-medium text-gray-700">
                  {currentDateTime.toLocaleDateString('id-ID', dateOptions)}
                </div>
                <div className="text-sm font-medium text-gray-600">
                  {currentDateTime.toLocaleTimeString('id-ID', timeOptions)} WIB
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Tabs Navigation */}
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
            <TabsTrigger 
              value="info" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Informasi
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
          
          {/* Integrated Modules Tab Content */}
          <TabsContent value="integrated" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {integratedModules.map((module, index) => (
                <Link href={module.path} key={index} className="group">
                  <Card className="border-orange-100 hover:shadow-md transition-all hover:scale-[1.02] h-full">
                    <div className="h-1.5 w-full bg-gradient-to-r from-orange-500 to-red-600 opacity-80 group-hover:opacity-100"></div>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-center">
                        <div>
                          <CardTitle className="text-lg font-bold text-gray-800 group-hover:text-orange-700">
                            {module.title}
                          </CardTitle>
                          <CardDescription className="text-gray-500 mt-1">
                            {module.description}
                          </CardDescription>
                        </div>
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${module.bgIcon}`}>
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${module.color} flex items-center justify-center shadow-sm text-white`}>
                            {module.icon}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardFooter className="pt-0 flex justify-end">
                      <Button variant="ghost" size="sm" className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 group-hover:translate-x-1 transition-transform">
                        Akses <FaArrowRight className="ml-2 h-3 w-3 transition-transform group-hover:ml-3" />
                      </Button>
                    </CardFooter>
                  </Card>
                </Link>
              ))}
            </div>
          </TabsContent>
          
          {/* Info Tab Content */}
          <TabsContent value="info" className="space-y-6">
            <Card className="border-red-100">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-800">Tentang Modul Klinik</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center text-white shrink-0 mt-1">
                    <FaInfoCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Sistem Manajemen Klinik FARMANESIA-EVO</h3>
                    <p className="text-gray-600 mt-2">
                      Modul Klinik FARMANESIA-EVO adalah sistem manajemen klinik terintegrasi yang mencakup seluruh aspek 
                      operasional klinik mulai dari pendaftaran pasien, pengelolaan antrian, pelayanan medis, hingga 
                      integrasi dengan sistem farmasi, inventori, billing, dan pelaporan.
                    </p>
                    <p className="text-gray-600 mt-2">
                      Sistem ini dirancang untuk memberikan kemudahan bagi tenaga medis dan staf administrasi dalam 
                      mengelola layanan medis dengan efisien, serta menyediakan pengalaman kunjungan yang lebih baik 
                      bagi pasien.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white shrink-0 mt-1">
                    <FaSyncAlt className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Terintegrasi dengan Seluruh Sistem</h3>
                    <p className="text-gray-600 mt-2">
                      Modul Klinik terintegrasi dengan seluruh sistem FARMANESIA-EVO, memungkinkan pertukaran data secara 
                      real-time dengan modul Farmasi, Inventori, Kasir, dan Pelaporan.
                    </p>
                    <p className="text-gray-600 mt-2">
                      Dengan integrasi ini, informasi resep pasien langsung tersedia di modul Farmasi, penggunaan obat 
                      otomatis terupdate di Inventori, dan pembayaran layanan langsung tercatat di modul Kasir.
                    </p>
                  </div>
                </div>
                
                <div className="p-4 bg-red-50 rounded-lg border border-red-100 mt-4">
                  <h3 className="font-semibold text-red-800">Versi Sistem</h3>
                  <p className="text-red-700 text-sm mt-1">
                    FARMANESIA-EVO Klinik Module v1.2.0
                  </p>
                  <p className="text-red-600 text-xs mt-2">
                    © 2025 FARMANESIA. Hak Cipta Dilindungi Undang-Undang.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default KlinikDashboard;
