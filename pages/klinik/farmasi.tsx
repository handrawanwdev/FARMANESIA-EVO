import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import axios from 'axios';
import { 
  FaStethoscope, FaPills, FaBoxOpen, FaSearch, 
  FaFilter, FaSyncAlt, FaChevronRight, FaClipboardList 
} from 'react-icons/fa';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

// Import layout
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

// Interface for medicine data
interface Medicine {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  price: number;
  expiryDate: Date;
  location: string;
}

// Interface for statistics
interface PharmacyStats {
  totalProducts: number;
  lowStockProducts: number;
  expiringProducts: number;
  recentMovements: {
    id: string;
    productName: string;
    quantity: number;
    type: string;
    department: string;
    date: Date;
  }[];
  isFromMock: boolean;
}

const KlinikFarmasiPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [filteredMedicines, setFilteredMedicines] = useState<Medicine[]>([]);
  const [stats, setStats] = useState<PharmacyStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Load inventory data on component mount
  useEffect(() => {
    const fetchInventoryData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const statsResponse = await axios.get('/api/clinic/integration/inventory');
        setStats(statsResponse.data);
        
        // Fetch medicines data (this would be a separate endpoint in a real app)
        const medicinesResponse = await axios.get('/api/pharmacy/medicines');
        setMedicines(medicinesResponse.data.medicines || []);
        setFilteredMedicines(medicinesResponse.data.medicines || []);
      } catch (err) {
        console.error('Error fetching pharmacy data:', err);
        setError('Gagal memuat data farmasi. Silakan coba lagi.');
        
        // Fallback to mock data if API fails
        setMedicines(mockMedicines);
        setFilteredMedicines(mockMedicines);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchInventoryData();
  }, []);
  
  // Filter medicines when search term changes
  useEffect(() => {
    if (searchTerm) {
      const filtered = medicines.filter(medicine => 
        medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        medicine.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMedicines(filtered);
    } else {
      setFilteredMedicines(medicines);
    }
  }, [searchTerm, medicines]);
  
  // Mock medicines data for fallback
  const mockMedicines: Medicine[] = [
    { id: '1', name: 'Paracetamol 500mg', category: 'Analgesik', stock: 120, unit: 'Tablet', price: 5000, expiryDate: new Date('2025-12-31'), location: 'Rak A1' },
    { id: '2', name: 'Amoxicillin 500mg', category: 'Antibiotik', stock: 85, unit: 'Kapsul', price: 12000, expiryDate: new Date('2025-08-15'), location: 'Rak B2' },
    { id: '3', name: 'Omeprazole 20mg', category: 'Antasida', stock: 45, unit: 'Kapsul', price: 15000, expiryDate: new Date('2025-10-20'), location: 'Rak C3' },
    { id: '4', name: 'Cetirizine 10mg', category: 'Antihistamin', stock: 60, unit: 'Tablet', price: 8000, expiryDate: new Date('2026-01-10'), location: 'Rak D4' },
    { id: '5', name: 'Ibuprofen 400mg', category: 'Analgesik', stock: 95, unit: 'Tablet', price: 6000, expiryDate: new Date('2025-11-05'), location: 'Rak A2' },
    { id: '6', name: 'Vitamin C 500mg', category: 'Suplemen', stock: 150, unit: 'Tablet', price: 25000, expiryDate: new Date('2025-09-25'), location: 'Rak E1' },
    { id: '7', name: 'Ambroxol Sirup 30mg/5ml', category: 'Batuk & Flu', stock: 30, unit: 'Botol', price: 35000, expiryDate: new Date('2025-07-18'), location: 'Rak F2' },
    { id: '8', name: 'Calcium Lactate 500mg', category: 'Suplemen', stock: 70, unit: 'Tablet', price: 18000, expiryDate: new Date('2025-12-12'), location: 'Rak E2' },
  ];
  
  // Format currency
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
        <title>Farmasi Klinik | FARMANESIA-EVO</title>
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
                  <FaPills className="text-white text-lg" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                    Farmasi Klinik
                  </h1>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    <Link href="/klinik" className="hover:text-red-600 transition-colors flex items-center">
                      <FaStethoscope className="mr-1 h-3 w-3" />
                      <span>Klinik</span>
                    </Link>
                    <FaChevronRight className="mx-2 h-2 w-2" />
                    <span>Farmasi</span>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-2 mt-4 md:mt-0">
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700">
                  <FaSyncAlt className="mr-2 h-4 w-4" />
                  Refresh Data
                </Button>
                <Link href="/pharmacy">
                  <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                    Buka Modul Farmasi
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
              value="medicines" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Daftar Obat
            </TabsTrigger>
            <TabsTrigger 
              value="prescriptions" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Resep Aktif
            </TabsTrigger>
          </TabsList>
          
          {/* Overview Tab Content */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Card Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card: Total Products */}
              <Card className="border-red-100 hover:shadow-md transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-800">Total Produk Farmasi</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-14 w-full bg-gray-100" />
                  ) : (
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold text-gray-800">
                        {stats?.totalProducts || 0}
                      </div>
                      <div className="p-2 bg-red-50 rounded-lg">
                        <FaBoxOpen className="h-6 w-6 text-red-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Card: Low Stock Products */}
              <Card className="border-red-100 hover:shadow-md transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-800">Stok Menipis</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-14 w-full bg-gray-100" />
                  ) : (
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold text-gray-800">
                        {stats?.lowStockProducts || 0}
                      </div>
                      <div className="p-2 bg-yellow-50 rounded-lg">
                        <FaBoxOpen className="h-6 w-6 text-yellow-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Card: Expiring Products */}
              <Card className="border-red-100 hover:shadow-md transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-800">Segera Kadaluarsa</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-14 w-full bg-gray-100" />
                  ) : (
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold text-gray-800">
                        {stats?.expiringProducts || 0}
                      </div>
                      <div className="p-2 bg-orange-50 rounded-lg">
                        <FaClipboardList className="h-6 w-6 text-orange-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            
            {/* Recent Stock Movements */}
            <Card className="border-red-100">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle>Pergerakan Stok Terbaru</CardTitle>
                  {stats?.isFromMock && (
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
                      <Skeleton key={index} className="h-16 w-full bg-gray-100" />
                    ))}
                  </div>
                ) : error ? (
                  <div className="text-center py-4 text-gray-500">{error}</div>
                ) : stats?.recentMovements && stats.recentMovements.length > 0 ? (
                  <div className="space-y-4">
                    {stats.recentMovements.map((movement) => (
                      <div key={movement.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                        <div className="flex items-center">
                          <div className={`p-2 rounded-lg ${movement.type === 'OUT' ? 'bg-red-50' : 'bg-green-50'}`}>
                            <FaBoxOpen className={`h-5 w-5 ${movement.type === 'OUT' ? 'text-red-500' : 'text-green-500'}`} />
                          </div>
                          <div className="ml-3">
                            <div className="font-medium text-gray-800">{movement.productName}</div>
                            <div className="text-sm text-gray-500">
                              {movement.department} • {new Date(movement.date).toLocaleDateString('id-ID')}
                            </div>
                          </div>
                        </div>
                        <div className={`font-semibold ${movement.type === 'OUT' ? 'text-red-500' : 'text-green-500'}`}>
                          {movement.type === 'OUT' ? '-' : '+'}{movement.quantity}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500">Tidak ada pergerakan stok terbaru</div>
                )}
              </CardContent>
              <CardFooter className="pt-0 justify-end">
                <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                  Lihat Semua <FaChevronRight className="ml-1 h-3 w-3" />
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          {/* Medicines Tab Content */}
          <TabsContent value="medicines" className="space-y-6">
            <Card className="border-red-100">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle>Daftar Obat & Alat Kesehatan</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 mb-4">
                  <div className="relative flex-grow">
                    <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <Input 
                      type="text" 
                      placeholder="Cari obat berdasarkan nama atau kategori..."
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
                
                <div className="rounded-md border border-gray-100 overflow-hidden">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="font-semibold text-gray-700">Nama Produk</TableHead>
                          <TableHead className="font-semibold text-gray-700">Kategori</TableHead>
                          <TableHead className="font-semibold text-gray-700 text-center">Stok</TableHead>
                          <TableHead className="font-semibold text-gray-700">Satuan</TableHead>
                          <TableHead className="font-semibold text-gray-700 text-right">Harga</TableHead>
                          <TableHead className="font-semibold text-gray-700">Kadaluarsa</TableHead>
                          <TableHead className="font-semibold text-gray-700">Lokasi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          Array.from({ length: 5 }).map((_, index) => (
                            <TableRow key={index} className="animate-pulse">
                              <TableCell colSpan={7} className="p-2">
                                <div className="h-10 bg-gray-100 rounded"></div>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : filteredMedicines.length > 0 ? (
                          filteredMedicines.map((medicine) => (
                            <TableRow key={medicine.id} className="hover:bg-gray-50">
                              <TableCell className="font-medium text-gray-800">{medicine.name}</TableCell>
                              <TableCell>{medicine.category}</TableCell>
                              <TableCell className="text-center">
                                <span className={`font-medium ${medicine.stock < 20 ? 'text-red-600' : medicine.stock < 50 ? 'text-yellow-600' : 'text-green-600'}`}>
                                  {medicine.stock}
                                </span>
                              </TableCell>
                              <TableCell>{medicine.unit}</TableCell>
                              <TableCell className="text-right">{formatCurrency(medicine.price)}</TableCell>
                              <TableCell>
                                {new Date(medicine.expiryDate).toLocaleDateString('id-ID')}
                              </TableCell>
                              <TableCell>{medicine.location}</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center py-4 text-gray-500">
                              {searchTerm ? 'Tidak ada obat yang sesuai dengan pencarian' : 'Tidak ada data obat tersedia'}
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-0 justify-end">
                <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                  Lihat Semua <FaChevronRight className="ml-1 h-3 w-3" />
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          {/* Prescriptions Tab Content */}
          <TabsContent value="prescriptions" className="space-y-6">
            <Card className="border-red-100">
              <CardHeader>
                <CardTitle>Resep Aktif</CardTitle>
                <CardDescription>
                  Daftar resep yang perlu diproses dari dokter
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center py-10">
                <FaClipboardList className="mx-auto h-12 w-12 text-gray-300" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Fitur Resep Aktif Tersedia di Modul Utama Farmasi</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Untuk melihat dan memproses resep aktif, silakan akses melalui modul utama Farmasi
                </p>
                <div className="mt-6">
                  <Link href="/pharmacy">
                    <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                      Buka Modul Farmasi
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default KlinikFarmasiPage;
