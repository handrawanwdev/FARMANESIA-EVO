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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  TrendingUp, 
  Download, 
  AlertTriangle,
  UserMinus,
  UserPlus,
  ArrowUpDown,
  BarChart2,
  Percent
} from 'lucide-react';
import { generateChurnData } from '@/utils/salesMockData';

interface CustomerChurnAnalysisProps {
  dateRange: string;
}

const CustomerChurnAnalysis: React.FC<CustomerChurnAnalysisProps> = ({ dateRange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [churnData, setChurnData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'trends'>('overview');
  
  useEffect(() => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const data = generateChurnData();
      setChurnData(data);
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
  
  if (!churnData && isLoading) {
    return (
      <div className="p-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 w-1/3 mb-4 rounded"></div>
          <div className="h-4 bg-gray-200 w-1/2 mb-8 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="h-28 bg-gray-200 rounded"></div>
            <div className="h-28 bg-gray-200 rounded"></div>
            <div className="h-28 bg-gray-200 rounded"></div>
            <div className="h-28 bg-gray-200 rounded"></div>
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
          <h2 className="text-xl font-bold text-gray-800">Analisis Churn & Retensi Pelanggan</h2>
          <p className="text-gray-600">Evaluasi loyalitas pelanggan dan strategi retensi</p>
        </div>
        
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3">
          <div className="flex rounded-md overflow-hidden border border-gray-200">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 text-sm font-medium flex items-center ${
                activeTab === 'overview' 
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <BarChart2 className="mr-2 h-4 w-4" />
              Overview
            </button>
            <button
              onClick={() => setActiveTab('trends')}
              className={`px-3 py-1.5 text-sm font-medium flex items-center ${
                activeTab === 'trends' 
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              Trends
            </button>
          </div>
          
          <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      
      {churnData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="border border-red-100 bg-white shadow-sm">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Total Pelanggan</h4>
                    <p className="text-2xl font-bold mt-1">
                      {churnData.summary.totalCustomers.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {churnData.monthlyData[churnData.monthlyData.length - 1].newCustomers > 0 ? '+' : ''}
                      {churnData.monthlyData[churnData.monthlyData.length - 1].newCustomers.toLocaleString()} bulan ini
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100">
                    <div className="text-blue-500 h-8 w-8 flex items-center justify-center">
                      <Users size={24} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border border-red-100 bg-white shadow-sm">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Churn Rate</h4>
                    <p className="text-2xl font-bold mt-1">
                      {churnData.summary.churnRate}%
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Rata-rata 12 bulan terakhir
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-red-50 to-red-100">
                    <div className="text-red-500 h-8 w-8 flex items-center justify-center">
                      <UserMinus size={24} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border border-red-100 bg-white shadow-sm">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Retensi</h4>
                    <p className="text-2xl font-bold mt-1">
                      {churnData.summary.retentionRate}%
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Rata-rata 12 bulan terakhir
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-green-100">
                    <div className="text-green-500 h-8 w-8 flex items-center justify-center">
                      <UserPlus size={24} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border border-red-100 bg-white shadow-sm">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">CLV</h4>
                    <p className="text-2xl font-bold mt-1">
                      {formatCurrency(churnData.summary.customerLifetimeValue)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Nilai lifetime pelanggan
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100">
                    <div className="text-purple-500 h-8 w-8 flex items-center justify-center">
                      <Percent size={24} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {activeTab === 'overview' ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <Card className="border border-red-100 bg-white shadow-sm">
                  <CardHeader>
                    <CardTitle>Alasan Utama Churn</CardTitle>
                    <CardDescription>Faktor-faktor yang menyebabkan pelanggan berhenti bertransaksi</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {churnData.churnReasons
                        .sort((a: any, b: any) => b.percentage - a.percentage)
                        .map((reason: any, index: number) => (
                          <div key={reason.reason} className="space-y-1">
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-medium">{reason.reason}</span>
                              <span className="text-sm font-medium">{reason.percentage}%</span>
                            </div>
                            <Progress 
                              value={reason.percentage} 
                              max={100} 
                              className="h-2" 
                              indicatorClassName={
                                index === 0 ? 'bg-gradient-to-r from-red-600 to-orange-500' :
                                index === 1 ? 'bg-red-500' :
                                index === 2 ? 'bg-orange-500' :
                                index === 3 ? 'bg-amber-500' : 'bg-blue-500'
                              }
                            />
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="border border-red-100 bg-white shadow-sm">
                  <CardHeader>
                    <CardTitle>Segmentasi Risiko Churn</CardTitle>
                    <CardDescription>Distribusi pelanggan berdasarkan risiko churn</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-6 flex justify-center">
                      <div className="w-48 h-48 rounded-full border-8 border-gray-100 relative flex items-center justify-center">
                        <div 
                          className="absolute inset-0 rounded-full border-8 border-transparent"
                          style={{
                            background: `conic-gradient(#ef4444 0%, #ef4444 ${churnData.churnRiskSegments[0].percentage}%, #f59e0b ${churnData.churnRiskSegments[0].percentage}%, #f59e0b ${churnData.churnRiskSegments[0].percentage + churnData.churnRiskSegments[1].percentage}%, #22c55e ${churnData.churnRiskSegments[0].percentage + churnData.churnRiskSegments[1].percentage}%, #22c55e 100%)`,
                            clipPath: 'circle(50%)'
                          }}
                        ></div>
                        <div className="z-10 text-center">
                          <span className="text-2xl font-bold">{churnData.summary.totalCustomers.toLocaleString()}</span>
                          <p className="text-xs text-gray-500">Total Pelanggan</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-3 h-3 bg-red-500 mr-2"></div>
                          <span className="text-sm">Risiko Tinggi</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                            {churnData.churnRiskSegments[0].percentage}%
                          </Badge>
                          <span className="text-sm font-medium">{churnData.churnRiskSegments[0].count.toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-3 h-3 bg-amber-500 mr-2"></div>
                          <span className="text-sm">Risiko Menengah</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                            {churnData.churnRiskSegments[1].percentage}%
                          </Badge>
                          <span className="text-sm font-medium">{churnData.churnRiskSegments[1].count.toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-3 h-3 bg-green-500 mr-2"></div>
                          <span className="text-sm">Risiko Rendah</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            {churnData.churnRiskSegments[2].percentage}%
                          </Badge>
                          <span className="text-sm font-medium">{churnData.churnRiskSegments[2].count.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card className="border border-red-100 bg-white shadow-sm mb-6">
                <CardHeader>
                  <CardTitle>Strategi Retensi Pelanggan</CardTitle>
                  <CardDescription>Rekomendasi tindakan untuk mengurangi churn dan meningkatkan retensi</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border border-dashed border-red-200 rounded-md p-4 bg-red-50">
                      <div className="flex items-center mb-2">
                        <Badge className="bg-red-100 text-red-800 border-red-200 mr-2">Risiko Tinggi</Badge>
                        <h4 className="text-sm font-medium">Tindakan Segera</h4>
                      </div>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start">
                          <div className="flex-shrink-0 h-5 w-5 rounded-full bg-gradient-to-r from-red-500 to-orange-500 text-white flex items-center justify-center text-xs mr-2 mt-0.5">1</div>
                          <p>Kontak langsung via telepon untuk identifikasi masalah</p>
                        </li>
                        <li className="flex items-start">
                          <div className="flex-shrink-0 h-5 w-5 rounded-full bg-gradient-to-r from-red-500 to-orange-500 text-white flex items-center justify-center text-xs mr-2 mt-0.5">2</div>
                          <p>Tawarkan insentif khusus untuk pesanan berikutnya</p>
                        </li>
                        <li className="flex items-start">
                          <div className="flex-shrink-0 h-5 w-5 rounded-full bg-gradient-to-r from-red-500 to-orange-500 text-white flex items-center justify-center text-xs mr-2 mt-0.5">3</div>
                          <p>Prioritas stok untuk produk favorit mereka</p>
                        </li>
                      </ul>
                    </div>
                    
                    <div className="border border-dashed border-amber-200 rounded-md p-4 bg-amber-50">
                      <div className="flex items-center mb-2">
                        <Badge className="bg-amber-100 text-amber-800 border-amber-200 mr-2">Risiko Menengah</Badge>
                        <h4 className="text-sm font-medium">Tindakan Taktis</h4>
                      </div>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start">
                          <div className="flex-shrink-0 h-5 w-5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-white flex items-center justify-center text-xs mr-2 mt-0.5">1</div>
                          <p>Program loyalitas dengan poin untuk setiap pembelian</p>
                        </li>
                        <li className="flex items-start">
                          <div className="flex-shrink-0 h-5 w-5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-white flex items-center justify-center text-xs mr-2 mt-0.5">2</div>
                          <p>Email/WhatsApp reminder untuk pembelian berkala</p>
                        </li>
                        <li className="flex items-start">
                          <div className="flex-shrink-0 h-5 w-5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-white flex items-center justify-center text-xs mr-2 mt-0.5">3</div>
                          <p>Diskon khusus untuk kategori produk yang sering dibeli</p>
                        </li>
                      </ul>
                    </div>
                    
                    <div className="border border-dashed border-green-200 rounded-md p-4 bg-green-50">
                      <div className="flex items-center mb-2">
                        <Badge className="bg-green-100 text-green-800 border-green-200 mr-2">Risiko Rendah</Badge>
                        <h4 className="text-sm font-medium">Tindakan Strategis</h4>
                      </div>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start">
                          <div className="flex-shrink-0 h-5 w-5 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white flex items-center justify-center text-xs mr-2 mt-0.5">1</div>
                          <p>Program referral dengan insentif untuk kedua belah pihak</p>
                        </li>
                        <li className="flex items-start">
                          <div className="flex-shrink-0 h-5 w-5 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white flex items-center justify-center text-xs mr-2 mt-0.5">2</div>
                          <p>Cross-selling produk komplementer dengan paket hemat</p>
                        </li>
                        <li className="flex items-start">
                          <div className="flex-shrink-0 h-5 w-5 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white flex items-center justify-center text-xs mr-2 mt-0.5">3</div>
                          <p>Undangan ke acara eksklusif dan edukasi terkait produk</p>
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="border border-red-100 bg-white shadow-sm mb-6">
              <CardHeader>
                <CardTitle>Trend Churn & Retensi (12 Bulan Terakhir)</CardTitle>
                <CardDescription>Perubahan metrik churn dan retensi dari waktu ke waktu</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full relative">
                  {/* Simplified chart visualization */}
                  <div className="absolute top-0 left-0 right-0 h-64 border-b border-gray-200">
                    {churnData.monthlyData.map((item: any, index: number) => {
                      // Calculate height percentages for visualization
                      const barHeight = 60; // base height percentage for bars
                      
                      return (
                        <div
                          key={item.month}
                          className="absolute bottom-0 flex justify-center items-end"
                          style={{
                            left: `${(index / (churnData.monthlyData.length - 1)) * 100}%`,
                            transform: 'translateX(-50%)',
                            height: '100%'
                          }}
                        >
                          <div className="flex flex-col items-center">
                            {/* Retention bar */}
                            <div 
                              className="w-8 bg-green-500"
                              style={{ height: `${barHeight * (item.retentionRate / 100)}px` }}
                            ></div>
                            
                            {/* Churn bar - with some space between */}
                            <div className="h-1"></div>
                            <div 
                              className="w-8 bg-red-500"
                              style={{ height: `${barHeight * (item.churnRate / 100)}px` }}
                            ></div>
                          </div>
                          <div className="text-xs text-gray-500 mt-2">
                            {item.month.split('-')[1]}
                          </div>
                        </div>
                      );
                    })}
                    
                    {/* Draw line for new customers */}
                    <svg className="absolute inset-0 h-64 w-full overflow-visible">
                      <path
                        d={churnData.monthlyData.map((item: any, i: number) => {
                          // Scale the new customers to fit the chart height
                          const maxNewCustomers = Math.max(...churnData.monthlyData.map((d: any) => d.newCustomers));
                          const x = `${(i / (churnData.monthlyData.length - 1)) * 100}%`;
                          const y = `${64 - ((item.newCustomers / maxNewCustomers) * 60)}px`;
                          return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                        }).join(' ')}
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {churnData.monthlyData.map((item: any, i: number) => {
                        const maxNewCustomers = Math.max(...churnData.monthlyData.map((d: any) => d.newCustomers));
                        const x = `${(i / (churnData.monthlyData.length - 1)) * 100}%`;
                        const y = `${64 - ((item.newCustomers / maxNewCustomers) * 60)}px`;
                        
                        return (
                          <circle
                            key={i}
                            cx={x}
                            cy={y}
                            r="3"
                            fill="#3b82f6"
                          />
                        );
                      })}
                    </svg>
                  </div>
                  
                  <div className="mt-72">
                    <div className="flex justify-center items-center space-x-6">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-green-500 mr-2"></div>
                        <span className="text-xs text-gray-700">Retensi Rate</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-red-500 mr-2"></div>
                        <span className="text-xs text-gray-700">Churn Rate</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-blue-500 mr-2 rounded-full"></div>
                        <span className="text-xs text-gray-700">Pelanggan Baru</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 rounded-md border border-gray-200 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="font-semibold">Periode</TableHead>
                        <TableHead className="font-semibold text-right">Total Pelanggan</TableHead>
                        <TableHead className="font-semibold text-right">Pelanggan Aktif</TableHead>
                        <TableHead className="font-semibold text-center">Churn Rate</TableHead>
                        <TableHead className="font-semibold text-center">Retensi Rate</TableHead>
                        <TableHead className="font-semibold text-right">Pelanggan Baru</TableHead>
                        <TableHead className="font-semibold text-right">Pelanggan Hilang</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {churnData.monthlyData
                        .slice()
                        .reverse()
                        .map((item: any) => (
                          <TableRow key={item.month}>
                            <TableCell className="font-medium">
                              {item.month.replace('-', '/')}
                            </TableCell>
                            <TableCell className="text-right">
                              {item.customers.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right">
                              {item.activeCustomers.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge variant="outline" className={
                                item.churnRate > 14 ? 'bg-red-100 text-red-800 border-red-200' :
                                item.churnRate > 12 ? 'bg-amber-100 text-amber-800 border-amber-200' :
                                'bg-green-100 text-green-800 border-green-200'
                              }>
                                {item.churnRate}%
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge variant="outline" className={
                                item.retentionRate < 86 ? 'bg-red-100 text-red-800 border-red-200' :
                                item.retentionRate < 88 ? 'bg-amber-100 text-amber-800 border-amber-200' :
                                'bg-green-100 text-green-800 border-green-200'
                              }>
                                {item.retentionRate}%
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {item.newCustomers.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right">
                              {item.lostCustomers.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default CustomerChurnAnalysis;
