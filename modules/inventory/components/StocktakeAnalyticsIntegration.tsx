import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import { 
  FaChartPie, 
  FaExclamationCircle, 
  FaArrowCircleUp, 
  FaArrowCircleDown,
  FaLightbulb,
  FaFileAlt
} from 'react-icons/fa';
import { getStocktakeAnalytics } from '../services/stocktake-integration-service';
import { StocktakeSession } from '../services/stocktake-service';
import { formatRupiah } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ClientOnlyRecharts from '@/components/charts/client-only-recharts';

interface StocktakeAnalyticsIntegrationProps {
  stocktakeSession: StocktakeSession;
  isCompleted: boolean;
}

const StocktakeAnalyticsIntegration: React.FC<StocktakeAnalyticsIntegrationProps> = ({
  stocktakeSession,
  isCompleted
}) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [analytics, setAnalytics] = useState<{
    frequentVarianceProducts: string[];
    recommendedActions: string[];
    stockValueImpact: number;
    historicalComparison: {
      previousMonth: number;
      percentChange: number;
    };
  } | null>(null);

  // Mendapatkan analitik stocktake
  const fetchAnalytics = async () => {
    if (!isCompleted) {
      toast({
        title: "Stock Opname Belum Selesai",
        description: "Selesaikan proses stock opname terlebih dahulu untuk melihat analitik",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const analyticData = await getStocktakeAnalytics(stocktakeSession.id);
      setAnalytics(analyticData);
      
      toast({
        title: "Analitik Berhasil Dimuat",
        description: "Data analitik stock opname telah berhasil dimuat",
      });
    } catch (error) {
      console.error('Error fetching stocktake analytics:', error);
      toast({
        title: "Gagal Memuat Analitik",
        description: "Terjadi kesalahan saat memuat data analitik stock opname",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Membuat data untuk chart analitik kategori
  const generateCategoryChartData = () => {
    // Data sampel untuk simulasi distribusi kategori dalam stocktake
    return [
      { name: 'Obat Bebas', value: 35, fill: '#FF9F43' },
      { name: 'Obat Keras', value: 25, fill: '#EA5455' },
      { name: 'Vitamin', value: 15, fill: '#28C76F' },
      { name: 'Alat Kesehatan', value: 10, fill: '#4B7BE5' },
      { name: 'Herbal', value: 8, fill: '#7367F0' },
      { name: 'Lainnya', value: 7, fill: '#00CFE8' }
    ];
  };

  // Membuat data untuk chart perbandingan selisih stok
  const generateVarianceComparisonData = () => {
    // Data sampel untuk simulasi perbandingan selisih stok dengan periode sebelumnya
    return [
      { name: 'Bulan Lalu', selisihPositif: 950000, selisihNegatif: -600000 },
      { name: 'Stock Opname Ini', selisihPositif: analytics?.stockValueImpact || 1250000, selisihNegatif: -750000 }
    ];
  };

  return (
    <Card className="w-full">
      <CardHeader className="bg-gradient-to-r from-amber-500 to-orange-500 text-white pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              <FaChartPie className="mr-2" /> Analitik Stock Opname
            </CardTitle>
            <CardDescription className="text-white text-opacity-90 mt-1">
              Analisis hasil, tren, dan rekomendasi dari stock opname
            </CardDescription>
          </div>
          <Badge variant="outline" className="bg-white text-orange-600 border-none px-3 py-1">
            {analytics ? 'Data Tersedia' : 'Belum Dianalisis'}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="pt-4">
        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <p>Memuat data analitik...</p>
          </div>
        ) : analytics ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Distribusi Kategori */}
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-md font-medium">Distribusi Kategori Produk</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ClientOnlyRecharts>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={generateCategoryChartData()}>
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value) => [`${value}%`, 'Persentase']} />
                          <Bar dataKey="value" name="Persentase" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ClientOnlyRecharts>
                  </div>
                </CardContent>
              </Card>
              
              {/* Perbandingan Nilai Selisih */}
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-md font-medium">Perbandingan Nilai Selisih</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ClientOnlyRecharts>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={generateVarianceComparisonData()}>
                          <XAxis dataKey="name" />
                          <YAxis tickFormatter={(value) => `${Math.abs(value / 1000)}K`} />
                          <Tooltip 
                            formatter={(value: number) => [formatRupiah(Math.abs(value)), value > 0 ? 'Selisih Positif' : 'Selisih Negatif']} 
                          />
                          <Legend />
                          <Bar 
                            dataKey="selisihPositif" 
                            name="Selisih Positif" 
                            fill="#28C76F" 
                            radius={[4, 4, 0, 0]} 
                          />
                          <Bar 
                            dataKey="selisihNegatif" 
                            name="Selisih Negatif" 
                            fill="#EA5455" 
                            radius={[4, 4, 0, 0]} 
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </ClientOnlyRecharts>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Produk dengan Selisih Berulang */}
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-md font-medium">Produk dengan Selisih Berulang</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produk</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {analytics.frequentVarianceProducts.map((product, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{product}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200">
                              <FaExclamationCircle className="mr-1 h-3 w-3" />
                              Perlu Perhatian
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              
              {/* Rekomendasi Tindakan */}
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-md font-medium">Rekomendasi Tindakan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.recommendedActions.map((action, index) => (
                      <div key={index} className="flex items-start gap-2 p-2 rounded bg-orange-50">
                        <FaLightbulb className="text-orange-500 mt-0.5" />
                        <p className="text-sm">{action}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-md font-medium">Ringkasan Dampak Finansial</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Dampak Nilai Stok</p>
                    <p className="text-2xl font-bold text-slate-800">
                      {formatRupiah(analytics.stockValueImpact)}
                    </p>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Bulan Sebelumnya</p>
                    <p className="text-2xl font-bold text-slate-800">
                      {formatRupiah(analytics.historicalComparison.previousMonth)}
                    </p>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Perubahan</p>
                    <div className="flex items-center">
                      <p className={`text-2xl font-bold ${
                        analytics.historicalComparison.percentChange >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {analytics.historicalComparison.percentChange >= 0 ? (
                          <FaArrowCircleUp className="inline mr-1" />
                        ) : (
                          <FaArrowCircleDown className="inline mr-1" />
                        )}
                        {Math.abs(analytics.historicalComparison.percentChange).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64">
            <FaChartPie className="h-12 w-12 text-orange-200 mb-4" />
            <p className="text-lg font-medium text-gray-600">Belum Ada Data Analitik</p>
            <p className="text-sm text-gray-500 mt-1 mb-4">
              Klik tombol "Analisis Data" di bawah untuk menganalisis hasil stock opname ini
            </p>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="flex justify-between border-t bg-slate-50 px-6 py-3">
        <Button
          variant="outline"
          onClick={() => {
            // Logika untuk export laporan analitik
            toast({
              title: "Ekspor Laporan",
              description: "Fitur ekspor laporan analitik akan segera tersedia",
            });
          }}
          disabled={!analytics}
        >
          <FaFileAlt className="mr-2 h-4 w-4" />
          Ekspor Laporan
        </Button>
        
        <Button
          onClick={fetchAnalytics}
          disabled={isLoading || !isCompleted}
          className="bg-gradient-to-r from-amber-500 to-orange-500 text-white"
        >
          <FaChartPie className="mr-2 h-4 w-4" />
          {isLoading ? 'Menganalisis...' : analytics ? 'Perbarui Analitik' : 'Analisis Data'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default StocktakeAnalyticsIntegration;
