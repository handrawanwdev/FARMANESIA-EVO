import React, { useState, useEffect } from 'react';
import { 
  ArrowDownUp,
  Search,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  Truck,
  CheckCircle,
  BarChart3,
  Download,
  Filter
} from 'lucide-react';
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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

// Types for distributor data
interface Distributor {
  id: string;
  name: string;
  code: string;
  orderFulfillmentRate: number;
  onTimeDeliveryRate: number;
  avgLeadTime: number;
  qualityScore: number;
  priceCompetitiveness: number;
  responseTime: number;
  totalOrders: number;
  totalValue: number;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
  kpiScore: number;
}

interface DistributorAnalysisProps {
  dateRange: string;
}

const DistributorAnalysis: React.FC<DistributorAnalysisProps> = ({ dateRange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('kpiScore');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [distributors, setDistributors] = useState<Distributor[]>([]);
  
  // Filter and sort distributors
  const filteredDistributors = distributors
    .filter(distributor => 
      distributor.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      distributor.code.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      const fieldA = a[sortField as keyof Distributor];
      const fieldB = b[sortField as keyof Distributor];
      
      if (typeof fieldA === 'number' && typeof fieldB === 'number') {
        return sortDirection === 'asc' ? fieldA - fieldB : fieldB - fieldA;
      }
      
      if (typeof fieldA === 'string' && typeof fieldB === 'string') {
        return sortDirection === 'asc' 
          ? fieldA.localeCompare(fieldB) 
          : fieldB.localeCompare(fieldA);
      }
      
      return 0;
    });

  // Generate mock data based on date range
  useEffect(() => {
    setIsLoading(true);
    
    // Simulate API call with loading delay
    setTimeout(() => {
      // Mock data generator function - in real app this would be replaced with API call
      const generateMockDistributors = (): Distributor[] => {
        const distributorNames = [
          'PT Kimia Farma Trading & Distribution', 
          'PT Bina San Prima', 
          'PT Anugrah Pharmindo Lestari',
          'PT Enseval Putera Megatrading',
          'PT Parit Padang Global',
          'PT Mensa Binasukses',
          'PT Tempo Scan Pacific',
          'PT Kalbe Farma Distribution',
          'PT Anugerah Argon Medica',
          'PT Sapta Sari Tama',
          'PT Merapi Utama Pharma',
          'PT Phapros Tbk.',
          'PT Kebayoran Pharma',
          'PT Mitrafarma Global',
          'PT Dharma Putra Medika'
        ];
          
        // Generate 15 distributors with varying data based on date range
        return distributorNames.map((name, idx) => {
          // Calculate values based on date range to simulate realistic data variations
          const multiplier = 
            dateRange === '7d' ? 1 : 
            dateRange === '30d' ? 0.95 : 
            dateRange === '90d' ? 0.9 : 
            dateRange === '1y' ? 0.85 : 1;
            
          // Generate base values with some randomization
          const baseOrderFulfillment = (Math.random() * 15 + 80) * multiplier; // 80-95%
          const baseOnTimeDelivery = (Math.random() * 20 + 75) * multiplier; // 75-95%
          const baseLeadTime = Math.floor(Math.random() * 3 + 2); // 2-5 days
          const baseQualityScore = (Math.random() * 15 + 80) * multiplier; // 80-95%
          const basePriceComp = (Math.random() * 25 + 70) * multiplier; // 70-95%
          const baseResponse = Math.floor(Math.random() * 8 + 8); // 8-16 hours
          const baseTotalOrders = Math.floor(Math.random() * 500 + 100) * (dateRange === '7d' ? 1 : dateRange === '30d' ? 4 : dateRange === '90d' ? 12 : 48);
          const baseOrderValue = Math.floor(Math.random() * 5000000 + 5000000) * (dateRange === '7d' ? 1 : dateRange === '30d' ? 4 : dateRange === '90d' ? 12 : 48);
            
          // Calculate KPI score as weighted average
          const kpiScore = (
            baseOrderFulfillment * 0.25 + 
            baseOnTimeDelivery * 0.25 + 
            (100 - (baseLeadTime / 5 * 100)) * 0.15 + 
            baseQualityScore * 0.20 + 
            basePriceComp * 0.15
          );
          
          return {
            id: `DST${(idx + 1).toString().padStart(3, '0')}`,
            name,
            code: `D${(idx + 1).toString().padStart(4, '0')}`,
            orderFulfillmentRate: parseFloat(baseOrderFulfillment.toFixed(1)),
            onTimeDeliveryRate: parseFloat(baseOnTimeDelivery.toFixed(1)),
            avgLeadTime: baseLeadTime,
            qualityScore: parseFloat(baseQualityScore.toFixed(1)),
            priceCompetitiveness: parseFloat(basePriceComp.toFixed(1)),
            responseTime: baseResponse,
            totalOrders: baseTotalOrders,
            totalValue: baseOrderValue,
            trend: Math.random() > 0.7 ? 'up' : Math.random() > 0.4 ? 'stable' : 'down',
            trendPercentage: Math.floor(Math.random() * 10) + 1,
            kpiScore: parseFloat(kpiScore.toFixed(1))
          };
        });
      };
      
      setDistributors(generateMockDistributors());
      setIsLoading(false);
    }, 1000);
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

  // Toggle sort direction and field
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-emerald-600';
    if (score >= 70) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  // Get progress color
  const getProgressColor = (score: number) => {
    if (score >= 90) return 'bg-green-600';
    if (score >= 80) return 'bg-emerald-600';
    if (score >= 70) return 'bg-yellow-600';
    if (score >= 60) return 'bg-orange-600';
    return 'bg-red-600';
  };

  // Trend icon
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <ArrowDownUp className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="p-4">
      <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center md:space-y-0 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Analisis Performa Distributor</h2>
          <p className="text-gray-600">Metrik KPI dan perbandingan distributor</p>
        </div>
        
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="text"
              placeholder="Cari distributor..."
              className="pl-9 border-red-200 focus:ring-red-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
            <Filter className="mr-2 h-4 w-4" />
            Filter KPI
          </Button>
          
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
                <h4 className="text-sm font-medium text-gray-500">Rata-rata Pemenuhan Pesanan</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${distributors.reduce((sum, dist) => sum + dist.orderFulfillmentRate, 0) / distributors.length}%`
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Target: 95.0%`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100">
                <div className="text-blue-500 h-8 w-8 flex items-center justify-center">
                  <CheckCircle size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Rata-rata Ketepatan Waktu</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${distributors.reduce((sum, dist) => sum + dist.onTimeDeliveryRate, 0) / distributors.length}%`
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Target: 90.0%`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-green-100">
                <div className="text-green-500 h-8 w-8 flex items-center justify-center">
                  <Truck size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Rata-rata Lead Time</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${(distributors.reduce((sum, dist) => sum + dist.avgLeadTime, 0) / distributors.length).toFixed(1)} Hari`
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Target: < 3 Hari`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100">
                <div className="text-orange-500 h-8 w-8 flex items-center justify-center">
                  <Clock size={24} />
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
              <CardTitle>Top 5 Distributor Berdasarkan KPI</CardTitle>
              <CardDescription>Perbandingan performa distributor dengan skor KPI terbobot</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4 mb-4">
                  <div className="w-36 h-5 bg-gray-200 rounded"></div>
                  <div className="flex-1 h-5 bg-gray-200 rounded"></div>
                  <div className="w-12 h-5 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {distributors.sort((a, b) => b.kpiScore - a.kpiScore).slice(0, 5).map((distributor, idx) => (
                <div key={distributor.id} className="flex items-center">
                  <div className="w-40 mr-4">
                    <div className="font-medium">{distributor.name.length > 25 ? distributor.name.substring(0, 22) + '...' : distributor.name}</div>
                    <div className="text-xs text-gray-500">{distributor.code}</div>
                  </div>
                  <div className="flex-1 mr-4">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Skor KPI</span>
                      <span className={`text-sm font-medium ${getScoreColor(distributor.kpiScore)}`}>{distributor.kpiScore}</span>
                    </div>
                    <Progress value={distributor.kpiScore} max={100} className={`h-2 ${getProgressColor(distributor.kpiScore)}`} />
                  </div>
                  <div className="flex items-center w-24">
                    {getTrendIcon(distributor.trend)}
                    <span className={`ml-1 text-sm ${
                      distributor.trend === 'up' ? 'text-green-600' : 
                      distributor.trend === 'down' ? 'text-red-600' : 
                      'text-gray-600'
                    }`}>
                      {distributor.trendPercentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card className="border border-red-100 bg-white shadow-sm mb-6">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Perbandingan KPI Distributor</CardTitle>
              <CardDescription>Analisis metrik kinerja per distributor</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <div className="w-full lg:min-w-[800px] h-64 border border-dashed border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BarChart3 size={48} className="mx-auto mb-2 text-red-300" />
                <p>Grafik Perbandingan KPI Distributor</p>
                <p className="text-sm mt-1">Bar Chart: KPI Metrics Comparison</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader className="pb-0">
          <CardTitle>Daftar Performa Distributor</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-10 bg-gray-200 rounded mb-4"></div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded mb-2"></div>
              ))}
            </div>
          ) : filteredDistributors.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-300 rounded-lg bg-gray-50">
              <Search className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">Tidak Ada Distributor</h3>
              <p className="mt-1 text-sm text-gray-500">
                Tidak ada distributor yang cocok dengan pencarian Anda.
              </p>
            </div>
          ) : (
            <div className="rounded-md border border-gray-200 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[250px]">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('name')}
                        className="font-semibold -ml-3"
                      >
                        Nama Distributor
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'name' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('orderFulfillmentRate')}
                        className="font-semibold -ml-3"
                      >
                        Pemenuhan
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'orderFulfillmentRate' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('onTimeDeliveryRate')}
                        className="font-semibold -ml-3"
                      >
                        Ketepatan
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'onTimeDeliveryRate' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('avgLeadTime')}
                        className="font-semibold -ml-3"
                      >
                        Lead Time
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'avgLeadTime' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('qualityScore')}
                        className="font-semibold -ml-3"
                      >
                        Kualitas
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'qualityScore' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('totalOrders')}
                        className="font-semibold -ml-3"
                      >
                        Pesanan
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'totalOrders' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('kpiScore')}
                        className="font-semibold -ml-3"
                      >
                        KPI
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'kpiScore' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDistributors.slice(0, 10).map((distributor) => (
                    <TableRow key={distributor.id}>
                      <TableCell className="font-medium">
                        <div>
                          {distributor.name}
                          <div className="text-xs text-gray-500">Kode: {distributor.code}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Progress 
                            value={distributor.orderFulfillmentRate} 
                            max={100} 
                            className={`h-2 w-14 mr-2 ${getProgressColor(distributor.orderFulfillmentRate)}`} 
                          />
                          <span>{distributor.orderFulfillmentRate}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Progress 
                            value={distributor.onTimeDeliveryRate} 
                            max={100} 
                            className={`h-2 w-14 mr-2 ${getProgressColor(distributor.onTimeDeliveryRate)}`} 
                          />
                          <span>{distributor.onTimeDeliveryRate}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`${distributor.avgLeadTime <= 3 ? 'bg-green-100 text-green-800 border-green-200' : 'bg-orange-100 text-orange-800 border-orange-200'}`}>
                          {distributor.avgLeadTime} Hari
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Progress 
                            value={distributor.qualityScore} 
                            max={100} 
                            className={`h-2 w-14 mr-2 ${getProgressColor(distributor.qualityScore)}`} 
                          />
                          <span>{distributor.qualityScore}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {distributor.totalOrders.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Badge className={`font-bold bg-gradient-to-r from-red-600 to-orange-500 text-white`}>
                            {distributor.kpiScore}
                          </Badge>
                          <div className="ml-2 flex items-center">
                            {getTrendIcon(distributor.trend)}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredDistributors.length > 10 && (
                <div className="px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
                  Menampilkan 10 dari {filteredDistributors.length} distributor
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DistributorAnalysis;
