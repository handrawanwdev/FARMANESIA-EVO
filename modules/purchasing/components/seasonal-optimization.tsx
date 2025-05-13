import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { 
  FaChartLine, 
  FaExclamationTriangle, 
  FaCalendarAlt,
  FaSync,
  FaPlus,
  FaShoppingCart
} from "react-icons/fa";
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { MonthlySalesPattern, SalesTrend, getSeasonalPattern, forecastWithSeasonality, detectSalesTrend } from '../utils/seasonal-analyzer';
import { SupplierInfo, getSupplierInfo } from '../utils/inventory-integration';

// Helper function untuk format mata uang
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);
};

// Konstanta untuk bulan
const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

// Tipe data untuk produk dengan rekomendasi pembelian
interface ProductPurchaseRecommendation {
  productId: string;
  productName: string;
  category?: string;
  averageDailySales: number;
  adjustedDailySales: number;
  seasonalFactor: number;
  supplier: SupplierInfo;
  recommendedQuantity: number;
  confidence: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  growthRate: number;
  peakMonths: number[];
  price?: number;
  totalValue: number;
}

export function SeasonalOptimization() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); // 1-12 untuk bulan
  const [isLoading, setIsLoading] = useState(false);
  const [seasonalPatterns, setSeasonalPatterns] = useState<MonthlySalesPattern[]>([]);
  const [recommendations, setRecommendations] = useState<ProductPurchaseRecommendation[]>([]);
  
  // ID produk yang akan dianalisis
  const productIds = ['prod001', 'prod002', 'prod003'];
  
  // Load data analisis musiman
  const loadSeasonalData = useCallback(async () => {
    setIsLoading(true);
    
    try {
      // Ambil pola musiman untuk setiap produk
      const patterns: MonthlySalesPattern[] = [];
      const recommendations: ProductPurchaseRecommendation[] = [];
      
      for (const productId of productIds) {
        // Ambil pola musiman
        const pattern = await getSeasonalPattern(productId);
        if (pattern) {
          patterns.push(pattern);
          
          // Ambil tren penjualan
          const trend = await detectSalesTrend(productId);
          
          // Ambil informasi supplier
          const mockSupplier: SupplierInfo = {
            id: productId === 'prod001' ? 'sup001' : productId === 'prod002' ? 'sup002' : 'sup003',
            name: productId === 'prod001' ? 'PT Kimia Farma' : productId === 'prod002' ? 'PT Kalbe Farma' : 'PT Sanbe Farma',
            leadTimeInDays: productId === 'prod001' ? 7 : productId === 'prod002' ? 5 : 10,
            reliabilityScore: productId === 'prod001' ? 90 : productId === 'prod002' ? 95 : 85,
          };
          
          // Simulasi avgDailySales dari pola musiman
          const avgMonthlySales = pattern.monthlySales.reduce((sum, item) => sum + item.sales, 0) / pattern.monthlySales.length;
          const avgDailySales = avgMonthlySales / 30;
          
          // Forecast dengan seasonality
          const forecast = await forecastWithSeasonality(
            productId,
            avgDailySales,
            selectedMonth,
            mockSupplier.leadTimeInDays
          );
          
          // Hitung nilai total perkiraan
          const mockPrice = productId === 'prod001' ? 250 : productId === 'prod002' ? 750 : 500;
          const totalValue = forecast.forecastQuantity * mockPrice;
          
          // Tambahkan ke rekomendasi
          recommendations.push({
            productId,
            productName: pattern.productName,
            category: productId === 'prod001' ? 'Analgesik' : productId === 'prod002' ? 'Antibiotik' : 'Vitamin',
            averageDailySales: avgDailySales,
            adjustedDailySales: forecast.adjustedDailySales,
            seasonalFactor: forecast.seasonalFactor,
            supplier: mockSupplier,
            recommendedQuantity: forecast.forecastQuantity,
            confidence: forecast.confidence,
            trend: trend.trend,
            growthRate: trend.growthRate,
            peakMonths: pattern.peakMonths,
            price: mockPrice,
            totalValue
          });
        }
      }
      
      setSeasonalPatterns(patterns);
      setRecommendations(recommendations);
    } catch (error) {
      console.error('Error loading seasonal data:', error);
      toast({
        title: "Error",
        description: "Gagal memuat data pola musiman",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [selectedMonth, toast]);
  
  // Load data saat komponen mount dan saat selectedMonth berubah
  useEffect(() => {
    loadSeasonalData();
  }, [loadSeasonalData]);
  
  // Fungsi untuk membuat purchase order dari rekomendasi
  const createPurchaseOrderFromRecommendations = async () => {
    toast({
      title: "Membuat Purchase Order",
      description: "Membuat PO berdasarkan analisis pola musiman",
    });
    
    // Simulation
    setTimeout(() => {
      toast({
        title: "Sukses",
        description: "Purchase Order berhasil dibuat",
      });
    }, 1500);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Optimasi Pembelian Musiman</h2>
        
        <div className="flex items-center space-x-2 mt-4 md:mt-0">
          <Select
            value={selectedMonth.toString()}
            onValueChange={(value) => setSelectedMonth(parseInt(value))}
          >
            <SelectTrigger className="w-44 border-red-200">
              <SelectValue placeholder="Pilih Bulan Target" />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((month, index) => (
                <SelectItem key={index + 1} value={(index + 1).toString()}>
                  {month}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button
            variant="outline"
            className="border-red-200 text-red-600 hover:bg-red-50"
            onClick={loadSeasonalData}
            disabled={isLoading}
          >
            <FaSync className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Memuat...' : 'Refresh'}
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full md:w-auto bg-white border border-gray-200 rounded-md p-1">
          <TabsTrigger
            value="overview"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-sm"
          >
            Ringkasan
          </TabsTrigger>
          <TabsTrigger
            value="patterns"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-sm"
          >
            Pola Musiman
          </TabsTrigger>
          <TabsTrigger
            value="recommendations"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-sm"
          >
            Rekomendasi Pembelian
          </TabsTrigger>
        </TabsList>
        
        {/* Tab Ringkasan */}
        <TabsContent value="overview" className="mt-6">
          <Card className="border-red-100">
            <CardHeader className="pb-4 border-b border-red-100">
              <CardTitle className="flex items-center text-gray-800">
                <FaChartLine className="mr-2 h-5 w-5 text-red-600" />
                Analisis Pola Penjualan Musiman
              </CardTitle>
              <CardDescription>
                Ringkasan pola musiman dan rekomendasi pembelian untuk bulan {MONTHS[selectedMonth - 1]}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-6">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-96 w-full" />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Ringkasan Musiman */}
                  <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 rounded-md p-6">
                    <div className="flex items-start">
                      <FaCalendarAlt className="text-red-500 mt-1 mr-3 h-5 w-5 flex-shrink-0" />
                      <div>
                        <h3 className="font-medium text-gray-800">Analisis untuk Bulan {MONTHS[selectedMonth - 1]}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {
                            // Cek jika bulan ini ada yang peak
                            seasonalPatterns.some(pattern => pattern.peakMonths.includes(selectedMonth))
                              ? 'Bulan ini merupakan periode puncak penjualan untuk beberapa produk. Pertimbangkan untuk meningkatkan stok.'
                              : seasonalPatterns.some(pattern => pattern.lowMonths.includes(selectedMonth))
                              ? 'Bulan ini merupakan periode penjualan rendah untuk beberapa produk. Pertimbangkan untuk mengurangi stok.'
                              : 'Bulan ini menunjukkan pola penjualan normal untuk sebagian besar produk.'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Product Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {recommendations.map((rec) => (
                      <Card key={rec.productId} className="border-red-100">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base font-medium">{rec.productName}</CardTitle>
                          <CardDescription>{rec.category}</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Faktor Musiman:</span>
                              <span className="font-medium">
                                {rec.seasonalFactor.toFixed(2)}x
                                {rec.seasonalFactor > 1 ? ' (↑)' : rec.seasonalFactor < 1 ? ' (↓)' : ''}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Tren Penjualan:</span>
                              <span className={`font-medium ${
                                rec.trend === 'increasing' 
                                  ? 'text-green-600' 
                                  : rec.trend === 'decreasing' 
                                  ? 'text-red-600' 
                                  : 'text-gray-600'
                              }`}>
                                {rec.trend === 'increasing'
                                  ? `Naik (${rec.growthRate.toFixed(1)}%)`
                                  : rec.trend === 'decreasing'
                                  ? `Turun (${Math.abs(rec.growthRate).toFixed(1)}%)`
                                  : 'Stabil'}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Adjusted Sales:</span>
                              <span className="font-medium">
                                {Math.round(rec.adjustedDailySales)} unit/hari
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Lead Time:</span>
                              <span className="font-medium">{rec.supplier.leadTimeInDays} hari</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Rekomendasi:</span>
                              <span className="font-medium">{rec.recommendedQuantity} unit</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Nilai Total:</span>
                              <span className="font-medium">{formatCurrency(rec.totalValue)}</span>
                            </div>
                            <div className="mt-2">
                              <div className="flex justify-between text-xs mb-1">
                                <span>Confidence</span>
                                <span>{Math.round(rec.confidence * 100)}%</span>
                              </div>
                              <Progress
                                value={rec.confidence * 100}
                                className="h-1.5 bg-red-100"
                                indicatorClassName={`bg-gradient-to-r ${
                                  rec.confidence > 0.8
                                    ? 'from-green-500 to-green-600'
                                    : rec.confidence > 0.6
                                    ? 'from-amber-500 to-amber-600'
                                    : 'from-red-500 to-red-600'
                                }`}
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  
                  {/* Alert jika ada periode puncak */}
                  {seasonalPatterns.some(pattern => pattern.peakMonths.includes(selectedMonth)) && (
                    <Alert className="bg-amber-50 border-amber-200 text-amber-800">
                      <FaExclamationTriangle className="h-4 w-4" />
                      <AlertTitle>Periode Puncak Penjualan</AlertTitle>
                      <AlertDescription>
                        {MONTHS[selectedMonth - 1]} adalah periode puncak penjualan untuk {
                          seasonalPatterns
                            .filter(pattern => pattern.peakMonths.includes(selectedMonth))
                            .map(pattern => pattern.productName)
                            .join(', ')
                        }. Pastikan stok mencukupi untuk memenuhi permintaan.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}
            </CardContent>
            
            <CardFooter className="border-t border-red-100 pt-4 flex justify-between">
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                <FaSync className="mr-2 h-4 w-4" />
                Update Analisis
              </Button>
              
              <Button
                className="bg-gradient-to-r from-red-600 to-orange-500 text-white"
                onClick={createPurchaseOrderFromRecommendations}
              >
                <FaShoppingCart className="mr-2 h-4 w-4" />
                Buat PO dari Rekomendasi
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Tab Pola Musiman */}
        <TabsContent value="patterns" className="mt-6">
          <Card className="border-red-100">
            <CardHeader className="pb-4 border-b border-red-100">
              <CardTitle className="flex items-center text-gray-800">
                <FaChartLine className="mr-2 h-5 w-5 text-red-600" />
                Detail Pola Penjualan Musiman
              </CardTitle>
              <CardDescription>
                Analisis pola musiman per bulan untuk setiap produk
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-6">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-96 w-full" />
                </div>
              ) : (
                <div className="space-y-8">
                  {seasonalPatterns.map((pattern) => (
                    <div key={pattern.productId} className="space-y-4">
                      <h3 className="text-lg font-medium">{pattern.productName}</h3>
                      
                      <div className="bg-gray-50 border border-gray-100 rounded-md p-4">
                        <div className="flex flex-wrap gap-2 mb-2">
                          {pattern.peakMonths.map((month) => (
                            <Badge key={month} className="bg-green-100 text-green-800">
                              Peak: {MONTHS[month - 1]}
                            </Badge>
                          ))}
                          {pattern.lowMonths.map((month) => (
                            <Badge key={month} className="bg-red-100 text-red-800">
                              Low: {MONTHS[month - 1]}
                            </Badge>
                          ))}
                          <Badge className={pattern.hasSeasonality ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}>
                            {pattern.hasSeasonality ? 'Pola Musiman Terdeteksi' : 'Tidak Ada Pola Musiman'}
                          </Badge>
                        </div>
                        
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Bulan</TableHead>
                              <TableHead className="text-right">Penjualan</TableHead>
                              <TableHead className="text-right">Indeks Musiman</TableHead>
                              <TableHead>Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {pattern.monthlySales.map((sale) => {
                              const monthIndex = sale.month - 1;
                              const seasonalIndex = pattern.seasonalIndex[monthIndex];
                              
                              return (
                                <TableRow key={`${sale.month}-${sale.year}`} className={sale.month === selectedMonth ? 'bg-red-50' : ''}>
                                  <TableCell className="font-medium">
                                    {MONTHS[monthIndex]} {sale.year}
                                    {sale.month === selectedMonth && ' (Dipilih)'}
                                  </TableCell>
                                  <TableCell className="text-right">{sale.sales.toLocaleString()} unit</TableCell>
                                  <TableCell className="text-right">{seasonalIndex.toFixed(2)}x</TableCell>
                                  <TableCell>
                                    <Badge 
                                      className={
                                        seasonalIndex > 1.1 
                                          ? 'bg-green-100 text-green-800'
                                          : seasonalIndex < 0.9 
                                          ? 'bg-red-100 text-red-800'
                                          : 'bg-gray-100 text-gray-800'
                                      }
                                    >
                                      {seasonalIndex > 1.1 
                                        ? 'Tinggi' 
                                        : seasonalIndex < 0.9 
                                        ? 'Rendah'
                                        : 'Normal'}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Tab Rekomendasi Pembelian */}
        <TabsContent value="recommendations" className="mt-6">
          <Card className="border-red-100">
            <CardHeader className="pb-4 border-b border-red-100">
              <CardTitle className="flex items-center text-gray-800">
                <FaShoppingCart className="mr-2 h-5 w-5 text-red-600" />
                Rekomendasi Pembelian
              </CardTitle>
              <CardDescription>
                Rekomendasi jumlah pembelian optimal berdasarkan analisis pola musiman
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-6">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-96 w-full" />
                </div>
              ) : (
                <div className="space-y-6">
                  <Alert className="bg-blue-50 border-blue-200 text-blue-800">
                    <FaCalendarAlt className="h-4 w-4" />
                    <AlertTitle>Rekomendasi untuk {MONTHS[selectedMonth - 1]}</AlertTitle>
                    <AlertDescription>
                      Rekomendasi pembelian berikut telah disesuaikan dengan pola musiman dan tren penjualan terkini.
                      Lead time supplier juga telah diperhitungkan dalam jumlah yang direkomendasikan.
                    </AlertDescription>
                  </Alert>
                  
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produk</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Faktor Musiman</TableHead>
                        <TableHead>Tren</TableHead>
                        <TableHead className="text-right">Rekomendasi</TableHead>
                        <TableHead className="text-right">Nilai Total</TableHead>
                        <TableHead>Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recommendations.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                            Tidak ada rekomendasi pembelian untuk periode ini
                          </TableCell>
                        </TableRow>
                      ) : (
                        recommendations.map((rec) => (
                          <TableRow key={rec.productId}>
                            <TableCell>
                              <div className="font-medium">{rec.productName}</div>
                              <div className="text-xs text-gray-500">{rec.category}</div>
                            </TableCell>
                            <TableCell>
                              <div>{rec.supplier.name}</div>
                              <div className="text-xs text-gray-500">
                                Lead time: {rec.supplier.leadTimeInDays} hari
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className={
                                rec.seasonalFactor > 1.1 
                                  ? 'text-green-600' 
                                  : rec.seasonalFactor < 0.9 
                                  ? 'text-red-600' 
                                  : 'text-gray-600'
                              }>
                                {rec.seasonalFactor.toFixed(2)}x
                              </div>
                              <div className="text-xs text-gray-500">
                                {rec.seasonalFactor > 1.1 
                                  ? 'Di atas rata-rata' 
                                  : rec.seasonalFactor < 0.9 
                                  ? 'Di bawah rata-rata' 
                                  : 'Normal'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                className={
                                  rec.trend === 'increasing' 
                                    ? 'bg-green-100 text-green-800' 
                                    : rec.trend === 'decreasing' 
                                    ? 'bg-red-100 text-red-800' 
                                    : 'bg-gray-100 text-gray-800'
                                }
                              >
                                {rec.trend === 'increasing'
                                  ? `↑ ${rec.growthRate.toFixed(1)}%`
                                  : rec.trend === 'decreasing'
                                  ? `↓ ${Math.abs(rec.growthRate).toFixed(1)}%`
                                  : 'Stabil'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="font-medium">{rec.recommendedQuantity.toLocaleString()} unit</div>
                              <div className="text-xs text-gray-500">
                                {rec.adjustedDailySales.toFixed(1)} unit/hari × 30+ hari
                              </div>
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              {formatCurrency(rec.totalValue)}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="outline"
                                size="sm"
                                className="border-red-200 text-red-600 hover:bg-red-50 w-full"
                              >
                                <FaPlus className="mr-1 h-3 w-3" />
                                Tambahkan
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                  
                  {recommendations.length > 0 && (
                    <div className="flex justify-end">
                      <div className="bg-gray-50 border border-gray-200 rounded-md p-4 w-64">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-500">Total Nilai:</span>
                          <span className="font-medium">
                            {formatCurrency(recommendations.reduce((sum, rec) => sum + rec.totalValue, 0))}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Jumlah Produk:</span>
                          <span className="font-medium">{recommendations.length}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
            
            <CardFooter className="border-t border-red-100 pt-4 flex justify-between">
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                <FaSync className="mr-2 h-4 w-4" />
                Refresh Rekomendasi
              </Button>
              
              <Button
                className="bg-gradient-to-r from-red-600 to-orange-500 text-white"
                onClick={createPurchaseOrderFromRecommendations}
                disabled={recommendations.length === 0}
              >
                <FaShoppingCart className="mr-2 h-4 w-4" />
                Buat PO dari Rekomendasi
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
