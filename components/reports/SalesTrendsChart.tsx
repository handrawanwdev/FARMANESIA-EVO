import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { generateDailySalesData } from '@/utils/salesMockData';

interface SalesTrendsChartProps {
  dateRange: string;
}

const SalesTrendsChart: React.FC<SalesTrendsChartProps> = ({ dateRange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [salesData, setSalesData] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'value' | 'units' | 'profit'>('value');
  
  useEffect(() => {
    setIsLoading(true);
    
    // Convert dateRange to days
    let days = 30;
    switch(dateRange) {
      case '7d':
        days = 7;
        break;
      case '30d':
        days = 30;
        break;
      case '90d':
        days = 90;
        break;
      case '1y':
        days = 365;
        break;
    }
    
    // Generate mock data
    setTimeout(() => {
      const data = generateDailySalesData(days);
      setSalesData(data);
      setIsLoading(false);
    }, 800);
  }, [dateRange]);
  
  if (isLoading) {
    return (
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader>
          <CardTitle>Analisis Tren Penjualan</CardTitle>
          <CardDescription>Memuat data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full flex items-center justify-center">
            <div className="animate-pulse flex flex-col items-center">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2.5"></div>
              <div className="h-64 bg-gray-200 rounded w-full"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Calculate summary data
  const totalSales = salesData.reduce((sum, day) => sum + day.totalSales, 0);
  
  // Get first and last date for comparison
  const firstDate = salesData[0];
  const lastDate = salesData[salesData.length - 1];
  
  // Calculate trend (simple first vs last day comparison)
  const salesDiff = ((lastDate.totalSales - firstDate.totalSales) / firstDate.totalSales) * 100;
  const trend = salesDiff >= 0 ? 'up' : 'down';
  
  // Get recent data for chart (last 30 days or all if less)
  const chartData = salesData.slice(-Math.min(30, salesData.length));
  
  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };
  
  return (
    <Card className="border border-red-100 bg-white shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Analisis Tren Penjualan</CardTitle>
          <CardDescription>Tren penjualan dalam {dateRange === '7d' ? '7 hari' : dateRange === '30d' ? '30 hari' : dateRange === '90d' ? '90 hari' : '1 tahun'} terakhir</CardDescription>
        </div>
        <Select value={viewMode} onValueChange={(value: 'value' | 'units' | 'profit') => setViewMode(value)}>
          <SelectTrigger className="w-40 border-red-200 focus:ring-red-400">
            <SelectValue placeholder="Nilai Penjualan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="value">Nilai Penjualan</SelectItem>
            <SelectItem value="units">Unit Terjual</SelectItem>
            <SelectItem value="profit">Profit</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-gray-500">Total Penjualan</div>
            <div className="mt-1 flex items-baseline">
              <div className="text-2xl font-semibold">
                {formatCurrency(totalSales)}
              </div>
              <div className={`ml-2 text-xs font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {trend === 'up' ? <TrendingUp className="inline h-3 w-3 mr-1" /> : <TrendingDown className="inline h-3 w-3 mr-1" />}
                {Math.abs(salesDiff).toFixed(1)}%
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-gray-500">Total Unit</div>
            <div className="mt-1 flex items-baseline">
              <div className="text-2xl font-semibold">
                {salesData.reduce((sum, day) => sum + day.totalUnits, 0).toLocaleString()}
              </div>
              <div className={`ml-2 text-xs font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {trend === 'up' ? <TrendingUp className="inline h-3 w-3 mr-1" /> : <TrendingDown className="inline h-3 w-3 mr-1" />}
                {Math.abs(salesDiff).toFixed(1)}%
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-gray-500">Total Profit</div>
            <div className="mt-1 flex items-baseline">
              <div className="text-2xl font-semibold">
                {formatCurrency(salesData.reduce((sum, day) => sum + day.totalProfit, 0))}
              </div>
              <div className={`ml-2 text-xs font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {trend === 'up' ? <TrendingUp className="inline h-3 w-3 mr-1" /> : <TrendingDown className="inline h-3 w-3 mr-1" />}
                {Math.abs(salesDiff).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
        
        {/* Chart visualization placeholder - in real implementation, use a chart library */}
        <div className="border border-gray-200 rounded-lg p-4 h-80 overflow-hidden">
          <div className="flex justify-between items-end h-full relative">
            {chartData.map((day, index) => {
              // Determine which value to display based on viewMode
              let value = day.totalSales;
              if (viewMode === 'units') value = day.totalUnits * 10000; // Scale for visualization
              if (viewMode === 'profit') value = day.totalProfit;
              
              // Scale to chart height (simplified)
              const maxValue = Math.max(...chartData.map(d => 
                viewMode === 'units' ? d.totalUnits * 10000 : 
                viewMode === 'profit' ? d.totalProfit : 
                d.totalSales
              ));
              const height = (value / maxValue) * 100;
              
              // Weekend vs weekday color
              const isWeekend = day.dayOfWeek === 0 || day.dayOfWeek === 6;
              
              return (
                <div key={day.date} className="flex flex-col items-center" style={{ width: `${100 / chartData.length}%` }}>
                  <div 
                    className={`w-full rounded-t-sm ${isWeekend ? 'bg-gray-300' : 'bg-gradient-to-b from-red-400 to-orange-500'}`} 
                    style={{ height: `${Math.max(5, height)}%` }}
                  ></div>
                  {index % Math.ceil(chartData.length / 10) === 0 && (
                    <div className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-top-left absolute" style={{ bottom: '-25px' }}>
                      {day.date.split('-')[2]}/{day.date.split('-')[1]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="flex justify-between mt-4 text-sm text-gray-500">
          <div>* Data penjualan sesuai periode yang dipilih</div>
          <div>Hover pada grafik untuk melihat detail</div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SalesTrendsChart;
