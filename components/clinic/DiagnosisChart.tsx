import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FaInfoCircle } from 'react-icons/fa';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, LabelList
} from 'recharts';

interface DiagnosisChartProps {
  data?: {
    diagnosis: string[];
    counts: number[];
  };
  loading?: boolean;
  className?: string;
}

const DiagnosisChart: React.FC<DiagnosisChartProps> = ({
  data,
  loading = false,
  className = ''
}) => {
  // Format data untuk Recharts
  const transformData = () => {
    if (!data || !data.diagnosis || !data.counts) return getDefaultData();
    
    return data.diagnosis.map((diagnosis, index) => ({
      name: diagnosis,
      value: data.counts[index]
    }));
  };
  
  // Default data jika tidak ada data yang diberikan
  const getDefaultData = () => {
    return [
      { name: 'ISPA', value: 64 },
      { name: 'Hipertensi', value: 52 },
      { name: 'Diabetes', value: 43 },
      { name: 'Gastritis', value: 38 },
      { name: 'Dermatitis', value: 31 },
      { name: 'Typhoid', value: 28 },
      { name: 'Influenza', value: 25 },
      { name: 'Asma', value: 19 }
    ];
  };
  
  const chartData = transformData().sort((a, b) => b.value - a.value);
  
  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-3 bg-white shadow-md rounded-md border border-gray-100">
          <p className="text-sm font-medium mb-1">{payload[0].payload.name}</p>
          <div className="flex items-center text-xs">
            <div className="w-3 h-3 rounded-full mr-2 bg-gradient-to-r from-red-600 to-orange-500"></div>
            <span>{payload[0].value} pasien</span>
          </div>
        </div>
      );
    }
    return null;
  };

  // Colors for bars
  const getBarColor = (index: number) => {
    const opacity = 1 - (index * 0.1);
    return `rgba(239, 68, 68, ${opacity > 0.4 ? opacity : 0.4})`;
  };

  return (
    <Card className={`border-red-100 bg-white shadow-sm overflow-hidden ${className}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold text-gray-800">
          Diagnosa Terbanyak
        </CardTitle>
        <CardDescription className="text-gray-500">
          Diagnosa yang paling banyak ditemukan dalam periode ini
        </CardDescription>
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
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis 
                  type="number" 
                  axisLine={false} 
                  tickLine={false}
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false}
                  style={{ fontSize: '12px' }}
                  tick={{ fill: '#374151' }}
                  width={100}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="value" 
                  radius={[0, 4, 4, 0]}
                  barSize={24}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getBarColor(index)} />
                  ))}
                  <LabelList 
                    dataKey="value" 
                    position="right" 
                    style={{ 
                      fill: '#6B7280', 
                      fontSize: '12px',
                      fontWeight: 'bold' 
                    }}
                    formatter={(value: number) => `${value} pasien`}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DiagnosisChart;
