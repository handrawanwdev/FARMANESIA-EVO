import { useState, useEffect } from 'react';
import Head from 'next/head';
import axios from 'axios';
import { NextPage } from 'next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import InventoryPageLayout from '@/modules/inventory/components/InventoryPageLayout';
import InventoryPageHeader from '@/modules/inventory/components/InventoryPageHeader';
import { formatRupiah } from '@/lib/utils';

// Icons
import {
  FaChartPie,
  FaChartBar,
  FaBoxOpen,
  FaCalendarAlt,
  FaFilter,
  FaTag,
  FaSortAmountDown,
  FaWarehouse,
  FaSearch,
  FaCircle,
  FaSyncAlt,
  FaInfoCircle,
  FaCheckCircle,
  FaExclamationTriangle,
  FaChartLine
} from 'react-icons/fa';

// Type definitions
interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stockQuantity: number;
  totalValue: number;
  unit?: string;
}

interface CategoryPurchase {
  category: string;
  totalPurchase: number;
  percentageOfTotal: number;
}

interface StockMovement {
  labels: string[];
  purchaseData: number[];
  salesData: number[];
}

const StockGraphPage: NextPage = () => {
  // State variables
  const [categoryPurchases, setCategoryPurchases] = useState<CategoryPurchase[]>([]);
  const [topProducts, setTopProducts] = useState<Product[]>([]);
  const [stockMovement, setStockMovement] = useState<StockMovement | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDataFromMock, setIsDataFromMock] = useState<boolean>(false);
  const [apiMessage, setApiMessage] = useState<string | null>(null);
  
  const [selectedTab, setSelectedTab] = useState<string>('category');
  const [selectedBranch, setSelectedBranch] = useState<string>('all');
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: new Date(new Date().setMonth(new Date().getMonth() - 1)),
    to: new Date()
  });

  // Fetch data on component mount and when filters change
  useEffect(() => {
    fetchStockAnalytics();
  }, [selectedBranch, dateRange]);

  // Function to fetch data from API
  const fetchStockAnalytics = async () => {
    setIsLoading(true);
    
    try {
      // Convert date range to ISO strings for API
      const dateFrom = dateRange.from ? dateRange.from.toISOString() : undefined;
      const dateTo = dateRange.to ? dateRange.to.toISOString() : undefined;
      
      // Set up AbortController for timeout handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      // Call API with query parameters
      const response = await axios.get('/api/inventory/analytics/stock-graph', {
        signal: controller.signal,
        params: {
          branch: selectedBranch,
          dateFrom,
          dateTo
        }
      });
      
      clearTimeout(timeoutId);
      console.log('Stock analytics API response:', response.data);
      
      if (response.data.success) {
        // Update state based on API response
        setCategoryPurchases(response.data.data.categoryPurchases || []);
        setTopProducts(response.data.data.topProducts || []);
        setStockMovement(response.data.data.stockMovement || null);
        setIsDataFromMock(response.data.isFromMock || false);
        setApiMessage(response.data.message || null);
      } else {
        console.warn('API returned success=false:', response.data);
        setIsDataFromMock(true);
        setApiMessage('Respons API tidak sukses, menggunakan data sementara');
      }
    } catch (error) {
      console.error('Error fetching stock analytics data:', error);
      setIsDataFromMock(true);
      setApiMessage('Gagal terhubung ke server, menggunakan data sementara');
    } finally {
      setIsLoading(false);
    }
  };

  // Generate a gradient of red-orange colors for categories
  const generateCategoryColors = (count: number) => {
    const backgroundColors: string[] = [];
    const borderColors: string[] = [];
    
    for (let i = 0; i < count; i++) {
      const ratio = i / Math.max(1, count - 1);
      const r = Math.round(239 - ratio * (239 - 249)); // red-500 (239) to orange-400 (249)
      const g = Math.round(68 + ratio * (136 - 68)); // red-500 (68) to orange-400 (136)
      const b = Math.round(68 + ratio * (42 - 68)); // red-500 (68) to orange-400 (42)
      
      backgroundColors.push(`rgba(${r}, ${g}, ${b}, 0.7)`);
      borderColors.push(`rgba(${r}, ${g}, ${b}, 1)`);
    }
    
    return { backgroundColors, borderColors };
  };

  // RADIAN for pie chart calculations
  const RADIAN = Math.PI / 180;
  
  // Custom label for pie chart
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    
    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="12"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  // Generate colors for pie chart
  const categoryColors = generateCategoryColors(categoryPurchases.length);
  
  // Format for tooltips in charts
  const formatTooltipValue = (value: any) => {
    return formatRupiah(value);
  };
  
  // Create data for stock movement chart
  const stockMovementChartData = stockMovement?.labels.map((month, index) => ({
    name: month,
    pembelian: stockMovement.purchaseData[index],
    penjualan: stockMovement.salesData[index]
  })) || [];

  return (
    <InventoryPageLayout>
      <Head>
        <title>Grafik Stok - FARMANESIA EVO</title>
      </Head>
      
      <InventoryPageHeader 
        title="Grafik Stok & Analisis" 
        description="Visualisasi dan analisis data stok produk" 
        icon={<FaChartPie className="h-6 w-6 text-red-500" />}
      />
      
      {/* Filter Section */}
      <Card className="mb-6 border-red-100 shadow-sm">
        <CardHeader className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-orange-400/10"></div>
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-gradient-to-br from-red-400/30 to-orange-400/30 blur-xl"></div>
          <div className="relative">
            <CardTitle>Filter Analisis Stok</CardTitle>
            <CardDescription>Pilih periode dan cabang untuk melihat analisis stok</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="date-range">Periode</Label>
              <DateRangePicker
                value={dateRange}
                onChange={setDateRange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="branch">Cabang</Label>
              <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                <SelectTrigger id="branch" className="border-red-200">
                  <SelectValue placeholder="Pilih cabang" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Cabang</SelectItem>
                  <SelectItem value="central">Cabang Pusat</SelectItem>
                  <SelectItem value="north">Cabang Utara</SelectItem>
                  <SelectItem value="east">Cabang Timur</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                onClick={fetchStockAnalytics}
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <FaSyncAlt className="mr-2 h-4 w-4 animate-spin" />
                    Memuat Data...
                  </>
                ) : (
                  <>
                    <FaFilter className="mr-2 h-4 w-4" />
                    Terapkan Filter
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Status Indicator */}
      {apiMessage && (
        <div className="mb-4 px-4 py-2 bg-orange-50 border border-orange-200 rounded-md text-orange-800 text-sm">
          <FaInfoCircle className="inline mr-2" />
          {apiMessage}
          {isDataFromMock && (
            <span className="ml-2">
              <Badge variant="outline" className="bg-orange-100 text-orange-800 hover:bg-orange-200 border-orange-200 rounded-full">
                Data Simulasi
              </Badge>
            </span>
          )}
          {!isDataFromMock && (
            <span className="ml-2">
              <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200 rounded-full">
                Data Aktual
              </Badge>
            </span>
          )}
        </div>
      )}
      
      {/* Charts Section */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader className="pb-3">
          <Tabs defaultValue={selectedTab} onValueChange={setSelectedTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-red-50">
              <TabsTrigger value="category" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                <FaChartPie className="mr-2 h-4 w-4" />
                Kategori
              </TabsTrigger>
              <TabsTrigger value="topProducts" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                <FaChartBar className="mr-2 h-4 w-4" />
                Top Produk
              </TabsTrigger>
              <TabsTrigger value="stockMovement" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                <FaChartLine className="mr-2 h-4 w-4" />
                Pergerakan Stok
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          {/* Category Distribution Chart */}
          <TabsContent value="category" className="mt-0">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Distribusi Nilai Stok berdasarkan Kategori</h3>
              
              {isLoading ? (
                <div className="h-[400px] w-full flex items-center justify-center">
                  <Skeleton className="h-[300px] w-[300px] rounded-full" />
                </div>
              ) : (
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryPurchases}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={renderCustomizedLabel}
                        outerRadius={150}
                        fill="#8884d8"
                        dataKey="totalPurchase"
                      >
                        {categoryPurchases.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={categoryColors.backgroundColors[index % categoryColors.backgroundColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={formatTooltipValue} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
              
              {/* Category table */}
              <div className="rounded-md border border-red-100">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-red-50">
                        <th className="px-4 py-3 text-left font-medium text-gray-900">Kategori</th>
                        <th className="px-4 py-3 text-right font-medium text-gray-900">Nilai Stok</th>
                        <th className="px-4 py-3 text-right font-medium text-gray-900">Persentase</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        Array.from({ length: 6 }).map((_, i) => (
                          <tr key={i} className="border-t border-red-100">
                            <td className="px-4 py-3"><Skeleton className="h-4 w-32" /></td>
                            <td className="px-4 py-3 text-right"><Skeleton className="h-4 w-20 ml-auto" /></td>
                            <td className="px-4 py-3 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
                          </tr>
                        ))
                      ) : (
                        categoryPurchases.map((category, i) => (
                          <tr key={i} className="border-t border-red-100">
                            <td className="px-4 py-3 flex items-center">
                              <span 
                                className="w-3 h-3 rounded-full mr-2"
                                style={{ backgroundColor: categoryColors.backgroundColors[i % categoryColors.backgroundColors.length] }}
                              ></span>
                              {category.category}
                            </td>
                            <td className="px-4 py-3 text-right font-medium">{formatRupiah(category.totalPurchase)}</td>
                            <td className="px-4 py-3 text-right">{category.percentageOfTotal}%</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </TabsContent>
          
          {/* Top Products Chart */}
          <TabsContent value="topProducts" className="mt-0">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">10 Produk dengan Nilai Stok Tertinggi</h3>
              
              {isLoading ? (
                <div className="h-[400px] w-full">
                  <Skeleton className="h-full w-full" />
                </div>
              ) : (
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={topProducts}
                      layout="vertical"
                      margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" domain={[0, 'dataMax']} tickFormatter={formatTooltipValue} />
                      <YAxis 
                        type="category" 
                        dataKey="name" 
                        width={100}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip formatter={formatTooltipValue} />
                      <Bar 
                        dataKey="totalValue" 
                        name="Nilai Stok"
                        fill="url(#colorGradient)" 
                        barSize={20}
                      />
                      <defs>
                        <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#ef4444" />
                          <stop offset="100%" stopColor="#f97316" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
              
              {/* Top products table */}
              <div className="rounded-md border border-red-100">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-red-50">
                        <th className="px-4 py-3 text-left font-medium text-gray-900">Nama Produk</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-900">Kategori</th>
                        <th className="px-4 py-3 text-right font-medium text-gray-900">Kuantitas</th>
                        <th className="px-4 py-3 text-right font-medium text-gray-900">HPP</th>
                        <th className="px-4 py-3 text-right font-medium text-gray-900">Nilai Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i} className="border-t border-red-100">
                            <td className="px-4 py-3"><Skeleton className="h-4 w-32" /></td>
                            <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                            <td className="px-4 py-3 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
                            <td className="px-4 py-3 text-right"><Skeleton className="h-4 w-20 ml-auto" /></td>
                            <td className="px-4 py-3 text-right"><Skeleton className="h-4 w-24 ml-auto" /></td>
                          </tr>
                        ))
                      ) : (
                        topProducts.map((product, i) => (
                          <tr key={i} className="border-t border-red-100">
                            <td className="px-4 py-3 font-medium">{product.name}</td>
                            <td className="px-4 py-3">{product.category}</td>
                            <td className="px-4 py-3 text-right">{product.stockQuantity} {product.unit || ''}</td>
                            <td className="px-4 py-3 text-right">{formatRupiah(product.cost)}</td>
                            <td className="px-4 py-3 text-right font-medium">{formatRupiah(product.totalValue)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </TabsContent>
          
          {/* Stock Movement Chart */}
          <TabsContent value="stockMovement" className="mt-0">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Pergerakan Nilai Stok: Pembelian vs Penjualan</h3>
              
              {isLoading ? (
                <div className="h-[400px] w-full">
                  <Skeleton className="h-full w-full" />
                </div>
              ) : (
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={stockMovementChartData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis tickFormatter={formatTooltipValue} />
                      <Tooltip formatter={formatTooltipValue} />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="pembelian" 
                        name="Pembelian" 
                        stroke="#ef4444" 
                        activeDot={{ r: 8 }} 
                        strokeWidth={2}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="penjualan" 
                        name="Penjualan" 
                        stroke="#f97316" 
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
              
              {/* Stock movement table */}
              <div className="rounded-md border border-red-100">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-red-50">
                        <th className="px-4 py-3 text-left font-medium text-gray-900">Bulan</th>
                        <th className="px-4 py-3 text-right font-medium text-gray-900">Pembelian</th>
                        <th className="px-4 py-3 text-right font-medium text-gray-900">Penjualan</th>
                        <th className="px-4 py-3 text-right font-medium text-gray-900">Selisih</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        Array.from({ length: 6 }).map((_, i) => (
                          <tr key={i} className="border-t border-red-100">
                            <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
                            <td className="px-4 py-3 text-right"><Skeleton className="h-4 w-24 ml-auto" /></td>
                            <td className="px-4 py-3 text-right"><Skeleton className="h-4 w-24 ml-auto" /></td>
                            <td className="px-4 py-3 text-right"><Skeleton className="h-4 w-24 ml-auto" /></td>
                          </tr>
                        ))
                      ) : (
                        stockMovementChartData.map((item, i) => {
                          const difference = item.pembelian - item.penjualan;
                          return (
                            <tr key={i} className="border-t border-red-100">
                              <td className="px-4 py-3">{item.name}</td>
                              <td className="px-4 py-3 text-right">{formatRupiah(item.pembelian)}</td>
                              <td className="px-4 py-3 text-right">{formatRupiah(item.penjualan)}</td>
                              <td className={`px-4 py-3 text-right font-medium ${difference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {formatRupiah(difference)}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </TabsContent>
        </CardContent>
      </Card>
    </InventoryPageLayout>
  );
};

export default StockGraphPage;
