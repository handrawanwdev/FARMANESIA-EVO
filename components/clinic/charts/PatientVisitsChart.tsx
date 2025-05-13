import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FaDownload, FaInfoCircle } from 'react-icons/fa';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

interface PatientVisitsChartProps {
  data?: {
    series: number[][];
    categories: string[];
  };
  loading?: boolean;
  className?: string;
}

const PatientVisitsChart: React.FC<PatientVisitsChartProps> = ({ 
  data, 
  loading = false,
  className = ''
}) => {
  // Persiapkan data untuk chart Recharts
  const transformData = () => {
    if (!data) return getDefaultData();
    
    const { series, categories } = data;
    
    // Format data untuk Recharts
    return categories.map((month, index) => {
      return {
        name: month,
        'Poli Umum': series[0]?.[index] || 0,
        'Poli Gigi': series[1]?.[index] || 0,
        'Poli Spesialis': series[2]?.[index] || 0
      };
    });
  };
  
  // Default data jika tidak ada data yang diberikan
  const getDefaultData = () => {
    const defaultCategories = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
    const defaultSeries = [
      [30, 42, 25, 38, 56, 48, 52, 47, 63, 56, 45, 57], // Poli Umum
      [24, 31, 19, 23, 33, 35, 30, 39, 28, 26, 32, 31], // Poli Gigi
      [15, 22, 17, 28, 23, 29, 24, 19, 22, 25, 35, 32]  // Poli Spesialis
    ];
    
    return defaultCategories.map((month, index) => {
      return {
        name: month,
        'Poli Umum': defaultSeries[0][index],
        'Poli Gigi': defaultSeries[1][index],
        'Poli Spesialis': defaultSeries[2][index]
      };
    });
  };
  
  const chartData = transformData();
  
  // Format tooltip
  const formatTooltip = (value: number) => `${value} pasien`;
  
  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-3 bg-white shadow-md rounded-md border border-gray-100">
          <p className="text-sm font-medium mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={`tooltip-${index}`} className="flex items-center text-xs mb-1">
              <div 
                className="w-3 h-3 rounded-full mr-2" 
                style={{ backgroundColor: entry.color }}
              ></div>
              <span className="font-medium">{entry.name}:</span>
              <span className="ml-1">{entry.value} pasien</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className={`border-red-100 bg-white shadow-sm overflow-hidden ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-2 sm:space-y-0">
          <div>
            <CardTitle className="text-lg font-bold text-gray-800">
              Tren Kunjungan Pasien
            </CardTitle>
            <CardDescription className="text-gray-500">
              Jumlah kunjungan per bulan berdasarkan poliklinik
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" className="border-red-100 hover:bg-red-50 text-gray-600 gap-1">
            <FaDownload size={12} />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        {loading ? (
          <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="flex flex-col items-center space-y-2">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
              <p className="text-sm text-gray-400">Memuat data...</p>
            </div>
          </div>
        ) : (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="colorPoliUmum" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPoliGigi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPoliSpesialis" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f1f1" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false}
                  style={{
                    fontSize: '12px',
                    fontFamily: 'Inter, sans-serif',
                  }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false}
                  style={{
                    fontSize: '12px',
                    fontFamily: 'Inter, sans-serif',
                  }}
                  tickFormatter={(tick) => tick.toString()}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  verticalAlign="top" 
                  align="right"
                  wrapperStyle={{ fontSize: '13px', paddingBottom: '10px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="Poli Umum" 
                  stroke="#ef4444" 
                  fillOpacity={1}
                  fill="url(#colorPoliUmum)" 
                  strokeWidth={2}
                  activeDot={{ r: 6 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="Poli Gigi" 
                  stroke="#f97316" 
                  fillOpacity={1}
                  fill="url(#colorPoliGigi)" 
                  strokeWidth={2}
                  activeDot={{ r: 6 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="Poli Spesialis" 
                  stroke="#f59e0b" 
                  fillOpacity={1}
                  fill="url(#colorPoliSpesialis)" 
                  strokeWidth={2}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PatientVisitsChart;
