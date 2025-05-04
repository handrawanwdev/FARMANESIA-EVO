import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingBag, 
  Users, 
  Package, 
  AlertTriangle, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight 
} from 'lucide-react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SummaryCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: 'up' | 'down' | 'neutral';
  trendValue: string;
  bgClass: string;
  iconColorClass: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  icon,
  trend,
  trendValue,
  bgClass,
  iconColorClass,
}) => {
  return (
    <Card className="border border-red-100 bg-white">
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <h3 className="text-2xl font-bold mt-1">{value}</h3>
            <div className="flex items-center mt-2">
              {trend === 'up' ? (
                <div className="flex items-center text-green-500 text-sm font-medium">
                  <ArrowUpRight size={16} className="mr-1" />
                  {trendValue}
                </div>
              ) : trend === 'down' ? (
                <div className="flex items-center text-red-500 text-sm font-medium">
                  <ArrowDownRight size={16} className="mr-1" />
                  {trendValue}
                </div>
              ) : (
                <div className="flex items-center text-gray-500 text-sm font-medium">
                  {trendValue}
                </div>
              )}
              <span className="text-gray-500 text-xs ml-1">vs periode sebelumnya</span>
            </div>
          </div>
          <div className={`p-2 rounded-lg ${bgClass}`}>
            <div className={`${iconColorClass} h-8 w-8 flex items-center justify-center`}>
              {icon}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface DashboardSummaryProps {
  dateRange: string;
}

const DashboardSummary: React.FC<DashboardSummaryProps> = ({ dateRange }) => {
  const [branch, setBranch] = useState<string>("all");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [summaryData, setSummaryData] = useState({
    revenue: { value: "Rp 4.587.450.000", trend: "up", trendValue: "8.5%" },
    orders: { value: "12,845", trend: "up", trendValue: "12.3%" },
    customers: { value: "4,325", trend: "down", trendValue: "2.7%" },
    products: { value: "6,254", trend: "neutral", trendValue: "0%" },
    outOfStock: { value: "24", trend: "up", trendValue: "8.2%" },
    avgOrderValue: { value: "Rp 358,250", trend: "up", trendValue: "4.1%" },
  });

  useEffect(() => {
    // Simulating API call with different data based on date range
    setIsLoading(true);
    
    setTimeout(() => {
      // In a real implementation, this would be an API call to get data
      // for the specific date range
      if (dateRange === '7d') {
        setSummaryData({
          revenue: { value: "Rp 872.650.000", trend: "up", trendValue: "12.5%" },
          orders: { value: "2,435", trend: "up", trendValue: "15.3%" },
          customers: { value: "1,128", trend: "up", trendValue: "5.7%" },
          products: { value: "5,987", trend: "neutral", trendValue: "0%" },
          outOfStock: { value: "17", trend: "down", trendValue: "3.2%" },
          avgOrderValue: { value: "Rp 358,380", trend: "up", trendValue: "2.1%" },
        });
      } else if (dateRange === '30d') {
        setSummaryData({
          revenue: { value: "Rp 4.587.450.000", trend: "up", trendValue: "8.5%" },
          orders: { value: "12,845", trend: "up", trendValue: "12.3%" },
          customers: { value: "4,325", trend: "down", trendValue: "2.7%" },
          products: { value: "6,254", trend: "neutral", trendValue: "0%" },
          outOfStock: { value: "24", trend: "up", trendValue: "8.2%" },
          avgOrderValue: { value: "Rp 358,250", trend: "up", trendValue: "4.1%" },
        });
      } else if (dateRange === '90d') {
        setSummaryData({
          revenue: { value: "Rp 13.750.850.000", trend: "up", trendValue: "5.2%" },
          orders: { value: "38,429", trend: "up", trendValue: "8.3%" },
          customers: { value: "8,756", trend: "up", trendValue: "1.7%" },
          products: { value: "6,254", trend: "down", trendValue: "1.2%" },
          outOfStock: { value: "35", trend: "up", trendValue: "12.2%" },
          avgOrderValue: { value: "Rp 357,830", trend: "up", trendValue: "3.1%" },
        });
      } else if (dateRange === '1y') {
        setSummaryData({
          revenue: { value: "Rp 52.976.350.000", trend: "up", trendValue: "22.5%" },
          orders: { value: "142,587", trend: "up", trendValue: "18.3%" },
          customers: { value: "15,238", trend: "up", trendValue: "15.7%" },
          products: { value: "6,254", trend: "up", trendValue: "8.2%" },
          outOfStock: { value: "58", trend: "down", trendValue: "5.2%" },
          avgOrderValue: { value: "Rp 371,540", trend: "up", trendValue: "7.1%" },
        });
      }
      
      setIsLoading(false);
    }, 800);
  }, [dateRange]);

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Ringkasan Bisnis</h2>
        
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">Cabang:</span>
          <Select
            value={branch}
            onValueChange={setBranch}
          >
            <SelectTrigger className="w-[180px] border-red-200 focus:ring-red-400">
              <SelectValue placeholder="Semua Cabang" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Cabang</SelectItem>
              <SelectItem value="jakarta">Jakarta</SelectItem>
              <SelectItem value="bandung">Bandung</SelectItem>
              <SelectItem value="surabaya">Surabaya</SelectItem>
              <SelectItem value="medan">Medan</SelectItem>
              <SelectItem value="makassar">Makassar</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="border border-red-100 bg-white">
              <CardContent className="p-6">
                <div className="animate-pulse flex justify-between items-start">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-8 bg-gray-300 rounded w-2/3 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  </div>
                  <div className="h-12 w-12 bg-gray-200 rounded-lg"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <SummaryCard
            title="Total Pendapatan"
            value={summaryData.revenue.value}
            icon={<DollarSign size={24} />}
            trend={summaryData.revenue.trend as 'up' | 'down' | 'neutral'}
            trendValue={summaryData.revenue.trendValue}
            bgClass="bg-gradient-to-br from-red-50 to-red-100"
            iconColorClass="text-red-500"
          />
          
          <SummaryCard
            title="Total Pesanan"
            value={summaryData.orders.value}
            icon={<ShoppingBag size={24} />}
            trend={summaryData.orders.trend as 'up' | 'down' | 'neutral'}
            trendValue={summaryData.orders.trendValue}
            bgClass="bg-gradient-to-br from-orange-50 to-orange-100"
            iconColorClass="text-orange-500"
          />
          
          <SummaryCard
            title="Total Pelanggan"
            value={summaryData.customers.value}
            icon={<Users size={24} />}
            trend={summaryData.customers.trend as 'up' | 'down' | 'neutral'}
            trendValue={summaryData.customers.trendValue}
            bgClass="bg-gradient-to-br from-blue-50 to-blue-100"
            iconColorClass="text-blue-500"
          />
          
          <SummaryCard
            title="Total Produk"
            value={summaryData.products.value}
            icon={<Package size={24} />}
            trend={summaryData.products.trend as 'up' | 'down' | 'neutral'}
            trendValue={summaryData.products.trendValue}
            bgClass="bg-gradient-to-br from-green-50 to-green-100"
            iconColorClass="text-green-500"
          />
          
          <SummaryCard
            title="Stok Habis"
            value={summaryData.outOfStock.value}
            icon={<AlertTriangle size={24} />}
            trend={summaryData.outOfStock.trend as 'up' | 'down' | 'neutral'}
            trendValue={summaryData.outOfStock.trendValue}
            bgClass="bg-gradient-to-br from-yellow-50 to-yellow-100"
            iconColorClass="text-yellow-500"
          />
          
          <SummaryCard
            title="Rata-rata Pesanan"
            value={summaryData.avgOrderValue.value}
            icon={<Clock size={24} />}
            trend={summaryData.avgOrderValue.trend as 'up' | 'down' | 'neutral'}
            trendValue={summaryData.avgOrderValue.trendValue}
            bgClass="bg-gradient-to-br from-purple-50 to-purple-100"
            iconColorClass="text-purple-500"
          />
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border border-red-100 bg-white">
          <CardHeader>
            <CardTitle>Performa Penjualan Mingguan</CardTitle>
            <CardDescription>Jumlah transaksi dan pendapatan per hari</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 flex items-center justify-center border border-dashed border-gray-300 rounded-lg bg-gray-50">
              <div className="text-center text-gray-500">
                <TrendingUp size={48} className="mx-auto mb-2 text-red-300" />
                <p>Grafik Penjualan Mingguan</p>
                <p className="text-sm mt-1">Area Chart: Revenue and Orders - 7 day period</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white">
          <CardHeader>
            <CardTitle>Top Performing Products</CardTitle>
            <CardDescription>Produk dengan penjualan tertinggi</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 flex items-center justify-center border border-dashed border-gray-300 rounded-lg bg-gray-50">
              <div className="text-center text-gray-500">
                <Package size={48} className="mx-auto mb-2 text-orange-300" />
                <p>Grafik Produk Terlaris</p>
                <p className="text-sm mt-1">Bar Chart: Top 5 Products by Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardSummary;
