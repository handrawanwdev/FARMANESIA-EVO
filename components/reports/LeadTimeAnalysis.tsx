import React, { useState, useEffect } from 'react';
import { 
  ArrowDownUp,
  Search,
  Clock,
  AlertTriangle,
  Truck,
  Package,
  Download,
  Filter,
  BarChart3,
  LineChart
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

// Lead time data types
interface LeadTimeDetail {
  id: string;
  distributorId: string;
  distributorName: string;
  poNumber: string;
  poDate: string;
  receiptDate: string;
  totalLeadTime: number;
  processingTime: number;
  shippingTime: number;
  receivingTime: number;
  totalItems: number;
  totalValue: number;
  status: 'ontime' | 'delayed' | 'critical';
  isOutlier: boolean;
}

interface DistributorLTSummary {
  id: string;
  name: string;
  avgLeadTime: number;
  minLeadTime: number;
  maxLeadTime: number;
  onTimePercentage: number;
  totalOrders: number;
  trend: 'improving' | 'stable' | 'degrading';
  trendValue: number;
}

interface LeadTimeAnalysisProps {
  dateRange: string;
}

const LeadTimeAnalysis: React.FC<LeadTimeAnalysisProps> = ({ dateRange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [leadTimeDetails, setLeadTimeDetails] = useState<LeadTimeDetail[]>([]);
  const [distributorSummaries, setDistributorSummaries] = useState<DistributorLTSummary[]>([]);
  const [distributorFilter, setDistributorFilter] = useState('all');
  const [sortField, setSortField] = useState('totalLeadTime');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [showOutliers, setShowOutliers] = useState(true);

  // Filter and sort lead time details
  const filteredLeadTimeDetails = leadTimeDetails
    .filter(detail => {
      const matchesSearch = detail.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            detail.distributorName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDistributor = distributorFilter === 'all' || detail.distributorId === distributorFilter;
      
      const matchesOutlier = showOutliers || !detail.isOutlier;
      
      return matchesSearch && matchesDistributor && matchesOutlier;
    })
    .sort((a, b) => {
      const fieldA = a[sortField as keyof LeadTimeDetail];
      const fieldB = b[sortField as keyof LeadTimeDetail];
      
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

  // Generate mock data
  useEffect(() => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      // Mock distributor data
      const distributors = [
        { id: 'DST001', name: 'PT Kimia Farma Trading & Distribution' },
        { id: 'DST002', name: 'PT Bina San Prima' },
        { id: 'DST003', name: 'PT Anugrah Pharmindo Lestari' },
        { id: 'DST004', name: 'PT Enseval Putera Megatrading' },
        { id: 'DST005', name: 'PT Parit Padang Global' },
        { id: 'DST006', name: 'PT Mensa Binasukses' },
        { id: 'DST007', name: 'PT Tempo Scan Pacific' }
      ];

      // Generate lead time details
      const generateLeadTimeDetails = (): LeadTimeDetail[] => {
        const details: LeadTimeDetail[] = [];
        const orderCount = dateRange === '7d' ? 50 : 
                          dateRange === '30d' ? 150 : 
                          dateRange === '90d' ? 400 : 800;
        
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(dateRange === '7d' ? '7' : 
                                                        dateRange === '30d' ? '30' : 
                                                        dateRange === '90d' ? '90' : '365'));
        
        for (let i = 0; i < orderCount; i++) {
          // Random distributor
          const distributor = distributors[Math.floor(Math.random() * distributors.length)];
          
          // Random PO date
          const poDate = new Date(startDate);
          poDate.setDate(poDate.getDate() + Math.floor(Math.random() * parseInt(dateRange === '7d' ? '7' : 
                                                                             dateRange === '30d' ? '30' : 
                                                                             dateRange === '90d' ? '90' : '365')));
          
          // Calculate processing, shipping and receiving times
          const processingTime = Math.random() * 1.5 + 0.5; // 0.5 - 2 days
          const shippingTime = Math.random() * 2 + 1; // 1 - 3 days
          const receivingTime = Math.random() * 1 + 0.5; // 0.5 - 1.5 days
          
          const totalLeadTime = processingTime + shippingTime + receivingTime;
          
          // Calculate receipt date
          const receiptDate = new Date(poDate);
          receiptDate.setDate(receiptDate.getDate() + Math.floor(totalLeadTime));
          
          // Determine if this is an outlier (random, but more likely for longer lead times)
          const isOutlier = totalLeadTime > 6 || (totalLeadTime > 5 && Math.random() > 0.7);
          
          // Status based on lead time
          let status: 'ontime' | 'delayed' | 'critical';
          if (totalLeadTime <= 3) status = 'ontime';
          else if (totalLeadTime <= 5) status = 'delayed';
          else status = 'critical';
          
          details.push({
            id: `LT${(i + 1).toString().padStart(5, '0')}`,
            distributorId: distributor.id,
            distributorName: distributor.name,
            poNumber: `PO${Math.floor(Math.random() * 9000 + 1000)}-${poDate.getFullYear().toString().substring(2)}`,
            poDate: poDate.toISOString(),
            receiptDate: receiptDate.toISOString(),
            totalLeadTime: parseFloat(totalLeadTime.toFixed(1)),
            processingTime: parseFloat(processingTime.toFixed(1)),
            shippingTime: parseFloat(shippingTime.toFixed(1)),
            receivingTime: parseFloat(receivingTime.toFixed(1)),
            totalItems: Math.floor(Math.random() * 50) + 5,
            totalValue: Math.floor(Math.random() * 50000000) + 5000000,
            status,
            isOutlier
          });
        }
        
        return details;
      };
      
      // Generate distributor summaries
      const generateDistributorSummaries = (details: LeadTimeDetail[]): DistributorLTSummary[] => {
        return distributors.map(distributor => {
          const distributorOrders = details.filter(detail => detail.distributorId === distributor.id);
          
          if (distributorOrders.length === 0) {
            return {
              id: distributor.id,
              name: distributor.name,
              avgLeadTime: 0,
              minLeadTime: 0,
              maxLeadTime: 0,
              onTimePercentage: 0,
              totalOrders: 0,
              trend: 'stable',
              trendValue: 0
            };
          }
          
          const avgLeadTime = distributorOrders.reduce((sum, order) => sum + order.totalLeadTime, 0) / distributorOrders.length;
          const minLeadTime = Math.min(...distributorOrders.map(order => order.totalLeadTime));
          const maxLeadTime = Math.max(...distributorOrders.map(order => order.totalLeadTime));
          const onTimeOrders = distributorOrders.filter(order => order.status === 'ontime').length;
          const onTimePercentage = (onTimeOrders / distributorOrders.length) * 100;
          
          // Random trend
          const trend = Math.random() > 0.6 ? 'improving' : Math.random() > 0.4 ? 'stable' : 'degrading';
          const trendValue = Math.floor(Math.random() * 15) + 1;
          
          return {
            id: distributor.id,
            name: distributor.name,
            avgLeadTime: parseFloat(avgLeadTime.toFixed(1)),
            minLeadTime,
            maxLeadTime,
            onTimePercentage: parseFloat(onTimePercentage.toFixed(1)),
            totalOrders: distributorOrders.length,
            trend,
            trendValue
          };
        });
      };
      
      const generatedDetails = generateLeadTimeDetails();
      setLeadTimeDetails(generatedDetails);
      setDistributorSummaries(generateDistributorSummaries(generatedDetails));
      setIsLoading(false);
    }, 1000);
  }, [dateRange]);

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

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date);
  };

  // Get status badge color
  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'ontime':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'delayed':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="p-4">
      <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center md:space-y-0 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Analisis Lead Time</h2>
          <p className="text-gray-600">Waktu proses dari PO hingga penerimaan barang</p>
        </div>
        
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="text"
              placeholder="Cari PO atau distributor..."
              className="pl-9 border-red-200 focus:ring-red-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <Select value={distributorFilter} onValueChange={setDistributorFilter}>
            <SelectTrigger className="w-full md:w-64 border-red-200 focus:ring-red-400">
              <SelectValue placeholder="Semua Distributor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Distributor</SelectItem>
              {distributorSummaries.map(dist => (
                <SelectItem key={dist.id} value={dist.id}>{dist.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button 
            variant="outline" 
            className={`border-red-200 ${showOutliers ? 'text-red-600 hover:bg-red-50' : 'bg-red-50 text-red-800'}`}
            onClick={() => setShowOutliers(!showOutliers)}
          >
            <AlertTriangle className="mr-2 h-4 w-4" />
            {showOutliers ? 'Sembunyikan Outlier' : 'Tampilkan Outlier'}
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
                <h4 className="text-sm font-medium text-gray-500">Rata-rata Lead Time</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${(leadTimeDetails.reduce((sum, detail) => sum + detail.totalLeadTime, 0) / leadTimeDetails.length).toFixed(1)} Hari`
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
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">% Pengiriman Tepat Waktu</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${((leadTimeDetails.filter(d => d.status === 'ontime').length / leadTimeDetails.length) * 100).toFixed(1)}%`
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Target: > 90%`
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
                <h4 className="text-sm font-medium text-gray-500">Pesanan dengan Keterlambatan Kritis</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    `${leadTimeDetails.filter(d => d.status === 'critical').length}`
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `${((leadTimeDetails.filter(d => d.status === 'critical').length / leadTimeDetails.length) * 100).toFixed(1)}% dari total pesanan`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-red-50 to-red-100">
                <div className="text-red-500 h-8 w-8 flex items-center justify-center">
                  <AlertTriangle size={24} />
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
              <CardTitle>Rata-rata Lead Time per Distributor</CardTitle>
              <CardDescription>Perbandingan dan tren waktu pemrosesan PO</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <div className="w-full lg:min-w-[800px] h-64 border border-dashed border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BarChart3 size={48} className="mx-auto mb-2 text-red-300" />
                <p>Grafik Lead Time per Distributor</p>
                <p className="text-sm mt-1">Bar Chart: Lead Time Comparison</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border border-red-100 bg-white shadow-sm mb-6">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Tren Lead Time</CardTitle>
              <CardDescription>Perubahan lead time sepanjang waktu</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <div className="w-full lg:min-w-[800px] h-64 border border-dashed border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <LineChart size={48} className="mx-auto mb-2 text-orange-300" />
                <p>Grafik Tren Lead Time</p>
                <p className="text-sm mt-1">Line Chart: Lead Time Trends Over Time</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader className="pb-0">
          <CardTitle>Rincian Lead Time PO</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-10 bg-gray-200 rounded mb-4"></div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded mb-2"></div>
              ))}
            </div>
          ) : filteredLeadTimeDetails.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-300 rounded-lg bg-gray-50">
              <Search className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">Tidak Ada Data</h3>
              <p className="mt-1 text-sm text-gray-500">
                Tidak ada data lead time yang cocok dengan filter Anda.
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
                        onClick={() => handleSort('poNumber')}
                        className="font-semibold -ml-3"
                      >
                        No. PO
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'poNumber' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('distributorName')}
                        className="font-semibold -ml-3"
                      >
                        Distributor
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'distributorName' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('poDate')}
                        className="font-semibold -ml-3"
                      >
                        Tgl. PO
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'poDate' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('receiptDate')}
                        className="font-semibold -ml-3"
                      >
                        Tgl. Terima
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'receiptDate' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('totalLeadTime')}
                        className="font-semibold -ml-3"
                      >
                        Lead Time
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'totalLeadTime' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">Rincian (Hari)</TableHead>
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('status')}
                        className="font-semibold -ml-3"
                      >
                        Status
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'status' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeadTimeDetails.slice(0, 10).map((detail) => (
                    <TableRow key={detail.id} className={detail.isOutlier ? 'bg-red-50' : ''}>
                      <TableCell className="font-medium">
                        {detail.poNumber}
                        {detail.isOutlier && (
                          <div className="text-xs text-red-600 flex items-center mt-1">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Outlier
                          </div>
                        )}
                      </TableCell>
                      <TableCell>{detail.distributorName.length > 30 ? detail.distributorName.substring(0, 27) + '...' : detail.distributorName}</TableCell>
                      <TableCell className="text-center">{formatDate(detail.poDate)}</TableCell>
                      <TableCell className="text-center">{formatDate(detail.receiptDate)}</TableCell>
                      <TableCell className="text-center font-medium">
                        {detail.totalLeadTime} Hari
                      </TableCell>
                      <TableCell>
                        <div className="text-xs flex items-center justify-evenly">
                          <span className="text-blue-600">P: {detail.processingTime}</span>
                          <span className="text-green-600">S: {detail.shippingTime}</span>
                          <span className="text-orange-600">R: {detail.receivingTime}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={getStatusBadgeColor(detail.status)}>
                          {detail.status === 'ontime' ? 'Tepat Waktu' : 
                           detail.status === 'delayed' ? 'Terlambat' : 'Kritis'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredLeadTimeDetails.length > 10 && (
                <div className="px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
                  Menampilkan 10 dari {filteredLeadTimeDetails.length} data
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LeadTimeAnalysis;
