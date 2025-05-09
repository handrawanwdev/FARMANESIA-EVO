import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import axios from 'axios';
import { 
  FaStethoscope, FaMoneyBillWave, FaReceipt, FaUsers,
  FaChartPie, FaCalendarDay, FaSyncAlt, FaChevronRight,
  FaSearch, FaFilter, FaCheck, FaHourglass
} from 'react-icons/fa';
import { 
  Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

// Import layout
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

// Interface untuk data dari API billing
interface BillingData {
  totalTransactions: number;
  pendingPayments: number;
  completedPayments: number;
  totalRevenue: number;
  averageTransactionValue: number;
  recentTransactions: {
    id: string;
    patientName: string;
    amount: number;
    status: string;
    serviceType: string;
    date: Date;
  }[];
  paymentMethodDistribution: {
    method: string;
    count: number;
    percentage: number;
  }[];
  serviceTypeDistribution: {
    type: string;
    count: number;
    revenue: number;
  }[];
  isFromMock: boolean;
}

const KlinikKasirPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [billingData, setBillingData] = useState<BillingData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Fungsi untuk memuat data billing
  const fetchBillingData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/clinic/integration/billing');
      setBillingData(response.data);
    } catch (err) {
      setError('Gagal memuat data billing. Silakan coba lagi nanti.');
      console.error('Error fetching billing data:', err);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Memuat data saat komponen dimuat
  useEffect(() => {
    fetchBillingData();
  }, []);

  // Fungsi untuk memformat angka sebagai mata uang
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Kasir & Billing Klinik | FARMANESIA-EVO</title>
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
                  <FaMoneyBillWave className="text-white text-lg" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                    Kasir & Billing Klinik
                  </h1>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    <Link href="/klinik" className="hover:text-red-600 transition-colors flex items-center">
                      <FaStethoscope className="mr-1 h-3 w-3" />
                      <span>Klinik</span>
                    </Link>
                    <FaChevronRight className="mx-2 h-2 w-2" />
                    <span>Kasir & Billing</span>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-2 mt-4 md:mt-0">
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={fetchBillingData}>
                  <FaSyncAlt className="mr-2 h-4 w-4" />
                  Refresh Data
                </Button>
                <Link href="/pos/kasir">
                  <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                    Buka Kasir
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
        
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
              value="transactions" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Transaksi
            </TabsTrigger>
            <TabsTrigger 
              value="patients" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Pasien
            </TabsTrigger>
          </TabsList>
          
          {/* Overview Tab Content */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Card Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Card: Total Transactions */}
              <Card className="border-red-100 hover:shadow-md transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-800">Total Transaksi</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-14 w-full bg-gray-100" />
                  ) : (
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold text-gray-800">
                        {billingData?.totalTransactions || 0}
                      </div>
                      <div className="p-2 bg-red-50 rounded-lg">
                        <FaReceipt className="h-6 w-6 text-red-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Card: Pending Payments */}
              <Card className="border-red-100 hover:shadow-md transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-800">Menunggu Pembayaran</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-14 w-full bg-gray-100" />
                  ) : (
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold text-gray-800">
                        {billingData?.pendingPayments || 0}
                      </div>
                      <div className="p-2 bg-yellow-50 rounded-lg">
                        <FaHourglass className="h-6 w-6 text-yellow-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Card: Completed Payments */}
              <Card className="border-red-100 hover:shadow-md transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-800">Pembayaran Selesai</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-14 w-full bg-gray-100" />
                  ) : (
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold text-gray-800">
                        {billingData?.completedPayments || 0}
                      </div>
                      <div className="p-2 bg-green-50 rounded-lg">
                        <FaCheck className="h-6 w-6 text-green-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Card: Total Revenue */}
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
                        {formatCurrency(billingData?.totalRevenue || 0)}
                      </div>
                      <div className="p-2 bg-blue-50 rounded-lg">
                        <FaMoneyBillWave className="h-6 w-6 text-blue-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recent Transactions & Payment Method Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Transactions */}
              <Card className="border-red-100">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle>Transaksi Terbaru</CardTitle>
                    {billingData?.isFromMock && (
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
                  ) : billingData?.recentTransactions && billingData.recentTransactions.length > 0 ? (
                    <div className="space-y-4">
                      {billingData.recentTransactions.map((transaction) => (
                        <div key={transaction.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                          <div className="flex items-center">
                            <div className={`p-2 rounded-lg ${transaction.status === 'PENDING' ? 'bg-yellow-50' : 'bg-green-50'}`}>
                              {transaction.status === 'PENDING' ? (
                                <FaHourglass className="h-5 w-5 text-yellow-500" />
                              ) : (
                                <FaCheck className="h-5 w-5 text-green-500" />
                              )}
                            </div>
                            <div className="ml-3">
                              <div className="font-medium text-gray-800">{transaction.patientName}</div>
                              <div className="text-sm text-gray-500">
                                {transaction.serviceType} • {new Date(transaction.date).toLocaleDateString('id-ID')}
                              </div>
                            </div>
                          </div>
                          <div className="font-semibold text-gray-800">
                            {formatCurrency(transaction.amount)}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">Tidak ada transaksi terbaru</div>
                  )}
                </CardContent>
                <CardFooter className="pt-0 justify-end">
                  <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                    Lihat Semua <FaChevronRight className="ml-1 h-3 w-3" />
                  </Button>
                </CardFooter>
              </Card>

              {/* Payment Method Distribution */}
              <Card className="border-red-100">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle>Distribusi Metode Pembayaran</CardTitle>
                    {billingData?.isFromMock && (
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
                  ) : billingData?.paymentMethodDistribution && billingData.paymentMethodDistribution.length > 0 ? (
                    <div className="space-y-4">
                      {billingData.paymentMethodDistribution.map((method, index) => (
                        <div key={index} className="flex items-center">
                          <div className="w-full">
                            <div className="flex justify-between text-sm">
                              <span className="font-medium text-gray-700">{method.method}</span>
                              <span className="font-semibold text-gray-800">{method.count} ({method.percentage}%)</span>
                            </div>
                            <div className="mt-1 h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${
                                  index === 0 ? 'bg-red-500' :
                                  index === 1 ? 'bg-blue-500' :
                                  index === 2 ? 'bg-yellow-500' :
                                  'bg-green-500'
                                }`}
                                style={{ width: `${method.percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">Tidak ada data distribusi metode pembayaran</div>
                  )}
                </CardContent>
                <CardFooter className="pt-0 justify-end">
                  <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                    Lihat Detail <FaChevronRight className="ml-1 h-3 w-3" />
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>
          
          {/* Transactions Tab Content */}
          <TabsContent value="transactions" className="space-y-6">
            <Card className="border-red-100">
              <CardHeader>
                <CardTitle>Daftar Transaksi</CardTitle>
                <CardDescription>
                  Manajemen transaksi klinik
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <div className="relative flex-grow">
                    <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <Input 
                      type="text" 
                      placeholder="Cari nama pasien atau tipe layanan..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700">
                    <FaFilter className="mr-2 h-4 w-4" />
                    Filter
                  </Button>
                </div>
                
                <div className="text-center py-10">
                  <FaReceipt className="mx-auto h-12 w-12 text-gray-300" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Fitur transaksi lengkap tersedia di modul Kasir</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Untuk melihat semua transaksi dan mengelolanya, silakan buka modul Kasir lengkap
                  </p>
                  <div className="mt-6">
                    <Link href="/pos/kasir">
                      <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                        Buka Modul Kasir
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Patients Tab Content */}
          <TabsContent value="patients" className="space-y-6">
            <Card className="border-red-100">
              <CardHeader>
                <CardTitle>Daftar Pasien</CardTitle>
                <CardDescription>
                  Manajemen data pasien klinik
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-10">
                  <FaUsers className="mx-auto h-12 w-12 text-gray-300" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Data pasien dikelola di modul Klinik</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Untuk mengelola data pasien lengkap, silakan akses melalui modul Klinik
                  </p>
                  <div className="mt-6">
                    <Link href="/klinik/patients">
                      <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                        Kelola Data Pasien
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

export default KlinikKasirPage;
