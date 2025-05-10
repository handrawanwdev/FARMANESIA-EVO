import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FaInfoCircle } from 'react-icons/fa';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Legend, CartesianGrid
} from 'recharts';

interface PatientDistributionChartProps {
  data?: {
    gender?: { label: string; value: number }[];
    age?: { label: string; value: number }[];
    insurance?: { label: string; value: number }[];
  };
  loading?: boolean;
  className?: string;
}

const PatientDistributionChart: React.FC<PatientDistributionChartProps> = ({
  data,
  loading = false,
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState('gender');
  
  // Format data untuk gender distribution (Pie Chart)
  const getGenderData = () => {
    if (data?.gender && data.gender.length > 0) {
      return data.gender;
    }
    
    return [
      { label: 'Pria', value: 58 },
      { label: 'Wanita', value: 42 }
    ];
  };
  
  // Format data untuk age distribution (Bar Chart)
  const getAgeData = () => {
    if (data?.age && data.age.length > 0) {
      return data.age;
    }
    
    return [
      { label: '0-10', value: 12 },
      { label: '11-20', value: 18 },
      { label: '21-30', value: 29 },
      { label: '31-40', value: 22 },
      { label: '41-50', value: 15 },
      { label: '51-60', value: 8 },
      { label: '60+', value: 6 }
    ];
  };
  
  // Format data untuk insurance distribution (Pie Chart)
  const getInsuranceData = () => {
    if (data?.insurance && data.insurance.length > 0) {
      return data.insurance;
    }
    
    return [
      { label: 'BPJS', value: 45 },
      { label: 'Asuransi', value: 30 },
      { label: 'Umum', value: 25 }
    ];
  };
  
  // Data yang digunakan dalam chart
  const genderData = getGenderData();
  const ageData = getAgeData();
  const insuranceData = getInsuranceData();
  
  // Warna untuk masing-masing chart
  const COLORS_GENDER = ['#ef4444', '#3b82f6'];
  const COLORS_AGE = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#3b82f6'];
  const COLORS_INSURANCE = ['#ef4444', '#f97316', '#3b82f6'];
  
  // Custom tooltip untuk charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-3 bg-white shadow-md rounded-md border border-gray-100">
          <p className="text-sm font-medium mb-1">{payload[0].name}</p>
          <div className="flex items-center text-xs">
            <div 
              className="w-3 h-3 rounded-full mr-2" 
              style={{ backgroundColor: payload[0].color }}
            ></div>
            <span>{payload[0].value} pasien ({payload[0].payload.percentage}%)</span>
          </div>
        </div>
      );
    }
    return null;
  };
  
  // Custom label untuk Pie Chart
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, value }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    
    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };
  
  // Proses data sebelum rendering
  const processedGenderData = genderData.map(item => ({
    ...item,
    percentage: ((item.value / genderData.reduce((acc, curr) => acc + curr.value, 0)) * 100).toFixed(0)
  }));
  
  const processedInsuranceData = insuranceData.map(item => ({
    ...item,
    percentage: ((item.value / insuranceData.reduce((acc, curr) => acc + curr.value, 0)) * 100).toFixed(0)
  }));
  
  // Proses data untuk chart batang usia
  const processedAgeData = ageData.map(item => ({
    ...item,
    percentage: ((item.value / ageData.reduce((acc, curr) => acc + curr.value, 0)) * 100).toFixed(0)
  }));

  return (
    <Card className={`border-red-100 bg-white shadow-sm overflow-hidden ${className}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold text-gray-800">
          Distribusi Pasien
        </CardTitle>
        <CardDescription className="text-gray-500">
          Demografi pasien berdasarkan kategori
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {loading ? (
          <div className="h-72 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="flex flex-col items-center space-y-2">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
              <p className="text-sm text-gray-400">Memuat data...</p>
            </div>
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="bg-white border border-red-100 p-1 rounded-lg mb-6 w-full grid grid-cols-3">
              <TabsTrigger 
                value="gender" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Gender
              </TabsTrigger>
              <TabsTrigger 
                value="age" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Usia
              </TabsTrigger>
              <TabsTrigger 
                value="insurance" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Asuransi
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="gender" className="h-72 mt-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={processedGenderData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    outerRadius={90}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="label"
                  >
                    {processedGenderData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS_GENDER[index % COLORS_GENDER.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    formatter={(value, entry, index) => (
                      <span className="text-sm">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </TabsContent>
            
            <TabsContent value="age" className="h-72 mt-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={processedAgeData}
                  margin={{ top: 5, right: 5, left: 5, bottom: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis 
                    dataKey="label" 
                    axisLine={false} 
                    tickLine={false}
                    style={{ fontSize: '12px' }}
                    padding={{ left: 10, right: 10 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    style={{ fontSize: '12px' }} 
                  />
                  <Tooltip 
                    formatter={(value, name, props) => [`${value} pasien (${props.payload.percentage}%)`, 'Jumlah']}
                    labelFormatter={(label) => `Kelompok Usia: ${label}`}
                    contentStyle={{ backgroundColor: 'white', borderRadius: '6px', border: '1px solid #f1f1f1', fontSize: '12px' }}
                  />
                  <Bar dataKey="value" fill="#ef4444" radius={[4, 4, 0, 0]}>
                    {processedAgeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS_AGE[index % COLORS_AGE.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </TabsContent>
            
            <TabsContent value="insurance" className="h-72 mt-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={processedInsuranceData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    outerRadius={90}
                    innerRadius={40}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="label"
                  >
                    {processedInsuranceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS_INSURANCE[index % COLORS_INSURANCE.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    formatter={(value, entry, index) => (
                      <span className="text-sm">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
};

export default PatientDistributionChart;
