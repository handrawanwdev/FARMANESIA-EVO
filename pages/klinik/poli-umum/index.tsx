import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { FaUserMd, FaSearch, FaCalendarDay, FaClipboardList, FaFilter, FaUserInjured, FaSortAmountDown, FaHourglassHalf } from 'react-icons/fa';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

// Sample Data
import { mockPatients } from '@/data/mockup/clinic-patients';

// Import KlinikLayout untuk konsistensi antar halaman klinik
const KlinikLayout = dynamic(
  () => import('@/components/clinic/layout/KlinikLayout'),
  { ssr: false }
);

// Dashboard untuk Poli Umum
const PoliUmumDashboard = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentTab, setCurrentTab] = useState('antrian');
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [statusFilter, setStatusFilter] = useState('semua');
  const [sortBy, setSortBy] = useState('waktu');
  
  // Simulasi loading data
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 800);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Data antrian pasien
  const queuedPatients = [
    { id: 1, name: 'Budi Santoso', age: 45, gender: 'Pria', queueNumber: 'A001', time: '08:30', status: 'waiting', complaints: 'Demam, batuk berdahak', estimatedTime: '10 menit' },
    { id: 2, name: 'Siti Nurhayati', age: 32, gender: 'Wanita', queueNumber: 'A002', time: '08:45', status: 'waiting', complaints: 'Sakit kepala, mual', estimatedTime: '15 menit' },
    { id: 3, name: 'Ahmad Fauzi', age: 28, gender: 'Pria', queueNumber: 'A003', time: '09:00', status: 'current', complaints: 'Nyeri pinggang, susah BAK', estimatedTime: 'Sedang Diperiksa' },
    { id: 4, name: 'Dewi Lestari', age: 38, gender: 'Wanita', queueNumber: 'A004', time: '09:15', status: 'waiting', complaints: 'Alergi kulit, gatal-gatal', estimatedTime: '25 menit' },
    { id: 5, name: 'Rizky Pratama', age: 19, gender: 'Pria', queueNumber: 'A005', time: '09:30', status: 'waiting', complaints: 'Sakit perut, diare', estimatedTime: '30 menit' },
  ];
  
  // Data pasien yang sudah diperiksa
  const examinedPatients = [
    { id: 101, name: 'Joko Widodo', age: 52, gender: 'Pria', time: '08:00', status: 'done', diagnosis: 'Hipertensi (I10)', action: 'Resep obat, kontrol 1 minggu' },
    { id: 102, name: 'Rina Marlina', age: 29, gender: 'Wanita', time: '08:15', status: 'done', diagnosis: 'Faringitis akut (J02.9)', action: 'Resep obat, istirahat' },
    { id: 103, name: 'Hendra Wijaya', age: 41, gender: 'Pria', time: '08:30', status: 'done', diagnosis: 'Gastritis (K29.7)', action: 'Resep obat, diet' },
  ];
  
  // Data untuk statistik
  const statisticsData = [
    { name: 'Hipertensi', count: 12 },
    { name: 'ISPA', count: 9 },
    { name: 'Gastritis', count: 7 },
    { name: 'Diabetes', count: 5 },
    { name: 'Dermatitis', count: 4 },
  ];
  
  // Filter pasien berdasarkan search term
  const filteredQueuedPatients = queuedPatients.filter(patient => 
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.queueNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.complaints.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const filteredExaminedPatients = examinedPatients.filter(patient => 
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Format status badge
  const getStatusBadge = (status) => {
    switch(status) {
      case 'waiting':
        return <Badge className="bg-amber-500 hover:bg-amber-600">Menunggu</Badge>;
      case 'current':
        return <Badge className="bg-green-500 hover:bg-green-600">Sedang Diperiksa</Badge>;
      case 'done':
        return <Badge className="bg-blue-500 hover:bg-blue-600">Selesai</Badge>;
      default:
        return <Badge className="bg-gray-500 hover:bg-gray-600">Unknown</Badge>;
    }
  };
  
  // Data dokter yang bertugas
  const activeDoctors = [
    { id: 1, name: 'dr. Anisa Wijaya, Sp.PD', status: 'Aktif', patients: 8, room: 'Ruang 1' },
    { id: 2, name: 'dr. Budi Rahardjo', status: 'Aktif', patients: 5, room: 'Ruang 2' },
    { id: 3, name: 'dr. Citra Dewi', status: 'Istirahat', patients: 3, room: 'Ruang 3' },
  ];

  return (
    <KlinikLayout>
      <Head>
        <title>Poli Umum | FARMANESIA-EVO</title>
      </Head>
      
      <div className="container mx-auto px-4 py-6 max-w-7xl mb-24 space-y-6">
        {/* Header Card dengan Ornamen Farmasi */}
        <div className="relative overflow-hidden rounded-xl bg-white shadow-md border border-red-100 mb-6">
          {/* Ornamen farmasi - background pattern */}
          <div className="absolute top-0 right-0 w-32 h-32 md:w-48 md:h-48 opacity-5">
            <div className="w-full h-full bg-red-600 rounded-full transform translate-x-1/3 -translate-y-1/3"></div>
          </div>
          <div className="absolute bottom-0 left-0 w-24 h-24 opacity-5">
            <div className="w-full h-full bg-orange-500 rounded-full transform -translate-x-1/3 translate-y-1/3"></div>
          </div>
          
          {/* Ornamen obat dan simbol farmasi */}
          <div className="absolute top-6 right-6 opacity-10 hidden md:block">
            <div className="flex space-x-2">
              <div className="w-6 h-8 rounded-md border-2 border-red-600 transform rotate-12"></div>
              <div className="w-4 h-6 rounded-md border-2 border-orange-500 transform -rotate-6"></div>
              <div className="w-5 h-7 rounded-md border-2 border-red-700 transform rotate-3"></div>
            </div>
          </div>
          
          {/* Simbol farmasi (Rod of Asclepius) */}
          <div className="absolute left-1/2 -bottom-5 opacity-5 transform -translate-x-1/2 scale-150">
            <div className="h-24 w-24 border-4 border-red-500 rounded-full"></div>
            <div className="absolute top-1/2 left-1/2 h-32 w-2 bg-red-500 transform -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute top-1/2 left-1/2 h-20 w-20 border-4 border-red-500 rounded-full transform -translate-x-1/2 -translate-y-1/2 scale-75"></div>
          </div>
          
          <div className="px-6 py-6 flex flex-col md:flex-row items-start md:items-center justify-between relative z-10">
            <div className="flex items-center">
              <div className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-red-600 to-orange-500 shadow-md">
                <FaUserMd className="text-white text-xl" />
              </div>
              <div className="ml-4">
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-orange-500">Poli Umum</h1>
                <p className="text-gray-600">
                  Dashboard & Manajemen Pasien
                </p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2 mt-4 md:mt-0">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} />
                <Input 
                  className="pl-9 border-red-100 w-full sm:w-60" 
                  placeholder="Cari pasien, nomor antrian..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Input 
                    type="date" 
                    className="border-red-100 w-full" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
                <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white">
                  Jadwal Dokter
                </Button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Statistik dan Info Dokter */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Statistik */}
          <Card className="border-red-100 lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-gray-800">
                Top 5 Diagnosa Poli Umum Minggu Ini
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={statisticsData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                    <XAxis type="number" />
                    <YAxis 
                      type="category" 
                      dataKey="name" 
                      width={80}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip formatter={(value) => [`${value} pasien`, 'Jumlah']} />
                    <Bar dataKey="count" fill="#ef4444" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          
          {/* Dokter yang Bertugas */}
          <Card className="border-red-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-gray-800">
                Dokter yang Bertugas Hari Ini
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeDoctors.map((doctor) => (
                  <div key={doctor.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center text-white font-bold">
                        {doctor.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{doctor.name}</p>
                        <div className="flex items-center text-sm text-gray-500">
                          <span className="mr-2">{doctor.room}</span>
                          <Badge className={`${doctor.status === 'Aktif' ? 'bg-green-500' : 'bg-amber-500'} text-xs`}>
                            {doctor.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">{doctor.patients}</p>
                      <p className="text-xs text-gray-500">Pasien</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Tab untuk Antrian dan Pasien yang Sudah Diperiksa */}
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <TabsList className="bg-white border border-red-100 p-1 rounded-lg">
              <TabsTrigger 
                value="antrian" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Antrian Pasien
              </TabsTrigger>
              <TabsTrigger 
                value="pemeriksaan" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Pasien Diperiksa Hari Ini
              </TabsTrigger>
            </TabsList>
            
            <div className="flex flex-wrap gap-2">
              {currentTab === 'antrian' && (
                <>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-40 border-red-100 h-9">
                      <FaFilter size={12} className="mr-2 text-gray-500" />
                      <SelectValue placeholder="Filter Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="semua">Semua Status</SelectItem>
                      <SelectItem value="waiting">Menunggu</SelectItem>
                      <SelectItem value="current">Sedang Diperiksa</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-full sm:w-40 border-red-100 h-9">
                      <FaSortAmountDown size={12} className="mr-2 text-gray-500" />
                      <SelectValue placeholder="Urut Berdasarkan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="waktu">Waktu Kedatangan</SelectItem>
                      <SelectItem value="antrian">Nomor Antrian</SelectItem>
                      <SelectItem value="nama">Nama Pasien</SelectItem>
                    </SelectContent>
                  </Select>
                </>
              )}
            </div>
          </div>
          
          <TabsContent value="antrian" className="mt-0">
            <Card className="border-red-100">
              <CardContent className="p-0">
                {loading ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
                  </div>
                ) : filteredQueuedPatients.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    <FaClipboardList className="mx-auto mb-2 text-gray-300" size={32} />
                    <p>Tidak ada pasien yang ditemukan</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50">
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No. Antrian</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pasien</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Keluhan</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estimasi</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white">
                        {filteredQueuedPatients.map((patient) => (
                          <tr key={patient.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center">
                                <span className="font-medium text-gray-900">{patient.queueNumber}</span>
                                <Badge className="ml-2 bg-gray-200 text-gray-800 hover:bg-gray-300">
                                  {patient.time}
                                </Badge>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm font-medium text-gray-900">{patient.name}</div>
                              <div className="text-xs text-gray-500">{patient.age} tahun, {patient.gender}</div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-gray-700">{patient.complaints}</span>
                            </td>
                            <td className="px-4 py-3">
                              {getStatusBadge(patient.status)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center">
                                <FaHourglassHalf className="text-amber-500 mr-1" size={14} />
                                <span className="text-sm">{patient.estimatedTime}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Link 
                                href={`/klinik/poli-umum/pemeriksaan/${patient.id}`}
                                passHref
                              >
                                <Button size="sm" variant={patient.status === 'current' ? 'default' : 'outline'} className={patient.status === 'current' ? 'bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white' : 'border-red-100 hover:bg-red-50 text-red-600'}>
                                  {patient.status === 'current' ? 'Lanjutkan Pemeriksaan' : 'Periksa Pasien'}
                                </Button>
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="pemeriksaan" className="mt-0">
            <Card className="border-red-100">
              <CardContent className="p-0">
                {loading ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
                  </div>
                ) : filteredExaminedPatients.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    <FaClipboardList className="mx-auto mb-2 text-gray-300" size={32} />
                    <p>Tidak ada pasien yang diperiksa hari ini</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50">
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pasien</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Diagnosa</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tindakan</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white">
                        {filteredExaminedPatients.map((patient) => (
                          <tr key={patient.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 whitespace-nowrap">
                              <Badge className="bg-gray-200 text-gray-800 hover:bg-gray-300">
                                {patient.time}
                              </Badge>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm font-medium text-gray-900">{patient.name}</div>
                              <div className="text-xs text-gray-500">{patient.age} tahun, {patient.gender}</div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-gray-700">{patient.diagnosis}</span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-gray-700">{patient.action}</span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex justify-end space-x-2">
                                <Link 
                                  href={`/klinik/poli-umum/rme/${patient.id}`}
                                  passHref
                                >
                                  <Button size="sm" variant="outline" className="border-blue-100 hover:bg-blue-50 text-blue-600">
                                    Lihat RME
                                  </Button>
                                </Link>
                                <Link 
                                  href={`/klinik/poli-umum/pemeriksaan/${patient.id}`}
                                  passHref
                                >
                                  <Button size="sm" variant="outline" className="border-red-100 hover:bg-red-50 text-red-600">
                                    Edit
                                  </Button>
                                </Link>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </KlinikLayout>
  );
};

export default PoliUmumDashboard;
