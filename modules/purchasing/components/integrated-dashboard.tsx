import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from '@/components/ui/use-toast';
import { 
  FaBoxes, FaShoppingCart, FaChartLine, FaMoneyBillWave, 
  FaExchangeAlt, FaExclamationTriangle, FaPlus, FaSync
} from 'react-icons/fa';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { fetchInventoryProducts, getLowStockProducts } from '../utils/inventory-integration';
import { getPurchaseInvoices } from '../utils/finance-integration';
import { getTopSellingProducts, optimizePurchaseOrder } from '../utils/pos-integration';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

// Helper function untuk format mata uang
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);
};

export function IntegratedDashboard() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [topSellingProducts, setTopSellingProducts] = useState<any[]>([]);
  const [unpaidInvoices, setUnpaidInvoices] = useState<any[]>([]);
  const [recentPurchaseOrders, setRecentPurchaseOrders] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalPO: 0,
    pendingApproval: 0,
    pendingReceival: 0,
    pendingPayment: 0,
    totalProductCount: 0
  });

  // Refresh timer untuk data otomatis
  const [refreshInterval, setRefreshInterval] = useState<number>(300); // 5 menit dalam detik
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [refreshCountdown, setRefreshCountdown] = useState<number>(refreshInterval);

  // Fungsi untuk manual refresh data
  const handleManualRefresh = useCallback(() => {
    fetchAllData();
    setLastRefresh(new Date());
    setRefreshCountdown(refreshInterval);
    toast({
      title: "Data Diperbarui",
      description: "Semua data dashboard telah diperbarui",
    });
  }, [refreshInterval]);

  // Countdown timer untuk auto refresh
  useEffect(() => {
    const timer = setInterval(() => {
      setRefreshCountdown((prev) => {
        if (prev <= 1) {
          fetchAllData();
          setLastRefresh(new Date());
          return refreshInterval;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [refreshInterval]);

  // Fungsi utama untuk fetch semua data
  const fetchAllData = useCallback(() => {
    fetchInventoryData();
    fetchPOSData();
    fetchFinanceData();
  }, []);

  // Fetch data awal saat komponen mount
  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Fungsi untuk mengambil data dari inventory
  const fetchInventoryData = async () => {
    setIsLoading(prev => ({ ...prev, inventory: true }));
    try {
      const { getLowStockProducts, getExpiringSoonProducts } = await import('../utils/inventory-integration');
      const lowStockData = await getLowStockProducts(10);
      const expiringData = await getExpiringSoonProducts(10);

      setLowStockProducts(lowStockData);
      setExpiringSoonProducts(expiringData);
    } catch (error) {
      console.error('Error fetching inventory data:', error);
      toast({
        title: "Error",
        description: "Gagal memuat data inventory",
        variant: "destructive",
      });
    } finally {
      setIsLoading(prev => ({ ...prev, inventory: false }));
    }
  };

  // Fungsi untuk mengambil data dari POS
  const fetchPOSData = async () => {
    setIsLoading(prev => ({ ...prev, pos: true }));
    try {
      const { getTopSellingProducts } = await import('../utils/pos-integration');
      const topSellingData = await getTopSellingProducts(10);

      setTopSellingProducts(topSellingData);
    } catch (error) {
      console.error('Error fetching POS data:', error);
      toast({
        title: "Error",
        description: "Gagal memuat data POS",
        variant: "destructive",
      });
    } finally {
      setIsLoading(prev => ({ ...prev, pos: false }));
    }
  };

  // Fungsi untuk mengambil data dari finance
  const fetchFinanceData = async () => {
    setIsLoading(prev => ({ ...prev, finance: true }));
    try {
      const { getPurchaseInvoices } = await import('../utils/finance-integration');
      const unpaidInvoicesData = await getPurchaseInvoices(10);

      setUnpaidInvoices(unpaidInvoicesData);
    } catch (error) {
      console.error('Error fetching finance data:', error);
      toast({
        title: "Error",
        description: "Gagal memuat data finance",
        variant: "destructive",
      });
    } finally {
      setIsLoading(prev => ({ ...prev, finance: false }));
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { 
      style: 'currency', 
      currency: 'IDR',
      maximumFractionDigits: 0 
    }).format(amount);
  };

  // Create quick PO for low stock products
  const createQuickPO = async (products: any[]) => {
    try {
      toast({
        title: 'Membuat PO Cepat',
        description: 'Mempersiapkan pesanan pembelian...',
      });
      
      // Navigate to new PO page with pre-filled products
      // This would typically involve routing in a real application
      console.log('Creating quick PO for products:', products);
      
      // Display success message
      toast({
        title: 'PO Cepat Siap',
        description: `${products.length} produk telah ditambahkan ke pesanan baru`,
        variant: 'default'
      });
    } catch (error) {
      console.error('Error creating quick PO:', error);
      toast({
        title: 'Gagal Membuat PO Cepat',
        description: 'Terjadi kesalahan saat membuat pesanan. Silakan coba lagi.',
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Dashboard Purchasing Terintegrasi</h1>
          <p className="text-gray-500 mt-1">
            Integrasi data antara Purchasing, Inventory, POS, dan Finance
          </p>
        </div>
        <Button 
          onClick={() => window.location.reload()} 
          className="bg-gradient-to-r from-red-600 to-orange-500 text-white"
        >
          <FaSync className="mr-2 h-4 w-4" /> Refresh Data
        </Button>
      </div>
      
      {/* Tabs Navigation */}
      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-4 bg-gray-50 p-1 rounded-lg border border-red-100">
          <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
            Gambaran Umum
          </TabsTrigger>
          <TabsTrigger value="inventory" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
            Integrasi Inventory
          </TabsTrigger>
          <TabsTrigger value="pos" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
            Integrasi POS
          </TabsTrigger>
          <TabsTrigger value="finance" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
            Integrasi Finance
          </TabsTrigger>
        </TabsList>
        
        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Purchase Orders */}
            <Card className="border-red-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Total PO</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-bold">{stats.totalPO}</div>
                  <FaShoppingCart className="h-5 w-5 text-red-600" />
                </div>
                <div className="mt-4 flex justify-between items-center text-sm">
                  <div className="text-gray-500">Purchase Orders</div>
                  <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Aktif</Badge>
                </div>
              </CardContent>
            </Card>
            
            {/* Card 2: Pending Approvals */}
            <Card className="border-red-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Menunggu Persetujuan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-bold">{stats.pendingApproval}</div>
                  <div className="h-5 w-5 text-yellow-500">
                    <FaExclamationTriangle />
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center text-sm">
                  <div className="text-gray-500">Purchase Orders</div>
                  <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>
                </div>
              </CardContent>
            </Card>
            
            {/* Card 3: Pending Receivals */}
            <Card className="border-red-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Menunggu Penerimaan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-bold">{stats.pendingReceival}</div>
                  <div className="h-5 w-5 text-blue-600">
                    <FaBoxes />
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center text-sm">
                  <div className="text-gray-500">Purchase Orders</div>
                  <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Dalam Proses</Badge>
                </div>
              </CardContent>
            </Card>
            
            {/* Card 4: Pending Payments */}
            <Card className="border-red-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Menunggu Pembayaran</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-bold">{stats.pendingPayment}</div>
                  <div className="h-5 w-5 text-red-600">
                    <FaMoneyBillWave />
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center text-sm">
                  <div className="text-gray-500">Faktur</div>
                  <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Perlu Tindakan</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Recent Purchase Orders */}
            <Card className="border-red-100">
              <CardHeader className="pb-2 border-b border-red-100">
                <CardTitle className="flex items-center text-gray-800">
                  <FaShoppingCart className="mr-2 h-5 w-5 text-red-600" />
                  Pesanan Pembelian Terbaru
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>PO Number</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentPurchaseOrders.map((po) => (
                      <TableRow key={po.id}>
                        <TableCell className="font-medium">{po.poNumber}</TableCell>
                        <TableCell>{po.supplierName}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              po.status === 'pending-approval'
                                ? 'bg-yellow-100 text-yellow-800'
                                : po.status === 'approved'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-green-100 text-green-800'
                            }
                          >
                            {po.status === 'pending-approval'
                              ? 'Menunggu Persetujuan'
                              : po.status === 'approved'
                              ? 'Disetujui'
                              : 'Diterima'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(po.totalAmount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
              <CardFooter className="border-t border-red-100 pt-4">
                <Button variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50">
                  Lihat Semua Pesanan
                </Button>
              </CardFooter>
            </Card>
            
            {/* Low Stock Products */}
            <Card className="border-red-100">
              <CardHeader className="pb-2 border-b border-red-100">
                <CardTitle className="flex items-center text-gray-800">
                  <FaExclamationTriangle className="mr-2 h-5 w-5 text-red-600" />
                  Produk Stok Menipis
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produk</TableHead>
                      <TableHead>Stok</TableHead>
                      <TableHead>Min. Stok</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lowStockProducts.slice(0, 5).map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{product.stock} {product.unit}</TableCell>
                        <TableCell>{product.minStock} {product.unit}</TableCell>
                        <TableCell className="text-right">
                          <Badge
                            className={
                              product.stock <= (product.minStock / 2)
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }
                          >
                            {product.stock <= (product.minStock / 2) ? 'Kritis' : 'Rendah'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
              <CardFooter className="border-t border-red-100 pt-4">
                <Button 
                  className="w-full bg-gradient-to-r from-red-600 to-orange-500 text-white"
                  onClick={() => createQuickPO(lowStockProducts)}
                >
                  <FaPlus className="mr-2 h-4 w-4" /> Buat PO untuk Produk Ini
                </Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
        
        {/* POS Tab */}
        <TabsContent value="pos" className="mt-6">
          <Card className="border-red-100">
            <CardHeader className="pb-4 border-b border-red-100">
              <CardTitle className="flex items-center text-gray-800">
                <FaChartLine className="mr-2 h-5 w-5 text-red-600" />
                Integrasi dengan Point of Sales
              </CardTitle>
              <CardDescription>
                Analisis penjualan untuk optimasi pembelian produk dan persediaan
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Top Selling Products</h3>
                  <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                    <FaSync className="mr-2 h-4 w-4" /> Refresh Data
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Top Selling Products Chart */}
                  <Card className="border-red-100 p-4">
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-700">Produk Terlaris (30 Hari Terakhir)</h4>
                      
                      {topSellingProducts.map((product, index) => (
                        <div key={product.productId} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>{product.productName}</span>
                            <span className="font-medium">{product.totalSold} unit</span>
                          </div>
                          <Progress 
                            value={index === 0 ? 100 : Math.round((product.totalSold / topSellingProducts[0].totalSold) * 100)} 
                            className="h-2 bg-red-100" 
                            indicatorClassName={`bg-gradient-to-r from-red-600 to-orange-500`} 
                          />
                        </div>
                      ))}
                      
                      <div className="pt-2">
                        <Button variant="outline" size="sm" className="w-full border-red-200 text-red-600 hover:bg-red-50">
                          Lihat Semua Produk Terlaris
                        </Button>
                      </div>
                    </div>
                  </Card>
                  
                  {/* Sales vs Stock Status */}
                  <Card className="border-red-100 p-4">
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-700">Status Stok vs Penjualan</h4>
                      
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Produk</TableHead>
                            <TableHead>Avg. Penjualan/Hari</TableHead>
                            <TableHead>Stok</TableHead>
                            <TableHead className="text-right">Estimasi Habis</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {topSellingProducts.slice(0, 4).map((product) => (
                            <TableRow key={product.productId}>
                              <TableCell className="font-medium">{product.productName}</TableCell>
                              <TableCell>{product.averagePerDay} unit</TableCell>
                              <TableCell>
                                {lowStockProducts.find(p => p.id === product.productId)?.stock || 'N/A'} unit
                              </TableCell>
                              <TableCell className="text-right">
                                <Badge
                                  className={
                                    !lowStockProducts.find(p => p.id === product.productId)?.stock ? 'bg-gray-100 text-gray-800' :
                                    lowStockProducts.find(p => p.id === product.productId)?.stock / product.averagePerDay < 7
                                      ? 'bg-red-100 text-red-800'
                                      : lowStockProducts.find(p => p.id === product.productId)?.stock / product.averagePerDay < 14
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : 'bg-green-100 text-green-800'
                                  }
                                >
                                  {!lowStockProducts.find(p => p.id === product.productId)?.stock ? 'Unknown' :
                                    Math.floor(lowStockProducts.find(p => p.id === product.productId)?.stock / product.averagePerDay) || 0} hari
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </Card>
                </div>
                
                <div className="border-t border-red-100 pt-6">
                  <h3 className="text-lg font-medium mb-4">Forecast Pembelian</h3>
                  
                  <div className="bg-amber-50 border border-amber-200 rounded-md p-4 mb-6">
                    <div className="flex items-start">
                      <FaExclamationTriangle className="text-amber-500 mt-0.5 mr-3 h-5 w-5 flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-amber-800">Rekomendasi Optimalisasi Pembelian</h4>
                        <p className="text-sm text-amber-700 mt-1">
                          Berdasarkan data penjualan 30 hari terakhir, kami merekomendasikan penyesuaian jumlah beberapa produk pada pesanan pembelian selanjutnya.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produk</TableHead>
                        <TableHead>Penjualan Harian</TableHead>
                        <TableHead>Rekomendasi Order</TableHead>
                        <TableHead>Periode Pemenuhan</TableHead>
                        <TableHead className="text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {topSellingProducts.map((product) => {
                        const dailySales = product.averagePerDay || 1;
                        const recommendedOrder = Math.ceil(dailySales * 45); // 45 days supply
                        
                        return (
                          <TableRow key={product.productId}>
                            <TableCell className="font-medium">{product.productName}</TableCell>
                            <TableCell>{dailySales} unit/hari</TableCell>
                            <TableCell>
                              <div className="font-medium">{recommendedOrder} unit</div>
                              <div className="text-xs text-gray-500">untuk 45 hari</div>
                            </TableCell>
                            <TableCell>
                              <Badge className="bg-blue-100 text-blue-800">45 hari</Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
                                Tambahkan ke PO
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t border-red-100 pt-4 flex justify-between">
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                Lihat Analisis Lengkap
              </Button>
              <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                <FaPlus className="mr-2 h-4 w-4" /> Buat PO Berdasarkan Forecast
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Finance Tab */}
        <TabsContent value="finance" className="mt-6">
          <Card className="border-red-100">
            <CardHeader className="pb-4 border-b border-red-100">
              <CardTitle className="flex items-center text-gray-800">
                <FaMoneyBillWave className="mr-2 h-5 w-5 text-red-600" />
                Integrasi dengan Finance
              </CardTitle>
              <CardDescription>
                Faktur, pembayaran, dan pengeluaran terkait pembelian
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Faktur Belum Dibayar</h3>
                  <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                    <FaSync className="mr-2 h-4 w-4" /> Refresh Data
                  </Button>
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>No. Faktur</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Jatuh Tempo</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {unpaidInvoices.map((invoice) => {
                      const dueDate = new Date(invoice.dueDate);
                      const today = new Date();
                      const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
                      
                      return (
                        <TableRow key={invoice.id}>
                          <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                          <TableCell>{invoice.supplierName}</TableCell>
                          <TableCell>{format(new Date(invoice.date), 'dd MMM yyyy', { locale: id })}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {format(dueDate, 'dd MMM yyyy', { locale: id })}
                              {daysUntilDue <= 0 ? (
                                <Badge className="bg-red-100 text-red-800">Terlambat</Badge>
                              ) : daysUntilDue <= 7 ? (
                                <Badge className="bg-yellow-100 text-yellow-800">Segera</Badge>
                              ) : null}
                            </div>
                          </TableCell>
                          <TableCell>{formatCurrency(invoice.totalAmount)}</TableCell>
                          <TableCell>
                            <Badge className="bg-red-100 text-red-800">
                              {invoice.status === 'unpaid' ? 'Belum Dibayar' : 'Dibayar Sebagian'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
                              Bayar
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                
                <div className="border-t border-red-100 pt-6">
                  <h3 className="text-lg font-medium mb-4">Ringkasan Keuangan</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Outstanding Payable */}
                    <Card className="border-red-100">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Total Hutang</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {formatCurrency(unpaidInvoices.reduce((sum, inv) => sum + (inv.totalAmount - inv.paidAmount), 0))}
                        </div>
                        <div className="mt-4 flex justify-between items-center text-sm">
                          <div className="text-gray-500">Dari {unpaidInvoices.length} faktur</div>
                          <Badge className="bg-red-100 text-red-800">Unpaid</Badge>
                        </div>
                      </CardContent>
                    </Card>
                    
                    {/* This Month's Spending */}
                    <Card className="border-red-100">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Pengeluaran Bulan Ini</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(25600000)}</div>
                        <div className="mt-4 flex justify-between items-center text-sm">
                          <div className="text-gray-500">Dari 12 transaksi</div>
                          <div className="flex gap-1 items-center text-green-600">
                            <FaChartLine className="h-3 w-3" />
                            <span>+15%</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    {/* Budget Left */}
                    <Card className="border-red-100">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Sisa Budget Pembelian</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(45000000)}</div>
                        <div className="mt-2">
                          <Progress value={64} className="bg-red-100" indicatorClassName="bg-gradient-to-r from-red-600 to-orange-500" />
                        </div>
                        <div className="mt-2 flex justify-between items-center text-sm">
                          <div className="text-gray-500">64% tersisa</div>
                          <Badge className="bg-green-100 text-green-800">On track</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t border-red-100 pt-4 flex justify-between">
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                Lihat Semua Faktur
              </Button>
              <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                <FaPlus className="mr-2 h-4 w-4" /> Catat Pembayaran Baru
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Inventory Tab */}
        <TabsContent value="inventory" className="mt-6">
          <Card className="border-red-100">
            <CardHeader className="pb-4 border-b border-red-100">
              <CardTitle className="flex items-center text-gray-800">
                <FaBoxes className="mr-2 h-5 w-5 text-red-600" />
                Integrasi dengan Inventory
              </CardTitle>
              <CardDescription>
                Melihat stok produk dan mengelola persediaan dari modul purchasing
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="flex justify-between mb-6">
                  <h2 className="text-2xl font-bold tracking-tight">Dashboard Terintegrasi</h2>
                  <div className="flex items-center gap-2">
                    {(isLoading.inventory || isLoading.pos || isLoading.finance) && (
                      <div className="text-sm text-gray-500 flex items-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Memperbarui Data
                      </div>
                    )}
                    <div className="text-sm text-gray-500">
                      Auto-refresh: {Math.floor(refreshCountdown / 60)}:{(refreshCountdown % 60).toString().padStart(2, '0')}
                    </div>
                    <Button 
                      variant="outline" 
                      className="border-red-200 text-red-600 hover:bg-red-50"
                      onClick={handleManualRefresh}
                      disabled={isLoading.inventory || isLoading.pos || isLoading.finance}
                    >
                      <FaSync className="mr-2 h-4 w-4" /> Refresh Data
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="border border-green-100">
                    <CardHeader className="pb-2 bg-green-50">
                      <CardTitle className="text-sm font-medium text-green-600">Stok Tersedia</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="text-2xl font-bold text-green-700">85</div>
                      <Progress value={70} className="mt-2 bg-green-100" indicatorClassName="bg-green-500" />
                      <p className="text-sm text-gray-500 mt-2">70% dari total produk</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="border border-yellow-100">
                    <CardHeader className="pb-2 bg-yellow-50">
                      <CardTitle className="text-sm font-medium text-yellow-700">Stok Rendah</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="text-2xl font-bold text-yellow-700">25</div>
                      <Progress value={21} className="mt-2 bg-yellow-100" indicatorClassName="bg-yellow-500" />
                      <p className="text-sm text-gray-500 mt-2">21% dari total produk</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="border border-red-100">
                    <CardHeader className="pb-2 bg-red-50">
                      <CardTitle className="text-sm font-medium text-red-700">Stok Kritis</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="text-2xl font-bold text-red-700">10</div>
                      <Progress value={9} className="mt-2 bg-red-100" indicatorClassName="bg-red-500" />
                      <p className="text-sm text-gray-500 mt-2">9% dari total produk</p>
                    </CardContent>
                  </Card>
                </div>
                
                <Table>
                  <TableCaption>Daftar produk dengan status stok terkini</TableCaption>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nama Produk</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead>Stok Saat Ini</TableHead>
                      <TableHead>Min. Stok</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lowStockProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell>{product.stock} {product.unit}</TableCell>
                        <TableCell>{product.minStock} {product.unit}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              product.stock <= (product.minStock / 2)
                                ? 'bg-red-100 text-red-800'
                                : product.stock <= product.minStock
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-green-100 text-green-800'
                            }
                          >
                            {product.stock <= (product.minStock / 2)
                              ? 'Kritis'
                              : product.stock <= product.minStock
                              ? 'Rendah'
                              : 'Normal'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
                            Buat PO
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
            <CardFooter className="border-t border-red-100 pt-4 flex justify-between">
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                Lihat Semua Produk
              </Button>
              <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                <FaPlus className="mr-2 h-4 w-4" /> Buat PO untuk Semua Stok Rendah
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default IntegratedDashboard;
