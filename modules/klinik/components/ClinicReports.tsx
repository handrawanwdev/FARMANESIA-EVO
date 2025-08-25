import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { FaDownload, FaPrint, FaChartLine, FaChartPie, FaCalendarAlt } from 'react-icons/fa';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, 
  Cell, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer 
} from 'recharts';

const ClinicReports: React.FC = () => {
  const [reportType, setReportType] = useState('patient');
  const [timeRange, setTimeRange] = useState('month');
  
  // Mock data for different charts
  const patientVisitsData = [
    { name: 'Minggu 1', value: 42 },
    { name: 'Minggu 2', value: 55 },
    { name: 'Minggu 3', value: 48 },
    { name: 'Minggu 4', value: 63 }
  ];

  const diagnosisData = [
    { name: 'Hipertensi', value: 25 },
    { name: 'ISPA', value: 18 },
    { name: 'Diabetes', value: 15 },
    { name: 'Diare', value: 12 },
    { name: 'Alergi', value: 8 },
    { name: 'Lainnya', value: 22 }
  ];

  const medicineUsageData = [
    { name: 'Paracetamol', value: 145 },
    { name: 'Amoxicillin', value: 87 },
    { name: 'Omeprazole', value: 63 },
    { name: 'Cetirizine', value: 52 },
    { name: 'Simvastatin', value: 45 }
  ];

  const revenueData = [
    { name: 'Minggu 1', konsultasi: 2500000, obat: 1800000, tindakan: 1200000 },
    { name: 'Minggu 2', konsultasi: 2800000, obat: 2100000, tindakan: 1500000 },
    { name: 'Minggu 3', konsultasi: 2600000, obat: 1950000, tindakan: 1350000 },
    { name: 'Minggu 4', konsultasi: 3100000, obat: 2300000, tindakan: 1650000 }
  ];

  const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
  
  return (
    <div className="space-y-6">
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex justify-between items-center">
            <span>Laporan Klinik</span>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
                <FaPrint className="mr-2" />
                Cetak
              </Button>
              <Button size="sm" className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                <FaDownload className="mr-2" />
                Unduh PDF
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="md:w-1/3">
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger className="border-red-100">
                    <SelectValue placeholder="Jenis Laporan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="patient">Kunjungan Pasien</SelectItem>
                    <SelectItem value="diagnosis">Diagnosis</SelectItem>
                    <SelectItem value="medicine">Penggunaan Obat</SelectItem>
                    <SelectItem value="revenue">Pendapatan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="md:w-1/3">
                <Select value={timeRange} onValueChange={setTimeRange}>
                  <SelectTrigger className="border-red-100">
                    <SelectValue placeholder="Rentang Waktu" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="week">Minggu Ini</SelectItem>
                    <SelectItem value="month">Bulan Ini</SelectItem>
                    <SelectItem value="quarter">3 Bulan Terakhir</SelectItem>
                    <SelectItem value="year">Tahun Ini</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="md:w-1/3 flex space-x-2">
                <Button variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50 space-x-2">
                  <FaCalendarAlt />
                  <span>Pilih Tanggal</span>
                </Button>
              </div>
            </div>
            
            <Tabs value={reportType} onValueChange={setReportType}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger 
                  value="patient"
                  className={`${
                    reportType === "patient" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  Kunjungan
                </TabsTrigger>
                <TabsTrigger 
                  value="diagnosis"
                  className={`${
                    reportType === "diagnosis" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  Diagnosis
                </TabsTrigger>
                <TabsTrigger 
                  value="medicine"
                  className={`${
                    reportType === "medicine" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  Penggunaan Obat
                </TabsTrigger>
                <TabsTrigger 
                  value="revenue"
                  className={`${
                    reportType === "revenue" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  Pendapatan
                </TabsTrigger>
              </TabsList>
              
              <div className="mt-6 h-96">
                <TabsContent value="patient" className="h-full">
                  <Card className="border border-red-100 h-full">
                    <CardHeader>
                      <CardTitle className="text-lg">Tren Kunjungan Pasien - {timeRange === 'month' ? 'Bulan Ini' : 'Periode'}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={patientVisitsData}
                          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="value" stroke="#ef4444" activeDot={{ r: 8 }} name="Jumlah Kunjungan" />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </TabsContent>
                
                <TabsContent value="diagnosis" className="h-full">
                  <Card className="border border-red-100 h-full">
                    <CardHeader>
                      <CardTitle className="text-lg">Distribusi Diagnosis - {timeRange === 'month' ? 'Bulan Ini' : 'Periode'}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={diagnosisData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={120}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {diagnosisData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </TabsContent>
                
                <TabsContent value="medicine" className="h-full">
                  <Card className="border border-red-100 h-full">
                    <CardHeader>
                      <CardTitle className="text-lg">Top 5 Penggunaan Obat - {timeRange === 'month' ? 'Bulan Ini' : 'Periode'}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={medicineUsageData}
                          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="value" name="Jumlah Digunakan" fill="#f97316" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </TabsContent>
                
                <TabsContent value="revenue" className="h-full">
                  <Card className="border border-red-100 h-full">
                    <CardHeader>
                      <CardTitle className="text-lg">Pendapatan Klinik - {timeRange === 'month' ? 'Bulan Ini' : 'Periode'}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={revenueData}
                          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value) => `Rp ${value.toLocaleString('id-ID')}`} />
                          <Legend />
                          <Bar dataKey="konsultasi" name="Konsultasi" stackId="a" fill="#ef4444" />
                          <Bar dataKey="obat" name="Obat" stackId="a" fill="#f97316" />
                          <Bar dataKey="tindakan" name="Tindakan" stackId="a" fill="#f59e0b" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </TabsContent>
              </div>
            </Tabs>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="border border-red-100">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 rounded-full bg-red-100">
                      <FaChartLine className="h-5 w-5 text-red-600" />
                    </div>
                    <h3 className="font-medium">Total Kunjungan</h3>
                  </div>
                  <div className="mt-2">
                    <p className="text-2xl font-bold">208</p>
                    <p className="text-xs text-green-600">↑ 12% dari periode sebelumnya</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-red-100">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 rounded-full bg-orange-100">
                      <FaChartPie className="h-5 w-5 text-orange-600" />
                    </div>
                    <h3 className="font-medium">Pasien Baru</h3>
                  </div>
                  <div className="mt-2">
                    <p className="text-2xl font-bold">45</p>
                    <p className="text-xs text-green-600">↑ 8% dari periode sebelumnya</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-red-100">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 rounded-full bg-amber-100">
                      <FaChartLine className="h-5 w-5 text-amber-600" />
                    </div>
                    <h3 className="font-medium">Total Pendapatan</h3>
                  </div>
                  <div className="mt-2">
                    <p className="text-2xl font-bold">Rp 18.5jt</p>
                    <p className="text-xs text-green-600">↑ 15% dari periode sebelumnya</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-red-100">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 rounded-full bg-blue-100">
                      <FaChartPie className="h-5 w-5 text-blue-600" />
                    </div>
                    <h3 className="font-medium">Rata-rata per Kunjungan</h3>
                  </div>
                  <div className="mt-2">
                    <p className="text-2xl font-bold">Rp 89rb</p>
                    <p className="text-xs text-green-600">↑ 5% dari periode sebelumnya</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClinicReports;
