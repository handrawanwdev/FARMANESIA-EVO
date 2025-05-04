import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  LineChart, 
  TrendingUp, 
  Calendar, 
  BarChart4, 
  AlertTriangle, 
  Download,
  AlertCircle
} from 'lucide-react';
import { generateSalesForecast, generateTopProducts } from '@/utils/salesMockData';

interface SalesForecastAnalysisProps {
  dateRange: string;
}

const SalesForecastAnalysis: React.FC<SalesForecastAnalysisProps> = ({ dateRange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [forecastPeriod, setForecastPeriod] = useState<'6m' | '12m'>('6m');
  
  useEffect(() => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      // Generate forecast data for the selected period
      const months = forecastPeriod === '6m' ? 6 : 12;
      const forecast = generateSalesForecast(months);
      setForecastData(forecast);
      
      // Generate top products data
      const products = generateTopProducts(10);
      setTopProducts(products);
      
      setIsLoading(false);
    }, 800);
  }, [dateRange, forecastPeriod]);
  
  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };
  
  // Format date from YYYY-MM to MM-YYYY
  const formatDate = (dateString: string) => {
    const [year, month] = dateString.split('-');
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
  };
  
  // Calculate summary metrics
  const calculateSummaryMetrics = () => {
    if (forecastData.length === 0) {
      return { totalForecast: 0, avgConfidence: 0, seasonalityIndex: 0 };
    }
    
    const totalForecast = forecastData.reduce((sum, period) => sum + period.forecast, 0);
    const avgConfidence = forecastData.reduce((sum, period) => sum + period.confidence, 0) / forecastData.length;
    
    // Calculate seasonality index (coefficient of variation of seasonal factors)
    const seasonalFactors = forecastData.map(period => period.seasonalFactor);
    const avgFactor = seasonalFactors.reduce((sum, factor) => sum + factor, 0) / seasonalFactors.length;
    const variance = seasonalFactors.reduce((sum, factor) => sum + Math.pow(factor - avgFactor, 2), 0) / seasonalFactors.length;
    const stdDev = Math.sqrt(variance);
    const seasonalityIndex = (stdDev / avgFactor) * 100; // Coefficient of variation as percentage
    
    return { totalForecast, avgConfidence, seasonalityIndex };
  };
  
  const { totalForecast, avgConfidence, seasonalityIndex } = calculateSummaryMetrics();
  
  // Get confidence badge color
  const getConfidenceBadgeColor = (confidence: number) => {
    if (confidence >= 90) return 'bg-green-100 text-green-800 border-green-200';
    if (confidence >= 80) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (confidence >= 70) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };
  
  // Get growth badge
  const getGrowthBadge = (growth: number) => {
    const isPositive = growth >= 0;
    const badgeClass = isPositive 
      ? 'bg-green-100 text-green-800 border-green-200' 
      : 'bg-red-100 text-red-800 border-red-200';
    
    return (
      <Badge variant="outline" className={badgeClass}>
        {isPositive ? '+' : ''}{growth}%
      </Badge>
    );
  };
  
  return (
    <div className="p-4">
      <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center md:space-y-0 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Prediksi & Peramalan Penjualan</h2>
          <p className="text-gray-600">Proyeksi penjualan dan analisis tren masa depan</p>
        </div>
        
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3">
          <Select value={forecastPeriod} onValueChange={(value: '6m' | '12m') => setForecastPeriod(value)}>
            <SelectTrigger className="w-full md:w-48 border-red-200 focus:ring-red-400">
              <SelectValue placeholder="Periode Prediksi" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6m">6 Bulan ke Depan</SelectItem>
              <SelectItem value="12m">12 Bulan ke Depan</SelectItem>
            </SelectContent>
          </Select>
          
          <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Total Forecast</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    formatCurrency(totalForecast)
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Untuk ${forecastPeriod === '6m' ? '6' : '12'} bulan ke depan`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100">
                <div className="text-blue-500 h-8 w-8 flex items-center justify-center">
                  <BarChart4 size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Confidence Level</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${avgConfidence.toFixed(1)}%`
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    avgConfidence >= 85 ? 'Tinggi' : 
                    avgConfidence >= 75 ? 'Moderat' : 'Rendah'
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-green-100">
                <div className="text-green-500 h-8 w-8 flex items-center justify-center">
                  <TrendingUp size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Seasonality Index</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${seasonalityIndex.toFixed(1)}%`
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    seasonalityIndex > 15 ? 'Tinggi' : 
                    seasonalityIndex > 8 ? 'Moderat' : 'Rendah'
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100">
                <div className="text-orange-500 h-8 w-8 flex items-center justify-center">
                  <Calendar size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card className="border border-red-100 bg-white shadow-sm mb-6">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Proyeksi Penjualan</CardTitle>
              <CardDescription>Forecast penjualan {forecastPeriod === '6m' ? '6' : '12'} bulan ke depan</CardDescription>
            </div>
            {avgConfidence < 75 && (
              <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200 flex items-center">
                <AlertTriangle className="mr-1 h-4 w-4" />
                Confidence level rendah
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-80 bg-gray-200 rounded"></div>
            </div>
          ) : (
            <div className="h-80 w-full relative">
              {/* Simplified line chart visualization */}
              <div className="absolute top-0 left-0 right-0 flex items-end h-64 border-b border-gray-200">
                {forecastData.map((period, index) => {
                  // Calculate bar height proportionally
                  const maxForecast = Math.max(...forecastData.map(d => d.upperBound));
                  const forecastHeight = (period.forecast / maxForecast) * 100;
                  const upperBoundHeight = (period.upperBound / maxForecast) * 100;
                  const lowerBoundHeight = (period.lowerBound / maxForecast) * 100;
                  
                  return (
                    <div 
                      key={period.month} 
                      className="flex-1 flex flex-col items-center justify-end"
                      style={{ minWidth: '50px' }}
                    >
                      {/* Upper bound indicator */}
                      <div 
                        className="w-0.5 bg-gray-300" 
                        style={{ height: `${upperBoundHeight - forecastHeight}%` }}
                      ></div>
                      
                      {/* Main forecast bar */}
                      <div 
                        className={`w-10 ${index === 0 ? 'bg-gray-300' : 'bg-gradient-to-b from-red-400 to-orange-500'}`}
                        style={{ height: `${forecastHeight}%` }}
                      ></div>
                      
                      {/* Lower bound indicator */}
                      <div 
                        className="w-0.5 bg-gray-300" 
                        style={{ height: `${forecastHeight - lowerBoundHeight}%` }}
                      ></div>
                      
                      {/* Month label */}
                      <div className="text-xs text-gray-500 mt-2 whitespace-nowrap">
                        {formatDate(period.month)}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Forecast values */}
              <div className="mt-72 overflow-x-auto">
                <div className="min-w-max grid grid-cols-6 gap-4">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Period</div>
                    {forecastData.map((period, index) => (
                      <div key={`date-${index}`} className="text-sm py-1">
                        {formatDate(period.month)}
                      </div>
                    ))}
                  </div>
                  
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Forecast</div>
                    {forecastData.map((period, index) => (
                      <div key={`forecast-${index}`} className="text-sm py-1 font-medium">
                        {formatCurrency(period.forecast)}
                      </div>
                    ))}
                  </div>
                  
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Lower Bound</div>
                    {forecastData.map((period, index) => (
                      <div key={`lower-${index}`} className="text-sm py-1 text-gray-500">
                        {formatCurrency(period.lowerBound)}
                      </div>
                    ))}
                  </div>
                  
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Upper Bound</div>
                    {forecastData.map((period, index) => (
                      <div key={`upper-${index}`} className="text-sm py-1 text-gray-500">
                        {formatCurrency(period.upperBound)}
                      </div>
                    ))}
                  </div>
                  
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Seasonal Factor</div>
                    {forecastData.map((period, index) => (
                      <div key={`seasonal-${index}`} className="text-sm py-1">
                        {period.seasonalFactor.toFixed(2)}
                      </div>
                    ))}
                  </div>
                  
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Confidence</div>
                    {forecastData.map((period, index) => (
                      <div key={`confidence-${index}`} className="text-sm py-1">
                        <Badge variant="outline" className={getConfidenceBadgeColor(period.confidence)}>
                          {period.confidence}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card className="border border-red-100 bg-white shadow-sm mb-6">
        <CardHeader>
          <CardTitle>Produk dengan Potensi Pertumbuhan Tertinggi</CardTitle>
          <CardDescription>Proyeksi pertumbuhan produk berdasarkan tren historis</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-10 bg-gray-200 rounded mb-4"></div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded mb-2"></div>
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-gray-200 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-semibold">Produk</TableHead>
                    <TableHead className="font-semibold">Kategori</TableHead>
                    <TableHead className="text-right font-semibold">Penjualan Saat Ini</TableHead>
                    <TableHead className="text-center font-semibold">Margin</TableHead>
                    <TableHead className="text-center font-semibold">Proyeksi Growth</TableHead>
                    <TableHead className="text-center font-semibold">Potensi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts
                    .filter(product => product.salesGrowth > 0)
                    .sort((a, b) => b.salesGrowth - a.salesGrowth)
                    .slice(0, 5)
                    .map(product => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">
                          {product.name}
                          <div className="text-xs text-gray-500">SKU: {product.id}</div>
                        </TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(product.totalSales)}
                          <div className="text-xs text-gray-500">{product.units.toLocaleString()} unit</div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className={
                            product.margin > 40 ? 'bg-green-100 text-green-800 border-green-200' :
                            product.margin > 30 ? 'bg-blue-100 text-blue-800 border-blue-200' :
                            'bg-yellow-100 text-yellow-800 border-yellow-200'
                          }>
                            {product.margin}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          {getGrowthBadge(product.salesGrowth)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Progress 
                            className="h-2 mb-1" 
                            value={Math.min(product.salesGrowth * 3, 100)} 
                            indicatorClassName={
                              product.salesGrowth > 8 ? 'bg-green-500' :
                              product.salesGrowth > 5 ? 'bg-blue-500' :
                              'bg-yellow-500'
                            }
                          />
                          <div className="text-xs">
                            {product.salesGrowth > 8 ? 'Tinggi' :
                             product.salesGrowth > 5 ? 'Moderat' : 'Rendah'}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Risk Analysis & Rekomendasi</CardTitle>
              <CardDescription>Faktor risiko dan rekomendasi tindakan</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-dashed border-gray-200 rounded-md p-4">
              <h3 className="text-lg font-semibold mb-3 flex items-center text-red-600">
                <AlertCircle className="mr-2 h-5 w-5" /> Faktor Risiko
              </h3>
              <ul className="space-y-2">
                <li className="flex items-start">
                  <span className="inline-block h-5 w-5 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs mr-2 mt-0.5">1</span>
                  <div>
                    <p className="font-medium">Fluktuasi Musiman</p>
                    <p className="text-sm text-gray-600">Terdapat fluktuasi signifikan pada kuartal 3 dan 4, perlu antisipasi stok.</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="inline-block h-5 w-5 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs mr-2 mt-0.5">2</span>
                  <div>
                    <p className="font-medium">Volatilitas Forecasting</p>
                    <p className="text-sm text-gray-600">Confidence level menurun untuk proyeksi jangka panjang, perlu review bulanan.</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="inline-block h-5 w-5 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center text-xs mr-2 mt-0.5">3</span>
                  <div>
                    <p className="font-medium">Faktor Eksternal</p>
                    <p className="text-sm text-gray-600">Perubahan regulasi dan ketersediaan produk dari distributor dapat memengaruhi proyeksi.</p>
                  </div>
                </li>
              </ul>
            </div>
            
            <div className="border border-dashed border-gray-200 rounded-md p-4">
              <h3 className="text-lg font-semibold mb-3 flex items-center text-green-600">
                <TrendingUp className="mr-2 h-5 w-5" /> Rekomendasi
              </h3>
              <ul className="space-y-2">
                <li className="flex items-start">
                  <span className="inline-block h-5 w-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs mr-2 mt-0.5">1</span>
                  <div>
                    <p className="font-medium">Optimasi Inventori</p>
                    <p className="text-sm text-gray-600">Tingkatkan stok untuk produk dengan prospek pertumbuhan tinggi menjelang kuartal 4.</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="inline-block h-5 w-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs mr-2 mt-0.5">2</span>
                  <div>
                    <p className="font-medium">Kampanye Marketing</p>
                    <p className="text-sm text-gray-600">Fokuskan kampanye pada produk-produk dengan margin tinggi dan potensi growth besar.</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="inline-block h-5 w-5 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs mr-2 mt-0.5">3</span>
                  <div>
                    <p className="font-medium">Diversifikasi Supplier</p>
                    <p className="text-sm text-gray-600">Cari alternatif supplier untuk produk-produk dengan pertumbuhan tinggi.</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SalesForecastAnalysis;
