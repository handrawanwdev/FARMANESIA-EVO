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
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ArrowDownUp, Filter, Download, BarChart4, Zap, Target } from 'lucide-react';
import { generateMarketingCampaigns } from '@/utils/salesMockData';

interface MarketingPerformanceProps {
  dateRange: string;
}

const MarketingPerformance: React.FC<MarketingPerformanceProps> = ({ dateRange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [campaignData, setCampaignData] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortField, setSortField] = useState('roi');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  useEffect(() => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const campaigns = generateMarketingCampaigns(20); // Generate 20 campaigns
      setCampaignData(campaigns);
      setIsLoading(false);
    }, 800);
  }, [dateRange]);
  
  // Filter and sort campaigns
  const filteredCampaigns = campaignData
    .filter(campaign => {
      const matchesSearch = campaign.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'all' || campaign.type === typeFilter;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      const fieldA = a[sortField];
      const fieldB = b[sortField];
      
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
  
  // Get unique campaign types for filter
  const campaignTypes = Array.from(new Set(campaignData.map(c => c.type)));
  
  // Toggle sort
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };
  
  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };
  
  // Calculate summary metrics
  const calculateSummaryMetrics = () => {
    if (campaignData.length === 0) return { totalBudget: 0, totalRevenue: 0, avgRoi: 0, bestRoi: 0 };
    
    const totalBudget = campaignData.reduce((sum, campaign) => sum + campaign.budget, 0);
    const totalRevenue = campaignData.reduce((sum, campaign) => sum + campaign.revenue, 0);
    const avgRoi = campaignData.reduce((sum, campaign) => sum + campaign.roi, 0) / campaignData.length;
    const bestRoi = Math.max(...campaignData.map(campaign => campaign.roi));
    
    return { totalBudget, totalRevenue, avgRoi, bestRoi };
  };
  
  const { totalBudget, totalRevenue, avgRoi, bestRoi } = calculateSummaryMetrics();
  
  // Get ROI color
  const getRoiColor = (roi: number) => {
    if (roi >= 300) return 'text-green-600';
    if (roi >= 200) return 'text-emerald-600';
    if (roi >= 100) return 'text-blue-600';
    if (roi >= 0) return 'text-yellow-600';
    return 'text-red-600';
  };
  
  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active':
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Aktif</Badge>;
      case 'Completed':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">Selesai</Badge>;
      default:
        return <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-200">{status}</Badge>;
    }
  };
  
  return (
    <div className="p-4">
      <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center md:space-y-0 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Analisis Performa Marketing</h2>
          <p className="text-gray-600">Evaluasi kampanye marketing dan ROI</p>
        </div>
        
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="text"
              placeholder="Cari kampanye..."
              className="pl-9 border-red-200 focus:ring-red-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full md:w-48 border-red-200 focus:ring-red-400">
              <SelectValue placeholder="Semua Tipe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Tipe</SelectItem>
              {campaignTypes.map(type => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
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
                <h4 className="text-sm font-medium text-gray-500">Total Budget</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    formatCurrency(totalBudget)
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Untuk ${campaignData.length} kampanye`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100">
                <div className="text-orange-500 h-8 w-8 flex items-center justify-center">
                  <Filter size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Total Revenue</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    formatCurrency(totalRevenue)
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Profit: ${formatCurrency(totalRevenue - totalBudget)}`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-green-100">
                <div className="text-green-500 h-8 w-8 flex items-center justify-center">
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
                <h4 className="text-sm font-medium text-gray-500">ROI Rata-rata</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${avgRoi.toFixed(1)}%`
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Target: > 200%`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100">
                <div className="text-blue-500 h-8 w-8 flex items-center justify-center">
                  <Zap size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">ROI Terbaik</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${bestRoi.toFixed(1)}%`
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    campaignData.length > 0 ? 
                      `${campaignData.find(c => c.roi === bestRoi)?.type}` : 
                      'Tidak ada data'
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100">
                <div className="text-purple-500 h-8 w-8 flex items-center justify-center">
                  <Target size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card className="border border-red-100 bg-white shadow-sm mb-6">
        <CardHeader className="pb-0">
          <CardTitle>Daftar Kampanye Marketing</CardTitle>
          <CardDescription>Detail performa dan ROI kampanye</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-10 bg-gray-200 rounded mb-4"></div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded mb-2"></div>
              ))}
            </div>
          ) : filteredCampaigns.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-300 rounded-lg bg-gray-50">
              <Search className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">Tidak Ada Data</h3>
              <p className="mt-1 text-sm text-gray-500">
                Tidak ada kampanye marketing yang cocok dengan filter Anda.
              </p>
            </div>
          ) : (
            <div className="rounded-md border border-gray-200 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('name')}
                        className="font-semibold -ml-3"
                      >
                        Nama Kampanye
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'name' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('type')}
                        className="font-semibold -ml-3"
                      >
                        Tipe
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'type' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('budget')}
                        className="font-semibold -ml-3"
                      >
                        Budget
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'budget' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('revenue')}
                        className="font-semibold -ml-3"
                      >
                        Revenue
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'revenue' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('roi')}
                        className="font-semibold -ml-3"
                      >
                        ROI
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'roi' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">Conversion</TableHead>
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('costPerAcquisition')}
                        className="font-semibold -ml-3"
                      >
                        CPA
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'costPerAcquisition' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCampaigns.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell className="font-medium">{campaign.name}</TableCell>
                      <TableCell>{campaign.type}</TableCell>
                      <TableCell className="text-right">{formatCurrency(campaign.budget)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(campaign.revenue)}</TableCell>
                      <TableCell className="text-center">
                        <span className={`font-medium ${getRoiColor(campaign.roi)}`}>
                          {campaign.roi}%
                        </span>
                        <div className="mt-1">
                          <Progress 
                            className="h-1.5" 
                            value={Math.min(100, campaign.roi / 5)} 
                            indicatorClassName={
                              campaign.roi >= 300 ? 'bg-green-500' :
                              campaign.roi >= 200 ? 'bg-emerald-500' :
                              campaign.roi >= 100 ? 'bg-blue-500' :
                              campaign.roi >= 0 ? 'bg-yellow-500' : 'bg-red-500'
                            }
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div>{campaign.conversionRate}%</div>
                        <div className="text-xs text-gray-500">
                          {campaign.conversions} konversi
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {formatCurrency(campaign.costPerAcquisition)}
                      </TableCell>
                      <TableCell className="text-center">
                        {getStatusBadge(campaign.status)}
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
          <CardTitle>Distribusi ROI Kampanye</CardTitle>
          <CardDescription>Perbandingan ROI per tipe kampanye</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <div className="w-full lg:min-w-[800px] h-64 border border-dashed border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BarChart4 size={48} className="mx-auto mb-2 text-red-300" />
                <p>Grafik Distribusi ROI per Tipe Kampanye</p>
                <p className="text-sm mt-1">Bar Chart: ROI Comparison</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MarketingPerformance;
