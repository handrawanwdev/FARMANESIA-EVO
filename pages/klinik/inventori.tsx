import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import axios from 'axios';
import { 
  FaStethoscope, FaBoxes, FaBoxOpen, FaExclamationTriangle,
  FaLayerGroup, FaExclamationCircle, FaSearch, FaFilter, 
  FaSyncAlt, FaChevronRight, FaWarehouse, FaThermometerHalf,
  FaClipboardCheck, FaCalendarDay
} from 'react-icons/fa';
import { 
  Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

// Import layout
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

// Interface untuk data dari API inventory
interface InventoryData {
  totalProducts: number;
  lowStockProducts: number;
  expiringProducts: number;
  categoriesCount: number;
  recentMovements: {
    id: string;
    productName: string;
    quantity: number;
    type: string;
    department: string;
    date: Date;
  }[];
  topPrescribedProducts: {
    id: string;
    name: string;
    count: number;
    stock: number;
  }[];
  isFromMock: boolean;
}

// Mock data untuk product categories
const mockCategories = [
  { id: '1', name: 'Obat Resep', count: 152, color: 'bg-red-500' },
  { id: '2', name: 'Obat Bebas', count: 97, color: 'bg-blue-500' },
  { id: '3', name: 'Obat Bebas Terbatas', count: 43, color: 'bg-yellow-500' },
  { id: '4', name: 'Alat Kesehatan', count: 32, color: 'bg-green-500' },
  { id: '5', name: 'Elektromedik', count: 18, color: 'bg-purple-500' },
  { id: '6', name: 'Laboratorium', count: 27, color: 'bg-indigo-500' },
];

// Mock data untuk stocktake status
const mockStocktakeStatus = {
  inProgress: false,
  lastCompleted: new Date(new Date().setDate(new Date().getDate() - 15)),
  lastVariance: 2.3,
  nextScheduled: new Date(new Date().setDate(new Date().getDate() + 15)),
};

const KlinikInventoriPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [inventoryData, setInventoryData] = useState<InventoryData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Fungsi untuk memuat data inventory
  const fetchInventoryData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/clinic/integration/inventory');
      setInventoryData(response.data);
    } catch (err) {
      setError('Gagal memuat data inventori. Silakan coba lagi nanti.');
      console.error('Error fetching inventory data:', err);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Memuat data saat komponen dimuat
  useEffect(() => {
    fetchInventoryData();
  }, []);

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Inventori Obat & Alkes Klinik | FARMANESIA-EVO</title>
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
                  <FaBoxes className="text-white text-lg" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                    Inventori Obat & Alkes
                  </h1>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    <Link href="/klinik" className="hover:text-red-600 transition-colors flex items-center">
                      <FaStethoscope className="mr-1 h-3 w-3" />
                      <span>Klinik</span>
                    </Link>
                    <FaChevronRight className="mx-2 h-2 w-2" />
                    <span>Inventori</span>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-2 mt-4 md:mt-0">
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={fetchInventoryData}>
                  <FaSyncAlt className="mr-2 h-4 w-4" />
                  Refresh Data
                </Button>
                <Link href="/inventory">
                  <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                    Buka Modul Inventori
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
              value="categories" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Kategori
            </TabsTrigger>
            <TabsTrigger 
              value="stocktake" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Stock Opname
            </TabsTrigger>
          </TabsList>
          
          {/* Overview Tab Content */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Card Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Card: Total Products */}
              <Card className="border-red-100 hover:shadow-md transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-800">Total Produk</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-14 w-full bg-gray-100" />
                  ) : (
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold text-gray-800">
                        {inventoryData?.totalProducts || 0}
                      </div>
                      <div className="p-2 bg-red-50 rounded-lg">
                        <FaBoxOpen className="h-6 w-6 text-red-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Card: Low Stock */}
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
                        {inventoryData?.lowStockProducts || 0}
                      </div>
                      <div className="p-2 bg-yellow-50 rounded-lg">
                        <FaExclamationTriangle className="h-6 w-6 text-yellow-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Card: Expiring Soon */}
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
                        {inventoryData?.expiringProducts || 0}
                      </div>
                      <div className="p-2 bg-red-50 rounded-lg">
                        <FaExclamationCircle className="h-6 w-6 text-red-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Card: Categories */}
              <Card className="border-red-100 hover:shadow-md transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-800">Kategori</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-14 w-full bg-gray-100" />
                  ) : (
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold text-gray-800">
                        {inventoryData?.categoriesCount || 0}
                      </div>
                      <div className="p-2 bg-blue-50 rounded-lg">
                        <FaLayerGroup className="h-6 w-6 text-blue-500" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            
            {/* Recent Movements & Top Prescribed */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Movements from Clinic */}
              <Card className="border-red-100">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle>Pergerakan Stok Terbaru</CardTitle>
                    {inventoryData?.isFromMock && (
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
                  ) : inventoryData?.recentMovements && inventoryData.recentMovements.length > 0 ? (
                    <div className="space-y-4">
                      {inventoryData.recentMovements.map((movement) => (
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

              {/* Top Prescribed Products */}
              <Card className="border-red-100">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle>Obat yang Sering Diresepkan</CardTitle>
                    {inventoryData?.isFromMock && (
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
                  ) : inventoryData?.topPrescribedProducts && inventoryData.topPrescribedProducts.length > 0 ? (
                    <div className="space-y-4">
                      {inventoryData.topPrescribedProducts.map((product) => (
                        <div key={product.id} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium text-gray-700">{product.name}</span>
                            <span className="font-semibold text-red-600">{product.count} resep</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <Progress value={(product.stock / 150) * 100} className="h-2 bg-gray-100" />
                            <span className="ml-2 text-xs text-gray-500">Stok: {product.stock}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">Tidak ada data produk yang diresepkan</div>
                  )}
                </CardContent>
                <CardFooter className="pt-0 justify-end">
                  <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                    Lihat Semua <FaChevronRight className="ml-1 h-3 w-3" />
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>
          
          {/* Categories Tab Content */}
          <TabsContent value="categories" className="space-y-6">
            <Card className="border-red-100">
              <CardHeader>
                <CardTitle>Kategori Produk</CardTitle>
                <CardDescription>
                  Distribusi produk berdasarkan kategori
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockCategories.map((category) => (
                    <Card key={category.id} className="border border-gray-100 hover:shadow-sm transition-all">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium text-gray-800">{category.name}</h3>
                          <span className="text-sm font-semibold text-gray-700">{category.count} produk</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${category.color}`}
                            style={{ width: `${(category.count / mockCategories.reduce((sum, cat) => sum + cat.count, 0)) * 100}%` }}
                          ></div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                <div className="mt-6 text-center">
                  <Link href="/inventory/products">
                    <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                      Lihat Semua Produk
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Stocktake Tab Content */}
          <TabsContent value="stocktake" className="space-y-6">
            <Card className="border-red-100">
              <CardHeader>
                <CardTitle>Stock Opname</CardTitle>
                <CardDescription>
                  Status dan jadwal stok opname
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="p-2 rounded-full bg-orange-100">
                      <FaWarehouse className="h-5 w-5 text-orange-600" />
                    </div>
                    <div className="ml-3">
                      <h3 className="font-medium text-gray-800">Status Stock Opname</h3>
                      <p className="text-sm text-gray-600">
                        {mockStocktakeStatus.inProgress ? 
                          'Sedang berlangsung' : 
                          'Tidak ada stock opname yang sedang berlangsung'}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="border border-gray-100">
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <div className="p-2 rounded-full bg-blue-50">
                          <FaClipboardCheck className="h-5 w-5 text-blue-500" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm text-gray-500">Stock Opname Terakhir</p>
                          <p className="font-medium text-gray-800">
                            {mockStocktakeStatus.lastCompleted.toLocaleDateString('id-ID')}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border border-gray-100">
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <div className="p-2 rounded-full bg-yellow-50">
                          <FaThermometerHalf className="h-5 w-5 text-yellow-500" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm text-gray-500">Variance Terakhir</p>
                          <p className="font-medium text-gray-800">
                            {mockStocktakeStatus.lastVariance}%
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border border-gray-100">
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <div className="p-2 rounded-full bg-green-50">
                          <FaCalendarDay className="h-5 w-5 text-green-500" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm text-gray-500">Stock Opname Berikutnya</p>
                          <p className="font-medium text-gray-800">
                            {mockStocktakeStatus.nextScheduled.toLocaleDateString('id-ID')}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="flex justify-center">
                  <Link href="/inventory/stocktake">
                    <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                      Buka Modul Stock Opname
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

export default KlinikInventoriPage;
