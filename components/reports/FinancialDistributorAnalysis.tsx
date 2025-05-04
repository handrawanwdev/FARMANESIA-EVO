import React, { useState, useEffect } from 'react';
import { 
  ArrowDownUp,
  Search,
  DollarSign,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Percent,
  Clock,
  BarChart3,
  Download,
  Filter,
  Wallet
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

// Financial distributor data types
interface DistributorFinancial {
  id: string;
  name: string;
  averageMargin: number;
  marginTrend: 'up' | 'down' | 'stable';
  marginTrendValue: number;
  paymentTerm: number; // in days
  paymentCompliance: number; // percentage
  discountPrograms: {
    name: string;
    discountPercentage: number;
    effectiveness: number; // 0-100 score
    active: boolean;
  }[];
  additionalCosts: {
    shipping: number;
    tax: number;
    handling: number;
    other: number;
  };
  totalPurchaseValue: number;
  totalOrders: number;
  avgOrderValue: number;
  profitContribution: number;
  profitMargin: number;
  costSavings: number;
  paymentHistory: {
    onTime: number;
    late1to7: number;
    late8to14: number;
    late15Plus: number;
  };
}

interface FinancialDistributorAnalysisProps {
  dateRange: string;
}

const FinancialDistributorAnalysis: React.FC<FinancialDistributorAnalysisProps> = ({ dateRange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [financialData, setFinancialData] = useState<DistributorFinancial[]>([]);
  const [marginFilter, setMarginFilter] = useState('all');
  const [sortField, setSortField] = useState('averageMargin');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  // Filter financial data based on search and filters
  const filteredFinancialData = financialData
    .filter(data => {
      const matchesSearch = data.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesMargin = marginFilter === 'all' || 
                         (marginFilter === 'high' && data.averageMargin >= 30) ||
                         (marginFilter === 'medium' && data.averageMargin >= 20 && data.averageMargin < 30) ||
                         (marginFilter === 'low' && data.averageMargin < 20);
      
      return matchesSearch && matchesMargin;
    })
    .sort((a, b) => {
      const fieldA = a[sortField as keyof DistributorFinancial];
      const fieldB = b[sortField as keyof DistributorFinancial];
      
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
      // Sample distributor data
      const distributorNames = [
        { id: 'DST001', name: 'PT Kimia Farma Trading & Distribution' },
        { id: 'DST002', name: 'PT Bina San Prima' },
        { id: 'DST003', name: 'PT Anugrah Pharmindo Lestari' },
        { id: 'DST004', name: 'PT Enseval Putera Megatrading' },
        { id: 'DST005', name: 'PT Parit Padang Global' },
        { id: 'DST006', name: 'PT Mensa Binasukses' },
        { id: 'DST007', name: 'PT Tempo Scan Pacific' }
      ];
      
      // Generate financial data for each distributor
      const generatedData: DistributorFinancial[] = distributorNames.map(distributor => {
        // Generate consistent but varied data based on distributor id
        const idNum = parseInt(distributor.id.substring(3));
        const baseMargin = 15 + (idNum % 4) * 5 + Math.random() * 10;
        const baseTerm = 30 + (idNum % 3) * 15;
        const totalOrders = 50 + Math.floor(Math.random() * 100);
        const avgOrderValue = 12000000 + (idNum * 1000000) + Math.random() * 5000000;
        const totalValue = totalOrders * avgOrderValue;
        
        // Generate discount programs
        const discountCount = 1 + Math.floor(Math.random() * 3);
        const discountPrograms = [];
        
        const discountTypes = [
          'Diskon Volume', 'Program Bundling', 'Promo Akhir Bulan', 
          'Diskon Pembayaran Cepat', 'Program Loyalitas', 'Promo Seasonal'
        ];
        
        for (let i = 0; i < discountCount; i++) {
          discountPrograms.push({
            name: discountTypes[Math.floor(Math.random() * discountTypes.length)],
            discountPercentage: 3 + Math.floor(Math.random() * 10),
            effectiveness: 60 + Math.floor(Math.random() * 35),
            active: Math.random() > 0.2
          });
        }
        
        // Generate margin trend
        const marginTrendValue = Math.random() * 10 - 4; // Between -4 and 6
        let marginTrend: 'up' | 'down' | 'stable';
        if (marginTrendValue > 1) marginTrend = 'up';
        else if (marginTrendValue < -1) marginTrend = 'down';
        else marginTrend = 'stable';
        
        // Cost structure
        const shipping = 0.5 + Math.random() * 1.5; // As percentage
        const tax = 10 + (Math.random() > 0.7 ? 1 : 0); // VAT - 10% or 11%
        const handling = Math.random() * 0.6; // As percentage
        const other = Math.random() * 0.8; // As percentage
        
        // Payment history
        const complianceRate = 70 + Math.random() * 25;
        const onTimePercentage = complianceRate;
        const lateRemainder = 100 - onTimePercentage;
        
        return {
          id: distributor.id,
          name: distributor.name,
          averageMargin: parseFloat(baseMargin.toFixed(1)),
          marginTrend,
          marginTrendValue: parseFloat(Math.abs(marginTrendValue).toFixed(1)),
          paymentTerm: baseTerm,
          paymentCompliance: parseFloat(complianceRate.toFixed(1)),
          discountPrograms,
          additionalCosts: {
            shipping: parseFloat(shipping.toFixed(2)),
            tax: parseFloat(tax.toFixed(1)),
            handling: parseFloat(handling.toFixed(2)),
            other: parseFloat(other.toFixed(2))
          },
          totalPurchaseValue: totalValue,
          totalOrders,
          avgOrderValue,
          profitContribution: parseFloat(((baseMargin / 100) * totalValue).toFixed(0)),
          profitMargin: baseMargin,
          costSavings: parseFloat((totalValue * (Math.random() * 0.05 + 0.01)).toFixed(0)),
          paymentHistory: {
            onTime: parseFloat(onTimePercentage.toFixed(1)),
            late1to7: parseFloat((lateRemainder * 0.6).toFixed(1)),
            late8to14: parseFloat((lateRemainder * 0.3).toFixed(1)),
            late15Plus: parseFloat((lateRemainder * 0.1).toFixed(1))
          }
        };
      });
      
      setFinancialData(generatedData);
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

  // Format percentage
  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Get trend badge
  const getTrendBadge = (trend: 'up' | 'down' | 'stable', value: number, inverted: boolean = false) => {
    let badgeClass = '';
    let Icon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : null;
    
    // For margin, up is good (green), down is bad (red)
    // If inverted (like for costs), down is good (green), up is bad (red)
    if (trend === 'up') {
      badgeClass = inverted ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800';
    } else if (trend === 'down') {
      badgeClass = inverted ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
    } else {
      badgeClass = 'bg-gray-100 text-gray-800';
    }
    
    return (
      <Badge variant="outline" className={badgeClass}>
        {Icon && <Icon className="mr-1 h-3 w-3" />}
        {value}%
      </Badge>
    );
  };

  return (
    <div className="p-4">
      <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center md:space-y-0 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Analisis Keuangan Distributor</h2>
          <p className="text-gray-600">Profitabilitas, syarat pembayaran, dan struktur biaya</p>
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
          
          <Select value={marginFilter} onValueChange={setMarginFilter}>
            <SelectTrigger className="w-full md:w-40 border-red-200 focus:ring-red-400">
              <SelectValue placeholder="Filter Margin" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Margin</SelectItem>
              <SelectItem value="high">Margin Tinggi ({'>'}30%)</SelectItem>
              <SelectItem value="medium">Margin Sedang (20-30%)</SelectItem>
              <SelectItem value="low">Margin Rendah ({'<'}20%)</SelectItem>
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
                <h4 className="text-sm font-medium text-gray-500">Margin Rata-rata</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    formatPercentage(
                      financialData.reduce((sum, d) => sum + d.averageMargin, 0) / financialData.length
                    )
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    financialData.length > 0
                      ? `vs periode sebelumnya: ${financialData.reduce((sum, d) => {
                          if (d.marginTrend === 'up') return sum + d.marginTrendValue;
                          if (d.marginTrend === 'down') return sum - d.marginTrendValue;
                          return sum;
                        }, 0).toFixed(1)}%`
                      : 'Tidak ada data'
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-green-100">
                <div className="text-green-500 h-8 w-8 flex items-center justify-center">
                  <Percent size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Kepatuhan Pembayaran</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    formatPercentage(
                      financialData.reduce((sum, d) => sum + d.paymentCompliance, 0) / financialData.length
                    )
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Target: > 95%`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100">
                <div className="text-blue-500 h-8 w-8 flex items-center justify-center">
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
                <h4 className="text-sm font-medium text-gray-500">Total Kontribusi Profit</h4>
                <p className="text-2xl font-bold mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-7 w-16 inline-block rounded"></span>
                  ) : (
                    formatCurrency(
                      financialData.reduce((sum, d) => sum + d.profitContribution, 0)
                    )
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {isLoading ? (
                    <span className="animate-pulse bg-gray-200 h-4 w-24 inline-block rounded"></span>
                  ) : (
                    `Dari ${financialData.reduce((sum, d) => sum + d.totalOrders, 0)} pesanan`
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100">
                <div className="text-orange-500 h-8 w-8 flex items-center justify-center">
                  <DollarSign size={24} />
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
              <CardTitle>Perbandingan Margin antar Distributor</CardTitle>
              <CardDescription>Profitabilitas dan kontribusi profit per distributor</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <div className="w-full lg:min-w-[800px] h-64 border border-dashed border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BarChart3 size={48} className="mx-auto mb-2 text-red-300" />
                <p>Grafik Perbandingan Margin Distributor</p>
                <p className="text-sm mt-1">Bar Chart: Margin & Profit Contribution</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader className="pb-0">
          <CardTitle>Detail Keuangan Distributor</CardTitle>
          <CardDescription>Analisis performa keuangan dan syarat pembayaran</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-10 bg-gray-200 rounded mb-4"></div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded mb-2"></div>
              ))}
            </div>
          ) : filteredFinancialData.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-300 rounded-lg bg-gray-50">
              <Search className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">Tidak Ada Data</h3>
              <p className="mt-1 text-sm text-gray-500">
                Tidak ada data keuangan distributor yang cocok dengan filter Anda.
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
                        Distributor
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'name' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('averageMargin')}
                        className="font-semibold -ml-3"
                      >
                        Margin
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'averageMargin' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('paymentTerm')}
                        className="font-semibold -ml-3"
                      >
                        Syarat Pembayaran
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'paymentTerm' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('paymentCompliance')}
                        className="font-semibold -ml-3"
                      >
                        Kepatuhan
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'paymentCompliance' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">
                      Program Diskon
                    </TableHead>
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('profitContribution')}
                        className="font-semibold -ml-3"
                      >
                        Kontribusi Profit
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'profitContribution' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">
                      Biaya Tambahan
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFinancialData.map((distributor) => (
                    <TableRow key={distributor.id}>
                      <TableCell className="font-medium">
                        <div>{distributor.name}</div>
                        <div className="text-xs text-gray-500 mt-1">{distributor.totalOrders} pesanan | {formatCurrency(distributor.avgOrderValue)} rata-rata</div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="font-medium">{formatPercentage(distributor.averageMargin)}</div>
                        <div className="mt-1">
                          {getTrendBadge(distributor.marginTrend, distributor.marginTrendValue)}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="font-medium">NET {distributor.paymentTerm}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {distributor.paymentTerm <= 30 ? 'Standar' : distributor.paymentTerm <= 45 ? 'Diperpanjang' : 'Istimewa'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-center">
                          <div className="font-medium">{formatPercentage(distributor.paymentCompliance)}</div>
                          <Progress 
                            className="h-2 w-full mt-1" 
                            value={distributor.paymentCompliance} 
                            indicatorClassName={
                              distributor.paymentCompliance >= 90 ? 'bg-green-500' :
                              distributor.paymentCompliance >= 80 ? 'bg-yellow-500' : 'bg-red-500'
                            }
                          />
                          <div className="text-xs text-gray-500 mt-1 grid grid-cols-3 w-full text-center gap-x-1">
                            <span className="text-green-600">{distributor.paymentHistory.onTime}%</span>
                            <span className="text-yellow-600">{distributor.paymentHistory.late1to7 + distributor.paymentHistory.late8to14}%</span>
                            <span className="text-red-600">{distributor.paymentHistory.late15Plus}%</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {distributor.discountPrograms.length > 0 ? (
                            distributor.discountPrograms.map((program, idx) => (
                              <div key={idx} className="flex justify-between items-center text-xs">
                                <span className={program.active ? 'text-blue-600' : 'text-gray-500'}>
                                  {program.name}
                                </span>
                                <span className="font-medium">{program.discountPercentage}%</span>
                              </div>
                            ))
                          ) : (
                            <div className="text-xs text-gray-500 text-center">Tidak ada program diskon aktif</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="font-medium">{formatCurrency(distributor.profitContribution)}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {formatPercentage(
                            (distributor.profitContribution / 
                             filteredFinancialData.reduce((sum, d) => sum + d.profitContribution, 0)) * 100
                          )} dari total
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span>Pengiriman:</span>
                            <span>{distributor.additionalCosts.shipping}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Pajak:</span>
                            <span>{distributor.additionalCosts.tax}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Penanganan:</span>
                            <span>{distributor.additionalCosts.handling}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Lainnya:</span>
                            <span>{distributor.additionalCosts.other}%</span>
                          </div>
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
    </div>
  );
};

export default FinancialDistributorAnalysis;
