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
  DollarSign, 
  Users, 
  TrendingUp, 
  RefreshCw, 
  Download, 
  Calendar,
  Activity,
  Percent,
  ArrowUpCircle,
  BarChart3
} from 'lucide-react';
import { generateCLVData } from '@/utils/salesMockData';

interface CustomerLifetimeValueProps {
  dateRange: string;
}

const CustomerLifetimeValue: React.FC<CustomerLifetimeValueProps> = ({ dateRange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [clvData, setClvData] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'segment' | 'trend'>('segment');
  
  useEffect(() => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const data = generateCLVData();
      setClvData(data);
      setIsLoading(false);
    }, 800);
  }, [dateRange]);
  
  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };
  
  // Get segment badge color class
  const getSegmentBadgeColor = (segmentId: string) => {
    switch(segmentId) {
      case 'platinum':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'gold':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'silver':
        return 'bg-slate-100 text-slate-800 border-slate-300';
      case 'bronze':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'new':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };
  
  if (!clvData && isLoading) {
    return (
      <div className="p-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 w-1/3 mb-4 rounded"></div>
          <div className="h-4 bg-gray-200 w-1/2 mb-8 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
          <div className="h-80 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="p-4">
      <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center md:space-y-0 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Analisis Customer Lifetime Value</h2>
          <p className="text-gray-600">Estimasi nilai pelanggan sepanjang relasi bisnis</p>
        </div>
        
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3">
          <div className="flex rounded-md overflow-hidden border border-gray-200">
            <button
              onClick={() => setViewMode('segment')}
              className={`px-3 py-1.5 text-sm font-medium flex items-center ${
                viewMode === 'segment' 
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Users className="mr-2 h-4 w-4" />
              Segmen
            </button>
            <button
              onClick={() => setViewMode('trend')}
              className={`px-3 py-1.5 text-sm font-medium flex items-center ${
                viewMode === 'trend' 
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              Trend
            </button>
          </div>
          
          <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      
      {clvData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="border border-red-100 bg-white shadow-sm">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">CLV Rata-rata</h4>
                    <p className="text-2xl font-bold mt-1">
                      {formatCurrency(clvData.summary.averageClv)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Per pelanggan
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-50 to-indigo-100">
                    <div className="text-indigo-500 h-8 w-8 flex items-center justify-center">
                      <DollarSign size={24} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border border-red-100 bg-white shadow-sm">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Segmen Terbaik</h4>
                    <p className="text-2xl font-bold mt-1 flex items-center">
                      <Badge variant="outline" className={getSegmentBadgeColor(clvData.summary.bestSegment)}>
                        {clvData.segmentData.find((s: any) => s.segmentId === clvData.summary.bestSegment)?.segmentName}
                      </Badge>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Nilai CLV tertinggi
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-amber-50 to-amber-100">
                    <div className="text-amber-500 h-8 w-8 flex items-center justify-center">
                      <ArrowUpCircle size={24} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border border-red-100 bg-white shadow-sm">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Potensi Pertumbuhan</h4>
                    <p className="text-2xl font-bold mt-1">
                      +{clvData.summary.potentialIncrease}%
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Dengan strategi retensi yang tepat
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
          </div>
          
          {viewMode === 'segment' ? (
            <Card className="border border-red-100 bg-white shadow-sm mb-6">
              <CardHeader>
                <CardTitle>Analisis CLV per Segmen Pelanggan</CardTitle>
                <CardDescription>Perbandingan metrik CLV untuk setiap segmen pelanggan</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border border-gray-200 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="font-semibold">Segmen</TableHead>
                        <TableHead className="font-semibold text-right">Jumlah Pelanggan</TableHead>
                        <TableHead className="font-semibold text-right">Rata-rata CLV</TableHead>
                        <TableHead className="font-semibold text-center">Frekuensi Pembelian</TableHead>
                        <TableHead className="font-semibold text-right">Nilai Pesanan</TableHead>
                        <TableHead className="font-semibold text-center">Retensi</TableHead>
                        <TableHead className="font-semibold text-center">Potensi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {clvData.segmentData
                        .sort((a: any, b: any) => b.averageClv - a.averageClv)
                        .map((segment: any) => (
                          <TableRow key={segment.segmentId}>
                            <TableCell>
                              <Badge variant="outline" className={getSegmentBadgeColor(segment.segmentId)}>
                                {segment.segmentName}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              {segment.customerCount.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              {formatCurrency(segment.averageClv)}
                            </TableCell>
                            <TableCell className="text-center">
                              {segment.purchaseFrequency}x / tahun
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(segment.averageOrderValue)}
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex items-center justify-center">
                                <span className={`text-sm font-medium ${
                                  segment.retentionRate >= 75 ? 'text-green-700' :
                                  segment.retentionRate >= 60 ? 'text-blue-700' :
                                  segment.retentionRate >= 40 ? 'text-amber-700' : 'text-red-700'
                                }`}>
                                  {segment.retentionRate}%
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col items-center">
                                <Progress 
                                  className="h-2 mb-1" 
                                  value={Math.min(segment.growthPotential * 2, 100)} 
                                  indicatorClassName={segment.segmentId === 'platinum' ? 'bg-indigo-500' : 
                                                      segment.segmentId === 'gold' ? 'bg-amber-500' : 
                                                      segment.segmentId === 'silver' ? 'bg-slate-500' : 
                                                      segment.segmentId === 'bronze' ? 'bg-amber-700' : 'bg-emerald-500'}
                                />
                                <span className="text-xs text-gray-500">+{segment.growthPotential}%</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border border-red-100 bg-white shadow-sm mb-6">
              <CardHeader>
                <CardTitle>Trend CLV per Segmen (12 Bulan Terakhir)</CardTitle>
                <CardDescription>Perubahan nilai CLV dari waktu ke waktu</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full relative">
                  {/* Simplified line chart visualization */}
                  <div className="absolute top-0 left-0 right-0 h-64 border-b border-gray-200">
                    {clvData.timeSeriesData.map((data: any, index: number) => {
                      // Create a simplified bar chart for each month
                      const maxValue = Math.max(
                        ...clvData.timeSeriesData.map((d: any) => Math.max(d.platinum, d.gold, d.silver, d.bronze, d.new))
                      );
                      
                      return (
                        <div
                          key={data.month}
                          className="absolute bottom-0 flex flex-col justify-end items-center"
                          style={{
                            left: `${(index / (clvData.timeSeriesData.length - 1)) * 100}%`,
                            transform: 'translateX(-50%)',
                            height: '100%'
                          }}
                        >
                          <div className="flex flex-col items-center">
                            <div 
                              className="w-8 bg-indigo-500"
                              style={{ height: `${(data.platinum / maxValue) * 100}%` }}
                            ></div>
                            <div 
                              className="w-8 bg-amber-400"
                              style={{ height: `${(data.gold / maxValue) * 100}%` }}
                            ></div>
                            <div 
                              className="w-8 bg-slate-400"
                              style={{ height: `${(data.silver / maxValue) * 100}%` }}
                            ></div>
                            <div 
                              className="w-8 bg-amber-700"
                              style={{ height: `${(data.bronze / maxValue) * 100}%` }}
                            ></div>
                            <div 
                              className="w-8 bg-emerald-500"
                              style={{ height: `${(data.new / maxValue) * 100}%` }}
                            ></div>
                          </div>
                          <div className="text-xs text-gray-500 mt-2">
                            {data.month.split('-')[1]}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="mt-72">
                    <div className="flex justify-center items-center space-x-4">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-indigo-500 mr-1"></div>
                        <span className="text-xs text-gray-700">Platinum</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-amber-400 mr-1"></div>
                        <span className="text-xs text-gray-700">Gold</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-slate-400 mr-1"></div>
                        <span className="text-xs text-gray-700">Silver</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-amber-700 mr-1"></div>
                        <span className="text-xs text-gray-700">Bronze</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-emerald-500 mr-1"></div>
                        <span className="text-xs text-gray-700">Baru</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Card className="border border-red-100 bg-white shadow-sm">
              <CardHeader>
                <CardTitle>Faktor yang Mempengaruhi CLV</CardTitle>
                <CardDescription>Kontribusi faktor terhadap nilai CLV keseluruhan</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {clvData.contributionFactors
                    .sort((a: any, b: any) => b.impact - a.impact)
                    .map((factor: any, index: number) => (
                      <div key={factor.factor} className="space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">{factor.factor}</span>
                          <span className="text-sm font-medium">{factor.impact}%</span>
                        </div>
                        <Progress 
                          value={factor.impact} 
                          max={100} 
                          className="h-2" 
                          indicatorClassName={
                            index === 0 ? 'bg-gradient-to-r from-red-600 to-orange-500' :
                            index === 1 ? 'bg-blue-500' :
                            index === 2 ? 'bg-amber-500' :
                            index === 3 ? 'bg-emerald-500' : 'bg-purple-500'
                          }
                        />
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
            
            <Card className="border border-red-100 bg-white shadow-sm">
              <CardHeader>
                <CardTitle>Strategi Peningkatan CLV</CardTitle>
                <CardDescription>Rekomendasi tindakan untuk meningkatkan nilai pelanggan</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 p-1.5 rounded-full bg-gradient-to-r from-red-600 to-orange-500 text-white mr-3">
                      <span className="text-xs font-bold">1</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">Program Retensi Segmen Gold & Silver</h4>
                      <p className="text-xs text-gray-600 mt-1">
                        Implementasikan program loyalitas khusus untuk mempertahankan pelanggan Gold & Silver dengan 
                        penawaran eksklusif dan diskon khusus.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="flex-shrink-0 p-1.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-400 text-white mr-3">
                      <span className="text-xs font-bold">2</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">Tingkatkan Frekuensi Pembelian</h4>
                      <p className="text-xs text-gray-600 mt-1">
                        Buat program reminder dan rekomendasi produk berdasarkan siklus pembelian terakhir untuk 
                        mendorong pembelian rutin.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="flex-shrink-0 p-1.5 rounded-full bg-gradient-to-r from-amber-600 to-amber-400 text-white mr-3">
                      <span className="text-xs font-bold">3</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">Tingkatkan Nilai Pesanan Rata-rata</h4>
                      <p className="text-xs text-gray-600 mt-1">
                        Implementasikan strategi cross-selling dan bundling produk untuk meningkatkan nilai pesanan 
                        terutama untuk segmen Bronze.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="flex-shrink-0 p-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 text-white mr-3">
                      <span className="text-xs font-bold">4</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">Konversi Pelanggan Baru ke Bronze</h4>
                      <p className="text-xs text-gray-600 mt-1">
                        Rancang strategi onboarding dan komunikasi untuk mendorong pelanggan baru meningkatkan tier 
                        mereka ke Bronze dalam 3 bulan pertama.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default CustomerLifetimeValue;
