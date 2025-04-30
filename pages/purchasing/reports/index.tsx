import React, { useState, useEffect } from 'react'
import MainLayout from '@/components/layouts/main-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FaArrowLeft, FaFileExport, FaPrint, FaFilter, FaFileInvoice, FaClipboardList, FaChartBar, FaCalendarAlt } from 'react-icons/fa'
import Link from 'next/link'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import axios from 'axios'

const PurchasingReportsPage = () => {
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [filter, setFilter] = useState("");
  const [activeTab, setActiveTab] = useState("purchases");
  
  // State untuk menyimpan data dari API
  const [purchaseReports, setPurchaseReports] = useState([]);
  const [supplierReports, setSupplierReports] = useState([]);
  const [productReports, setProductReports] = useState([]);
  const [analyticsData, setAnalyticsData] = useState({
    monthlyPurchases: [],
    supplierDistribution: [],
    upcomingDeliveries: []
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Handle saat initializing data analytics
  useEffect(() => {
    // Set default analytics data awal saat component mount
    setAnalyticsData({
      monthlyPurchases: [65, 48, 72, 81, 56, 93, 88, 45, 53, 92, 76, 84],
      supplierDistribution: [
        { name: 'PT Kimia Farma', value: 30, color: 'from-red-600 to-red-400' },
        { name: 'PT Phapros', value: 25, color: 'from-orange-500 to-orange-300' },
        { name: 'PT Kalbe Farma', value: 20, color: 'from-amber-500 to-amber-300' },
        { name: 'PT Dexa Medica', value: 15, color: 'from-yellow-500 to-yellow-300' },
        { name: 'PT Sanbe Farma', value: 10, color: 'from-lime-500 to-lime-300' }
      ],
      upcomingDeliveries: [
        { id: 'PO-20250401-0001', date: '02/05/2025', supplier: 'PT Kimia Farma', status: 'on-time' },
        { id: 'PO-20250405-0002', date: '05/05/2025', supplier: 'PT Phapros', status: 'delayed' },
        { id: 'PO-20250410-0003', date: '08/05/2025', supplier: 'PT Kalbe Farma', status: 'on-time' },
        { id: 'PO-20250412-0004', date: '10/05/2025', supplier: 'PT Dexa Medica', status: 'on-time' },
        { id: 'PO-20250415-0005', date: '15/05/2025', supplier: 'PT Sanbe Farma', status: 'on-time' },
        { id: 'PO-20250418-0006', date: '17/05/2025', supplier: 'PT Kimia Farma', status: 'on-time' }
      ]
    });
  }, []);

  // Fetch data berdasarkan tab yang aktif
  useEffect(() => {
    const fetchReportData = async (reportType) => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Buat parameter query
        const params = new URLSearchParams();
        params.append('type', reportType);
        if (dateRange.start) params.append('startDate', dateRange.start);
        if (dateRange.end) params.append('endDate', dateRange.end);
        
        const response = await axios.get(`/api/purchasing/reports?${params.toString()}`);
        
        // Update state berdasarkan jenis report
        switch (reportType) {
          case 'purchases':
            setPurchaseReports(response.data);
            break;
          case 'suppliers':
            setSupplierReports(response.data);
            break;
          case 'products':
            setProductReports(response.data);
            break;
          case 'analytics':
            setAnalyticsData(response.data);
            break;
        }
      } catch (error) {
        console.error(`Error fetching ${reportType} reports:`, error);
        setError(`Gagal memuat data ${reportType}. Silakan coba lagi nanti.`);
      } finally {
        setIsLoading(false);
      }
    };
    
    // Fetch data ketika tab berubah atau filter tanggal diubah
    fetchReportData(activeTab);
  }, [activeTab, dateRange.start, dateRange.end]);

  // Function untuk memformat currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Handler untuk perubahan tab
  const handleTabChange = (value) => {
    setActiveTab(value);
  };

  return (
    <MainLayout title="Laporan Pembelian | FARMAX" description="Laporan pembelian dan analisis supplier">
      <div className="container mx-auto px-4 py-6 max-w-[1280px]">
        {/* Header with back button */}
        <div className="mb-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/purchasing">
              <Button variant="outline" size="icon" className="h-10 w-10 rounded-full border-red-200 hover:bg-red-50">
                <FaArrowLeft className="h-4 w-4 text-red-700" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Laporan Pembelian</h1>
              <p className="text-sm text-gray-500">Lihat laporan dan analisis pembelian dari supplier</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" className="text-sm h-9 px-4 border-red-200 hover:bg-red-50 text-red-700">
              <FaPrint className="mr-1.5 h-4 w-4" />
              Cetak
            </Button>
            <Button className="text-sm h-9 px-4 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white border-none">
              <FaFileExport className="mr-1.5 h-4 w-4" />
              Ekspor
            </Button>
          </div>
        </div>

        {/* Main content with tabs */}
        <Tabs defaultValue="purchases" value={activeTab} onValueChange={handleTabChange} className="space-y-6">
          {/* Filter toolbar */}
          <Card className="border-red-100 shadow-sm">
            <CardHeader className="pb-0">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <CardTitle className="text-lg font-medium flex items-center">
                  <FaFileInvoice className="mr-2 h-5 w-5 text-red-600" />
                  Jenis Laporan
                </CardTitle>
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full md:w-auto">
                  <div className="relative flex items-center">
                    <FaFilter className="absolute left-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Filter laporan..."
                      className="pl-9 h-9 w-full text-sm border-red-100 focus-visible:ring-red-300"
                      value={filter}
                      onChange={e => setFilter(e.target.value)}
                    />
                  </div>
                  <div className="flex space-x-2">
                    <Input
                      type="date"
                      placeholder="Tanggal Mulai"
                      value={dateRange.start}
                      onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                      className="h-9 text-sm border-red-100 w-36"
                    />
                    <Input
                      type="date"
                      placeholder="Tanggal Akhir"
                      value={dateRange.end}
                      onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                      className="h-9 text-sm border-red-100 w-36"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <TabsList className="bg-white border border-red-100 shadow-sm rounded-lg p-1">
                <TabsTrigger 
                  value="purchases"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white hover:bg-red-50 hover:text-red-600 rounded-md"
                >
                  Pembelian
                </TabsTrigger>
                <TabsTrigger 
                  value="suppliers"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white hover:bg-red-50 hover:text-red-600 rounded-md"
                >
                  Supplier
                </TabsTrigger>
                <TabsTrigger 
                  value="products"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white hover:bg-red-50 hover:text-red-600 rounded-md"
                >
                  Produk
                </TabsTrigger>
                <TabsTrigger 
                  value="analytics"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white hover:bg-red-50 hover:text-red-600 rounded-md"
                >
                  Analitik
                </TabsTrigger>
              </TabsList>
            </CardContent>
          </Card>

          {/* Content for each tab */}
          <Card className="border-red-100 shadow-sm">
            <CardContent className="pt-6">
              {isLoading ? (
                <div className="flex justify-center items-center p-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
                </div>
              ) : error ? (
                <div className="text-center py-8 border border-dashed border-red-100 rounded-md bg-red-50/30">
                  <p className="text-red-600">{error}</p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-2 border-red-200 text-red-700"
                    onClick={() => handleTabChange(activeTab)}
                  >
                    Coba Lagi
                  </Button>
                </div>
              ) : (
                <>
                  <TabsContent value="purchases" className="mt-0">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                          <TableRow>
                            <TableHead className="font-medium text-red-700 w-[150px]">No. Pemesanan</TableHead>
                            <TableHead className="font-medium text-red-700">Tanggal</TableHead>
                            <TableHead className="font-medium text-red-700">Supplier</TableHead>
                            <TableHead className="font-medium text-red-700">Jumlah Item</TableHead>
                            <TableHead className="font-medium text-red-700">Total</TableHead>
                            <TableHead className="font-medium text-red-700">Status</TableHead>
                            <TableHead className="font-medium text-red-700 text-right">Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {purchaseReports.filter(purchase => 
                            purchase.supplier.toLowerCase().includes(filter.toLowerCase()) ||
                            purchase.id.toLowerCase().includes(filter.toLowerCase())
                          ).map((purchase) => (
                            <TableRow key={purchase.id} className="hover:bg-red-50">
                              <TableCell className="font-medium">{purchase.id}</TableCell>
                              <TableCell>{purchase.date}</TableCell>
                              <TableCell>{purchase.supplier}</TableCell>
                              <TableCell>{purchase.items} item</TableCell>
                              <TableCell>{formatCurrency(purchase.total)}</TableCell>
                              <TableCell>
                                <Badge className={
                                  purchase.status === "completed" 
                                    ? "bg-green-100 text-green-800 border-green-200" 
                                    : "bg-amber-100 text-amber-800 border-amber-200"
                                }>
                                  {purchase.status === "completed" ? "Selesai" : "Dikembalikan"}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button variant="ghost" size="sm" className="h-8 px-2 text-red-600 hover:bg-red-50 hover:text-red-700">
                                  Detail
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>

                  <TabsContent value="suppliers" className="mt-0">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                          <TableRow>
                            <TableHead className="font-medium text-red-700">Supplier</TableHead>
                            <TableHead className="font-medium text-red-700">Total Pemesanan</TableHead>
                            <TableHead className="font-medium text-red-700">Total Nilai</TableHead>
                            <TableHead className="font-medium text-red-700">Pengiriman Tepat Waktu</TableHead>
                            <TableHead className="font-medium text-red-700">Masalah Kualitas</TableHead>
                            <TableHead className="font-medium text-red-700 text-right">Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {supplierReports.filter(supplier =>
                            supplier.name.toLowerCase().includes(filter.toLowerCase())
                          ).map((supplier) => (
                            <TableRow key={supplier.id} className="hover:bg-red-50">
                              <TableCell className="font-medium">{supplier.name}</TableCell>
                              <TableCell>{supplier.totalOrders} pesanan</TableCell>
                              <TableCell>{formatCurrency(supplier.totalAmount)}</TableCell>
                              <TableCell>
                                <div className="flex items-center">
                                  <div className="w-24 h-2 bg-gray-100 rounded-full mr-2">
                                    <div 
                                      className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full" 
                                      style={{ width: `${supplier.onTimeDelivery}%` }}
                                    ></div>
                                  </div>
                                  <span>{supplier.onTimeDelivery}%</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge className="bg-red-50 border-red-100">
                                  {supplier.qualityIssues} masalah
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button variant="ghost" size="sm" className="h-8 px-2 text-red-600 hover:bg-red-50 hover:text-red-700">
                                  Detail
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>

                  <TabsContent value="products" className="mt-0">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                          <TableRow>
                            <TableHead className="font-medium text-red-700">Produk</TableHead>
                            <TableHead className="font-medium text-red-700">Total Dipesan</TableHead>
                            <TableHead className="font-medium text-red-700">Total Biaya</TableHead>
                            <TableHead className="font-medium text-red-700">Harga Rata-rata</TableHead>
                            <TableHead className="font-medium text-red-700">Supplier Utama</TableHead>
                            <TableHead className="font-medium text-red-700 text-right">Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {productReports.filter(product =>
                            product.name.toLowerCase().includes(filter.toLowerCase()) ||
                            product.supplier.toLowerCase().includes(filter.toLowerCase())
                          ).map((product) => (
                            <TableRow key={product.id} className="hover:bg-red-50">
                              <TableCell className="font-medium">{product.name}</TableCell>
                              <TableCell>{product.totalOrdered} unit</TableCell>
                              <TableCell>{formatCurrency(product.totalCost)}</TableCell>
                              <TableCell>{formatCurrency(product.averagePrice)}</TableCell>
                              <TableCell>{product.supplier}</TableCell>
                              <TableCell className="text-right">
                                <Button variant="ghost" size="sm" className="h-8 px-2 text-red-600 hover:bg-red-50 hover:text-red-700">
                                  Detail
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>

                  <TabsContent value="analytics" className="mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="border-red-100">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg font-medium flex items-center text-red-700">
                            <FaChartBar className="mr-2 h-5 w-5 text-red-600" />
                            Total Pembelian Bulanan
                          </CardTitle>
                          <CardDescription>Ringkasan total pembelian per bulan</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="h-60 flex items-center justify-center">
                            <div className="w-full h-full flex items-end space-x-2 pt-10">
                              {analyticsData.monthlyPurchases.map((value, index) => (
                                <div key={index} className="flex-1 flex flex-col items-center">
                                  <div 
                                    className="w-full bg-gradient-to-t from-red-600 to-orange-500 rounded-t-sm" 
                                    style={{ height: `${value}%` }}
                                  ></div>
                                  <span className="text-xs mt-1">{['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'][index]}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="border-red-100">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg font-medium flex items-center text-red-700">
                            <FaChartBar className="mr-2 h-5 w-5 text-red-600" />
                            Distribusi Supplier
                          </CardTitle>
                          <CardDescription>Persentase pembelian per supplier</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="h-60 flex items-center justify-center">
                            <div className="w-full h-full flex flex-col space-y-2">
                              {analyticsData.supplierDistribution.map((item, index) => (
                                <div key={index} className="flex items-center">
                                  <div className="w-28 text-sm">{item.name}</div>
                                  <div className="flex-1 h-6 bg-gray-100 rounded-full">
                                    <div 
                                      className={`h-full bg-gradient-to-r ${item.color} rounded-full`} 
                                      style={{ width: `${item.value}%` }}
                                    ></div>
                                  </div>
                                  <div className="w-10 text-right text-sm ml-2">{item.value}%</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="border-red-100">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg font-medium flex items-center text-red-700">
                            <FaCalendarAlt className="mr-2 h-5 w-5 text-red-600" />
                            Upcoming Deliveries
                          </CardTitle>
                          <CardDescription>Jadwal penerimaan barang</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="h-60 overflow-y-auto">
                            <div className="space-y-3">
                              {analyticsData.upcomingDeliveries && analyticsData.upcomingDeliveries.map((item, index) => (
                                <div key={index} className="flex justify-between items-center p-2 rounded-md hover:bg-red-50 border border-red-50">
                                  <div>
                                    <div className="font-medium">{item.id}</div>
                                    <div className="text-sm text-gray-500">{item.supplier}</div>
                                  </div>
                                  <div className="text-right">
                                    <div>{item.date}</div>
                                    <Badge className={
                                      item.status === 'on-time' 
                                        ? "bg-green-100 text-green-800 border-green-200" 
                                        : "bg-amber-100 text-amber-800 border-amber-200"
                                    }>
                                      {item.status === 'on-time' ? 'Tepat Waktu' : 'Tertunda'}
                                    </Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                </>
              )}
            </CardContent>
          </Card>
        </Tabs>
      </div>
    </MainLayout>
  )
}

export default PurchasingReportsPage
