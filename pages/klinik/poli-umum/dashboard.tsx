import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FaUserMd, FaCalendarDay, FaStethoscope, FaUserInjured, 
  FaChartBar, FaSearch, FaBell, FaDownload
} from 'react-icons/fa';

// Import custom components for search and notifications
import AdvancedPatientSearch from '@/components/clinic/patient/AdvancedPatientSearch';
import PatientPagination from '@/components/clinic/patient/PatientPagination';
import FollowUpCalendar from '@/components/clinic/followup/FollowUpCalendar';
import NotificationBell from '@/components/notifications/NotificationBell';
import ExportMenu from '@/components/clinic/export/ExportMenu';

// Recharts components for statistics (preferred over ApexCharts as per user preference)
import { 
  ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

// Import layout
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

// Mock data for statistics
const visitTrendData = [
  { name: 'Sen', visits: 28 },
  { name: 'Sel', visits: 35 },
  { name: 'Rab', visits: 42 },
  { name: 'Kam', visits: 37 },
  { name: 'Jum', visits: 30 },
  { name: 'Sab', visits: 25 },
  { name: 'Min', visits: 18 },
];

const diagnosisData = [
  { name: 'ISPA', value: 45 },
  { name: 'Gastritis', value: 28 },
  { name: 'Hipertensi', value: 20 },
  { name: 'Diabetes', value: 15 },
  { name: 'Dermatitis', value: 12 },
];

const ageDistributionData = [
  { name: '0-10', male: 15, female: 12 },
  { name: '11-20', male: 10, female: 14 },
  { name: '21-30', male: 20, female: 25 },
  { name: '31-40', male: 30, female: 38 },
  { name: '41-50', male: 25, female: 23 },
  { name: '51-60', male: 18, female: 15 },
  { name: '> 60', male: 12, female: 10 },
];

// Mock data for patient queue
const queueData = [
  { id: '1', queueNumber: 'A001', patientName: 'Ahmad Fadli', mrNumber: 'MR-221034', age: 45, gender: 'Pria', complaint: 'Sakit kepala, demam', time: '08:15', status: 'in_progress' },
  { id: '2', queueNumber: 'A002', patientName: 'Siti Nurhayati', mrNumber: 'MR-221045', age: 32, gender: 'Wanita', complaint: 'Sakit kepala, mual', time: '08:45', status: 'waiting' },
  { id: '3', queueNumber: 'A003', patientName: 'Budi Santoso', mrNumber: 'MR-223078', age: 50, gender: 'Pria', complaint: 'Nyeri dada', time: '09:00', status: 'waiting' },
  { id: '4', queueNumber: 'A004', patientName: 'Maya Indah', mrNumber: 'MR-224015', age: 28, gender: 'Wanita', complaint: 'Batuk pilek', time: '09:15', status: 'waiting' },
  { id: '5', queueNumber: 'A005', patientName: 'Deni Kurniawan', mrNumber: 'MR-224056', age: 35, gender: 'Pria', complaint: 'Pusing, mual', time: '09:30', status: 'waiting' },
];

// Mock data for examined patients
const examinedData = [
  { id: '101', patientName: 'Rizky Pratama', mrNumber: 'MR-220987', age: 42, gender: 'Pria', diagnosis: 'Hipertensi (I10)', doctor: 'dr. Anisa Wijaya', time: '08:00', status: 'completed' },
  { id: '102', patientName: 'Linda Wati', mrNumber: 'MR-221023', age: 29, gender: 'Wanita', diagnosis: 'Gastritis (K29.7)', doctor: 'dr. Anisa Wijaya', time: '08:20', status: 'completed' },
  { id: '103', patientName: 'Hendro Wibowo', mrNumber: 'MR-221089', age: 55, gender: 'Pria', diagnosis: 'Diabetes (E11)', doctor: 'dr. Anisa Wijaya', time: '08:40', status: 'completed' },
];

// COLORS for charts
const COLORS = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];

const PoliUmumDashboard = () => {
  const [activeTab, setActiveTab] = useState('waiting');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [filters, setFilters] = useState({});
  
  // Apply filters on patient queue
  const handleSearch = (searchFilters) => {
    console.log('Applying filters:', searchFilters);
    setFilters(searchFilters);
    setCurrentPage(1); // Reset to first page when filtering
  };
  
  // Handle exporting data
  const handleExport = () => {
    console.log('Exporting data...');
    // This would open the export menu or dialog in a real implementation
  };
  
  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Dashboard Poli Umum | FARMANESIA-EVO</title>
      </Head>
      
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard Poli Umum</h1>
            <p className="text-gray-600">
              Tanggal: {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <NotificationBell />
            
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              onClick={() => window.location.href = '/klinik/poli-umum/pemeriksaan/new'}
            >
              <FaStethoscope className="mr-2" size={14} />
              Pemeriksaan Baru
            </Button>
          </div>
        </div>
        
        {/* Stats cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Antrean</p>
                <h3 className="text-2xl font-bold">{queueData.length}</h3>
                <p className="text-xs text-gray-500">Hari ini</p>
              </div>
              <div className="h-12 w-12 bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center text-white">
                <FaUserInjured size={20} />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Sudah Diperiksa</p>
                <h3 className="text-2xl font-bold">{examinedData.length}</h3>
                <p className="text-xs text-gray-500">Hari ini</p>
              </div>
              <div className="h-12 w-12 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center text-white">
                <FaStethoscope size={20} />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Sedang Diperiksa</p>
                <h3 className="text-2xl font-bold">{queueData.filter(q => q.status === 'in_progress').length}</h3>
                <p className="text-xs text-gray-500">Saat ini</p>
              </div>
              <div className="h-12 w-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white">
                <FaUserMd size={20} />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Jadwal Kontrol</p>
                <h3 className="text-2xl font-bold">5</h3>
                <p className="text-xs text-gray-500">Hari ini</p>
              </div>
              <div className="h-12 w-12 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-white">
                <FaCalendarDay size={20} />
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Main content area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Patient lists */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-red-100">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold text-gray-800">
                    Daftar Pasien
                  </CardTitle>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      className="border-green-100 hover:bg-green-50 text-green-600"
                      onClick={handleExport}
                    >
                      <FaDownload className="mr-2" size={14} />
                      Ekspor
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-4">
                {/* Search and filter */}
                <AdvancedPatientSearch 
                  onSearch={handleSearch}
                  onExport={handleExport}
                  showExport={true}
                  className="mb-4"
                />
                
                {/* Tabs for queue status */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
                  <TabsList className="grid grid-cols-2 w-full">
                    <TabsTrigger value="waiting" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                      Antrean Pasien
                    </TabsTrigger>
                    <TabsTrigger value="examined" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                      Sudah Diperiksa
                    </TabsTrigger>
                  </TabsList>
                  
                  {/* Waiting queue tab */}
                  <TabsContent value="waiting">
                    <div className="rounded-md border">
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                No. Antrean
                              </th>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Pasien
                              </th>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Keluhan
                              </th>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Waktu
                              </th>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                              </th>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Aksi
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {queueData.map((patient) => (
                              <tr key={patient.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    {patient.queueNumber}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-gray-900">
                                    {patient.patientName}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {patient.mrNumber} • {patient.age} thn, {patient.gender}
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="text-sm text-gray-900 line-clamp-1">
                                    {patient.complaint}
                                  </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                  {patient.time}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <Badge className={`${
                                    patient.status === 'waiting' ? 'bg-amber-500' : 
                                    patient.status === 'in_progress' ? 'bg-blue-500' : 
                                    'bg-green-500'
                                  }`}>
                                    {patient.status === 'waiting' ? 'Menunggu' : 
                                     patient.status === 'in_progress' ? 'Sedang Diperiksa' : 
                                     'Selesai'}
                                  </Badge>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                                  <div className="flex space-x-1">
                                    {patient.status === 'waiting' ? (
                                      <Link href={`/klinik/poli-umum/pemeriksaan/${patient.id}`} passHref>
                                        <Button size="sm" className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white">
                                          Periksa
                                        </Button>
                                      </Link>
                                    ) : patient.status === 'in_progress' ? (
                                      <Link href={`/klinik/poli-umum/pemeriksaan/${patient.id}`} passHref>
                                        <Button size="sm" variant="outline" className="border-blue-100 hover:bg-blue-50 text-blue-600">
                                          Lanjutkan
                                        </Button>
                                      </Link>
                                    ) : (
                                      <Link href={`/klinik/poli-umum/rme/${patient.id}`} passHref>
                                        <Button size="sm" variant="outline">
                                          Lihat RME
                                        </Button>
                                      </Link>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    
                    <PatientPagination 
                      currentPage={currentPage}
                      totalPages={1}
                      onPageChange={setCurrentPage}
                      totalItems={queueData.length}
                      itemsPerPage={itemsPerPage}
                      showItemsPerPageSelector={true}
                      onItemsPerPageChange={setItemsPerPage}
                      className="mt-4"
                    />
                  </TabsContent>
                  
                  {/* Examined patients tab */}
                  <TabsContent value="examined">
                    <div className="rounded-md border">
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Pasien
                              </th>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Diagnosis
                              </th>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Dokter
                              </th>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Waktu
                              </th>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Aksi
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {examinedData.map((patient) => (
                              <tr key={patient.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-gray-900">
                                    {patient.patientName}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {patient.mrNumber} • {patient.age} thn, {patient.gender}
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="text-sm text-gray-900">
                                    {patient.diagnosis}
                                  </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                  {patient.doctor}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                  {patient.time}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                                  <div className="flex space-x-1">
                                    <Link href={`/klinik/poli-umum/rme/${patient.id}`} passHref>
                                      <Button size="sm" variant="outline" className="border-blue-100 hover:bg-blue-50 text-blue-600">
                                        Lihat RME
                                      </Button>
                                    </Link>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    
                    <PatientPagination 
                      currentPage={currentPage}
                      totalPages={1}
                      onPageChange={setCurrentPage}
                      totalItems={examinedData.length}
                      itemsPerPage={itemsPerPage}
                      showItemsPerPageSelector={true}
                      onItemsPerPageChange={setItemsPerPage}
                      className="mt-4"
                    />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
            
            {/* Statistics section */}
            <Card className="border-red-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
                  <FaChartBar className="mr-2 text-red-500" />
                  Statistik Kunjungan
                </CardTitle>
                <CardDescription>
                  Tren kunjungan dan diagnosis utama pada poli
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Visits trend */}
                  <div className="h-80">
                    <h3 className="text-sm font-medium mb-2">Tren Kunjungan (7 Hari Terakhir)</h3>
                    <ResponsiveContainer width="100%" height="90%">
                      <AreaChart data={visitTrendData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Area 
                          type="monotone" 
                          dataKey="visits" 
                          name="Kunjungan"
                          stroke="#f97316" 
                          fill="url(#colorGradient)" 
                        />
                        <defs>
                          <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#f97316" stopOpacity={0.1} />
                          </linearGradient>
                        </defs>
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  
                  {/* Common diagnoses */}
                  <div className="h-80">
                    <h3 className="text-sm font-medium mb-2">Diagnosis Terbanyak</h3>
                    <ResponsiveContainer width="100%" height="90%">
                      <PieChart>
                        <Pie
                          data={diagnosisData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {diagnosisData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value} pasien`, 'Jumlah']} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  
                  {/* Age distribution by gender */}
                  <div className="h-80 md:col-span-2">
                    <h3 className="text-sm font-medium mb-2">Distribusi Umur Pasien</h3>
                    <ResponsiveContainer width="100%" height="90%">
                      <BarChart
                        data={ageDistributionData}
                        margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="male" name="Pria" fill="#36A2EB" />
                        <Bar dataKey="female" name="Wanita" fill="#FF6384" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Right column - Follow-ups and Export */}
          <div className="space-y-6">
            {/* Follow-up calendar */}
            <FollowUpCalendar />
            
            {/* Export menu */}
            <ExportMenu />
          </div>
        </div>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default PoliUmumDashboard;
