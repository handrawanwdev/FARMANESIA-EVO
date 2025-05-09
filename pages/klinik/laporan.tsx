import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import axios from 'axios';
import { 
  FaStethoscope, FaChartBar, FaFileAlt, FaUsers,
  FaCalendarAlt, FaMoneyBillWave, FaFileMedical,
  FaChevronRight, FaSyncAlt, FaDownload, FaFilter
} from 'react-icons/fa';
import { 
  Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

// Import layout
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

// Interface untuk data dari API reports
interface ReportData {
  totalVisits: number;
  totalPatients: number;
  totalIncome: number;
  visitsByDepartment: {
    department: string;
    count: number;
  }[];
  patientDemographics: {
    gender: {
      gender: string;
      count: number;
    }[];
    ageGroups: {
      range: string;
      count: number;
    }[];
  };
  recentVisits: {
    id: string;
    patientName: string;
    department: string;
    date: Date;
    diagnosis: string;
  }[];
  popularServices: {
    service: string;
    count: number;
    revenue: number;
  }[];
  isFromMock: boolean;
}

const KlinikLaporanPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('month');
  
  // Fungsi untuk memuat data laporan
  const fetchReportData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/clinic/integration/reports', {
        params: { range: dateRange }
      });
      setReportData(response.data);
    } catch (err) {
      setError('Gagal memuat data laporan. Silakan coba lagi nanti.');
      console.error('Error fetching report data:', err);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Memuat data saat komponen dimuat atau range berubah
  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  // Fungsi untuk memformat angka sebagai mata uang
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Data labels untuk date range selector
  const dateRanges = [
    { value: 'week', label: 'Minggu Ini' },
    { value: 'month', label: 'Bulan Ini' },
    { value: 'quarter', label: 'Triwulan' },
    { value: 'year', label: 'Tahun Ini' },
  ];

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Laporan Klinik | FARMANESIA-EVO</title>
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
          
          <div className="absolute top-0 left-6 h-1 w-16 bg-gradient-to-r from-red-600 to-orange-500"></div>
          <div className="absolute bottom-0 right-6 h-1 w-16 bg-gradient-to-r from-orange-500 to-red-600"></div>
          
          <CardContent className="py-6 relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="flex items-center">
                <div className="mr-3 h-10 w-10 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center hover:scale-110 transition-transform duration-300">
                  <FaChartBar className="text-white text-lg" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                    Laporan Klinik
                  </h1>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    <Link href="/klinik" className="hover:text-red-600 transition-colors flex items-center">
                      <FaStethoscope className="mr-1 h-3 w-3" />
                      <span>Klinik</span>
                    </Link>
                    <FaChevronRight className="mx-2 h-2 w-2" />
                    <span>Laporan</span>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-2 mt-4 md:mt-0">
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={fetchReportData}>
                  <FaSyncAlt className="mr-2 h-4 w-4" />
                  Refresh Data
                </Button>
                <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                  <FaDownload className="mr-2 h-4 w-4" />
                  Ekspor Laporan
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Date Range Selector */}
        <div className="flex justify-center mb-4">
          <div className="bg-white border border-red-100 p-1 rounded-lg inline-flex">
            {dateRanges.map((range) => (
              <button
                key={range.value}
                className={`px-4 py-2 text-sm rounded-md transition-all ${
                  dateRange === range.value
                    ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white font-medium'
                    : 'text-gray-600 hover:bg-red-50'
                }`}
                onClick={() => setDateRange(range.value)}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>
        
        {/* Tabs Navigation */}
        <Tabs defaultValue="overview" className="w-full" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-white border border-red-100 p-1 rounded-lg mb-6">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Ringkasan
            </TabsTrigger>
            <TabsTrigger 
              value="visits" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Kunjungan
            </TabsTrigger>
            <TabsTrigger 
              value="finance" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Keuangan
            </TabsTrigger>
            <TabsTrigger 
              value="services" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Layanan
            </TabsTrigger>
          </TabsList>
          
          {/* Overview Tab Content */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Card Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card: Total Visits */}
              <Card className="border-red-100 hover:shadow-md transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-800">Total Kunjungan</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-14 w-full bg-gray-100" />
                  ) : (
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold text-gray-800">
                        {reportData?.totalVisits || 0}
                      </div>
                      <div className="p-2 bg-red-50 rounded-lg">
                        <FaCalendarAlt className="h-6 w-6 text-red-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Card: Total Patients */}
              <Card className="border-red-100 hover:shadow-md transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-800">Total Pasien</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-14 w-full bg-gray-100" />
                  ) : (
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold text-gray-800">
                        {reportData?.totalPatients || 0}
                      </div>
                      <div className="p-2 bg-blue-50 rounded-lg">
                        <FaUsers className="h-6 w-6 text-blue-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Card: Total Income */}
              <Card className="border-red-100 hover:shadow-md transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-800">Total Pendapatan</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-14 w-full bg-gray-100" />
                  ) : (
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold text-gray-800">
                        {formatCurrency(reportData?.totalIncome || 0)}
                      </div>
                      <div className="p-2 bg-green-50 rounded-lg">
                        <FaMoneyBillWave className="h-6 w-6 text-green-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            
            {/* Department Distribution & Demographics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Visits by Department */}
              <Card className="border-red-100">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle>Kunjungan Berdasarkan Poli</CardTitle>
                    {reportData?.isFromMock && (
                      <Badge variant="outline" className="bg-orange-50 text-orange-600 border-orange-200">
                        Data Simulasi
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-2">
                      {[...Array(4)].map((_, index) => (
                        <Skeleton key={index} className="h-10 w-full bg-gray-100" />
                      ))}
                    </div>
                  ) : error ? (
                    <div className="text-center py-4 text-gray-500">{error}</div>
                  ) : reportData?.visitsByDepartment && reportData.visitsByDepartment.length > 0 ? (
                    <div className="space-y-4">
                      {reportData.visitsByDepartment.map((dept, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <div className="flex-grow">
                            <div className="flex justify-between text-sm mb-1">
                              <span className="font-medium text-gray-700">{dept.department}</span>
                              <span className="font-semibold text-gray-800">{dept.count} kunjungan</span>
                            </div>
                            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${
                                  index % 4 === 0 ? 'bg-red-500' :
                                  index % 4 === 1 ? 'bg-blue-500' :
                                  index % 4 === 2 ? 'bg-yellow-500' :
                                  'bg-green-500'
                                }`}
                                style={{ width: `${(dept.count / reportData.visitsByDepartment.reduce((sum, d) => sum + d.count, 0)) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">Tidak ada data kunjungan</div>
                  )}
                </CardContent>
                <CardFooter className="pt-0 justify-end">
                  <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                    Lihat Detail <FaChevronRight className="ml-1 h-3 w-3" />
                  </Button>
                </CardFooter>
              </Card>

              {/* Patient Demographics */}
              <Card className="border-red-100">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle>Demografi Pasien</CardTitle>
                    {reportData?.isFromMock && (
                      <Badge variant="outline" className="bg-orange-50 text-orange-600 border-orange-200">
                        Data Simulasi
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-2">
                      {[...Array(3)].map((_, index) => (
                        <Skeleton key={index} className="h-16 w-full bg-gray-100" />
                      ))}
                    </div>
                  ) : error ? (
                    <div className="text-center py-4 text-gray-500">{error}</div>
                  ) : reportData?.patientDemographics ? (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-sm font-medium text-gray-700 mb-2">Berdasarkan Jenis Kelamin</h3>
                        <div className="grid grid-cols-2 gap-2">
                          {reportData.patientDemographics.gender.map((item, index) => (
                            <div key={index} className="bg-gray-50 p-3 rounded-lg">
                              <div className="text-sm text-gray-500">{item.gender}</div>
                              <div className="text-lg font-semibold text-gray-800 mt-1">
                                {item.count} ({Math.round((item.count / reportData.patientDemographics.gender.reduce((sum, g) => sum + g.count, 0)) * 100)}%)
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-700 mb-2">Berdasarkan Kelompok Usia</h3>
                        <div className="grid grid-cols-2 gap-2">
                          {reportData.patientDemographics.ageGroups.map((group, index) => (
                            <div key={index} className="bg-gray-50 p-3 rounded-lg">
                              <div className="text-sm text-gray-500">{group.range}</div>
                              <div className="text-lg font-semibold text-gray-800 mt-1">
                                {group.count} ({Math.round((group.count / reportData.patientDemographics.ageGroups.reduce((sum, g) => sum + g.count, 0)) * 100)}%)
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">Tidak ada data demografi</div>
                  )}
                </CardContent>
                <CardFooter className="pt-0 justify-end">
                  <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                    Lihat Detail <FaChevronRight className="ml-1 h-3 w-3" />
                  </Button>
                </CardFooter>
              </Card>
            </div>
            
            {/* Popular Services */}
            <Card className="border-red-100">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle>Layanan Populer</CardTitle>
                  {reportData?.isFromMock && (
                    <Badge variant="outline" className="bg-orange-50 text-orange-600 border-orange-200">
                      Data Simulasi
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-2">
                    {[...Array(5)].map((_, index) => (
                      <Skeleton key={index} className="h-10 w-full bg-gray-100" />
                    ))}
                  </div>
                ) : error ? (
                  <div className="text-center py-4 text-gray-500">{error}</div>
                ) : reportData?.popularServices && reportData.popularServices.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-2 text-gray-500 font-medium">Layanan</th>
                          <th className="text-center py-3 px-2 text-gray-500 font-medium">Jumlah</th>
                          <th className="text-right py-3 px-2 text-gray-500 font-medium">Pendapatan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.popularServices.map((service, index) => (
                          <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-2 text-gray-800 font-medium">{service.service}</td>
                            <td className="py-3 px-2 text-center text-gray-700">{service.count}</td>
                            <td className="py-3 px-2 text-right text-gray-800 font-medium">{formatCurrency(service.revenue)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500">Tidak ada data layanan</div>
                )}
              </CardContent>
              <CardFooter className="pt-0 justify-end">
                <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                  Lihat Semua <FaChevronRight className="ml-1 h-3 w-3" />
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          {/* Visits Tab Content */}
          <TabsContent value="visits" className="space-y-6">
            <Card className="border-red-100">
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <CardTitle>Laporan Kunjungan</CardTitle>
                    <CardDescription>
                      Data kunjungan pasien berdasarkan periode
                    </CardDescription>
                  </div>
                  <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700">
                    <FaFilter className="mr-2 h-4 w-4" />
                    Filter
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {reportData?.recentVisits && reportData.recentVisits.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-2 text-gray-500 font-medium">Nama Pasien</th>
                          <th className="text-left py-3 px-2 text-gray-500 font-medium">Poli</th>
                          <th className="text-left py-3 px-2 text-gray-500 font-medium">Tanggal</th>
                          <th className="text-left py-3 px-2 text-gray-500 font-medium">Diagnosis</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.recentVisits.map((visit) => (
                          <tr key={visit.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-2 text-gray-800 font-medium">{visit.patientName}</td>
                            <td className="py-3 px-2 text-gray-700">{visit.department}</td>
                            <td className="py-3 px-2 text-gray-700">{new Date(visit.date).toLocaleDateString('id-ID')}</td>
                            <td className="py-3 px-2 text-gray-700">{visit.diagnosis}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <FaFileAlt className="mx-auto h-12 w-12 text-gray-300" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">Tidak ada data kunjungan</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Tidak ada kunjungan dalam periode yang dipilih
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Finance Tab Content */}
          <TabsContent value="finance" className="space-y-6">
            <Card className="border-red-100">
              <CardHeader>
                <CardTitle>Laporan Keuangan</CardTitle>
                <CardDescription>
                  Analisa keuangan dan pendapatan klinik
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-10">
                  <FaMoneyBillWave className="mx-auto h-12 w-12 text-gray-300" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Modul Laporan Keuangan</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Untuk melihat laporan keuangan lengkap, silakan gunakan modul Laporan Keuangan
                  </p>
                  <div className="mt-6">
                    <Link href="/finance/reports">
                      <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                        Buka Laporan Keuangan
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Services Tab Content */}
          <TabsContent value="services" className="space-y-6">
            <Card className="border-red-100">
              <CardHeader>
                <CardTitle>Layanan Klinik</CardTitle>
                <CardDescription>
                  Analisa layanan populer berdasarkan penggunaan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-10">
                  <FaFileMedical className="mx-auto h-12 w-12 text-gray-300" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Modul Layanan Klinik</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Untuk melihat laporan layanan klinik lengkap, silakan gunakan modul Layanan Klinik
                  </p>
                  <div className="mt-6">
                    <Link href="/klinik/services">
                      <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                        Kelola Layanan Klinik
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default KlinikLaporanPage;
