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
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Users, 
  CreditCard, 
  TrendingUp, 
  TrendingDown, 
  UserCheck, 
  BarChart4, 
  PieChart, 
  Activity,
  Download
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { generateCustomerSegments } from '@/utils/salesMockData';

interface CustomerSegmentationAnalysisProps {
  dateRange: string;
}

const CustomerSegmentationAnalysis: React.FC<CustomerSegmentationAnalysisProps> = ({ dateRange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [segments, setSegments] = useState<any[]>([]);
  const [segmentView, setSegmentView] = useState<'rfm' | 'clv' | 'growth'>('rfm');
  
  useEffect(() => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const customerSegments = generateCustomerSegments();
      setSegments(customerSegments);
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
  
  // Get growth badge
  const getGrowthBadge = (growth: number) => {
    const isPositive = growth >= 0;
    const badgeClass = isPositive 
      ? 'bg-green-100 text-green-800 border-green-200' 
      : 'bg-red-100 text-red-800 border-red-200';
    const Icon = isPositive ? TrendingUp : TrendingDown;
    
    return (
      <Badge variant="outline" className={badgeClass}>
        <Icon className="mr-1 h-3 w-3" />
        {Math.abs(growth)}%
      </Badge>
    );
  };
  
  // Calculate total customers
  const totalCustomers = segments.reduce((sum, segment) => sum + segment.count, 0);
  
  // Calculate weighted average CLV
  const avgClv = segments.reduce((sum, segment) => 
    sum + (segment.clv * segment.count), 0) / totalCustomers;
  
  // Find highest retention segment
  const highestRetention = segments.length > 0 
    ? Math.max(...segments.map(segment => segment.retentionRate)) 
    : 0;
    
  // Find highest growth segment
  const highestGrowth = segments.length > 0 
    ? Math.max(...segments.map(segment => segment.growth)) 
    : 0;
  
  // Segment metrics based on view type
  const getSegmentMetricLabel = () => {
    switch(segmentView) {
      case 'rfm':
        return 'Purchase Frequency';
      case 'clv':
        return 'Customer Lifetime Value';
      case 'growth':
        return 'Growth Rate';
      default:
        return 'Metric';
    }
  };
  
  const getSegmentMetricValue = (segment: any) => {
    switch(segmentView) {
      case 'rfm':
        return segment.purchaseFrequency;
      case 'clv':
        return segment.clv;
      case 'growth':
        return segment.growth;
      default:
        return 0;
    }
  };
  
  const getSegmentProgressColor = (segment: any) => {
    switch(segmentView) {
      case 'rfm':
        return segment.purchaseFrequency > 2 ? 'bg-green-500' :
               segment.purchaseFrequency > 1 ? 'bg-blue-500' : 'bg-yellow-500';
      case 'clv':
        return segment.clv > 5000000 ? 'bg-green-500' :
               segment.clv > 2000000 ? 'bg-blue-500' : 'bg-yellow-500';
      case 'growth':
        return segment.growth > 5 ? 'bg-green-500' :
               segment.growth > 0 ? 'bg-blue-500' : 'bg-red-500';
      default:
        return 'bg-blue-500';
    }
  };
  
  const getSegmentProgressValue = (segment: any) => {
    switch(segmentView) {
      case 'rfm':
        return (segment.purchaseFrequency / 3) * 100;
      case 'clv':
        return (segment.clv / 10000000) * 100;
      case 'growth':
        return ((segment.growth + 10) / 20) * 100; // Scale -10% to +10% to 0-100%
      default:
        return 50;
    }
  };
  
  // RFM score calculation
  const calculateRfmScore = (segment: any) => {
    // R score: based on retention rate
    const rScore = Math.round((segment.retentionRate / 100) * 5);
    
    // F score: based on purchase frequency
    const fScore = Math.round(Math.min(segment.purchaseFrequency * 1.5, 5));
    
    // M score: based on avg order value
    const mScore = Math.round((segment.avgOrderValue / 1500000) * 5);
    
    return { rScore, fScore, mScore, total: rScore + fScore + mScore };
  };
  
  return (
    <div className="p-4">
      <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center md:space-y-0 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Analisis Segmentasi Pelanggan</h2>
          <p className="text-gray-600">Segmentasi dan profil pelanggan berdasarkan pola pembelian</p>
        </div>
        
        <div className="flex space-x-3">
          <Select value={segmentView} onValueChange={(value: 'rfm' | 'clv' | 'growth') => setSegmentView(value)}>
            <SelectTrigger className="w-40 border-red-200 focus:ring-red-400">
              <SelectValue placeholder="Tampilan RFM" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rfm">Tampilan RFM</SelectItem>
              <SelectItem value="clv">Tampilan CLV</SelectItem>
              <SelectItem value="growth">Tampilan Growth</SelectItem>
            </SelectContent>
          </Select>
          
          <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Total Pelanggan</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    totalCustomers.toLocaleString()
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Dalam ${segments.length} segmen`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-100">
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
                <h4 className="text-sm font-medium text-gray-500">Customer Lifetime Value</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    formatCurrency(avgClv)
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Rata-rata per pelanggan`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-emerald-100">
                <div className="text-green-500 h-8 w-8 flex items-center justify-center">
                  <CreditCard size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Highest Retention</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${highestRetention}%`
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    segments.find(s => s.retentionRate === highestRetention)?.name || 'N/A'
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100">
                <div className="text-purple-500 h-8 w-8 flex items-center justify-center">
                  <UserCheck size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Highest Growth</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${highestGrowth}%`
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    segments.find(s => s.growth === highestGrowth)?.name || 'N/A'
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100">
                <div className="text-orange-500 h-8 w-8 flex items-center justify-center">
                  <Activity size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardHeader>
            <CardTitle>Distribusi Pelanggan per Segmen</CardTitle>
            <CardDescription>Persentase pelanggan di setiap segmen</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="animate-pulse">
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            ) : (
              <div className="h-64 relative">
                {/* Simplified pie chart visualization */}
                <div className="flex items-center justify-center h-full">
                  <div className="w-32 h-32 rounded-full border-8 border-red-500 flex items-center justify-center relative">
                    <div className="w-24 h-24 rounded-full border-8 border-blue-500 flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full border-8 border-green-500 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full border-8 border-yellow-500"></div>
                      </div>
                    </div>
                    <PieChart className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-gray-200 h-full w-full opacity-20" />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {segments.map((segment, index) => (
                    <div key={segment.id} className="flex items-center">
                      <div className={`h-3 w-3 rounded-full 
                        ${index === 0 ? 'bg-red-500' : 
                          index === 1 ? 'bg-blue-500' : 
                          index === 2 ? 'bg-green-500' : 'bg-yellow-500'}`}
                      ></div>
                      <span className="ml-2 text-xs">{segment.name} ({segment.percentTotal}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardHeader>
            <CardTitle>RFM Analysis</CardTitle>
            <CardDescription>Recency, Frequency, Monetary Analysis</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="animate-pulse">
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            ) : (
              <div className="h-64">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Segment</TableHead>
                      <TableHead className="text-center">R Score</TableHead>
                      <TableHead className="text-center">F Score</TableHead>
                      <TableHead className="text-center">M Score</TableHead>
                      <TableHead className="text-center">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {segments.map(segment => {
                      const { rScore, fScore, mScore, total } = calculateRfmScore(segment);
                      return (
                        <TableRow key={segment.id}>
                          <TableCell className="font-medium">{segment.name}</TableCell>
                          <TableCell className="text-center">
                            <Badge className={`${rScore >= 4 ? 'bg-green-100 text-green-800' : 
                                              rScore >= 3 ? 'bg-blue-100 text-blue-800' : 
                                              'bg-yellow-100 text-yellow-800'}`}>
                              {rScore}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className={`${fScore >= 4 ? 'bg-green-100 text-green-800' : 
                                              fScore >= 3 ? 'bg-blue-100 text-blue-800' : 
                                              'bg-yellow-100 text-yellow-800'}`}>
                              {fScore}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className={`${mScore >= 4 ? 'bg-green-100 text-green-800' : 
                                              mScore >= 3 ? 'bg-blue-100 text-blue-800' : 
                                              'bg-yellow-100 text-yellow-800'}`}>
                              {mScore}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center font-bold">
                            {total}/15
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                <div className="mt-4 text-xs text-gray-500">
                  <div>R = Recency (seberapa baru transaksi terakhir)</div>
                  <div>F = Frequency (seberapa sering bertransaksi)</div>
                  <div>M = Monetary (seberapa besar nilai transaksi)</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader>
          <CardTitle>Detail Segmen Pelanggan</CardTitle>
          <CardDescription>Analisis metrik per segmen pelanggan</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-10 bg-gray-200 rounded mb-4"></div>
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded mb-2"></div>
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Segmen</TableHead>
                  <TableHead className="text-center">Jumlah</TableHead>
                  <TableHead className="text-center">Avg Order Value</TableHead>
                  <TableHead className="text-center">Frekuensi</TableHead>
                  <TableHead className="text-center">Retention</TableHead>
                  <TableHead className="text-center">CLV</TableHead>
                  <TableHead className="text-center">Growth</TableHead>
                  <TableHead>{getSegmentMetricLabel()}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {segments.map(segment => (
                  <TableRow key={segment.id}>
                    <TableCell className="font-medium">{segment.name}</TableCell>
                    <TableCell className="text-center">
                      {segment.count.toLocaleString()} 
                      <span className="text-xs text-gray-500 ml-1">({segment.percentTotal}%)</span>
                    </TableCell>
                    <TableCell className="text-center">
                      {formatCurrency(segment.avgOrderValue)}
                    </TableCell>
                    <TableCell className="text-center">{segment.purchaseFrequency.toFixed(1)}x</TableCell>
                    <TableCell className="text-center">{segment.retentionRate}%</TableCell>
                    <TableCell className="text-center">{formatCurrency(segment.clv)}</TableCell>
                    <TableCell className="text-center">
                      {getGrowthBadge(segment.growth)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <div className="w-full mr-2">
                          <Progress 
                            className="h-2" 
                            value={getSegmentProgressValue(segment)} 
                            indicatorClassName={getSegmentProgressColor(segment)}
                          />
                        </div>
                        <div className="min-w-[60px] text-right">
                          {segmentView === 'clv' 
                            ? formatCurrency(getSegmentMetricValue(segment)).replace('Rp', '')
                            : getSegmentMetricValue(segment).toFixed(1) + (segmentView === 'growth' ? '%' : '')}
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerSegmentationAnalysis;
