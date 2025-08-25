import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { FaSearch, FaFileMedical, FaEye, FaFilePdf, FaPrint } from 'react-icons/fa';

const MedicalRecords: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const medicalRecords = [
    { 
      id: 'RM-20230001', 
      patientName: 'Ahmad Fajar', 
      date: '2023-08-15', 
      doctor: 'Dr. Siti Nurhayati', 
      diagnosis: 'Common Cold',
      status: 'completed'
    },
    { 
      id: 'RM-20230002', 
      patientName: 'Budi Santoso', 
      date: '2023-08-18', 
      doctor: 'Dr. Agus Wijaya', 
      diagnosis: 'Gastroenteritis',
      status: 'ongoing'
    },
    { 
      id: 'RM-20230003', 
      patientName: 'Citra Dewi', 
      date: '2023-08-20', 
      doctor: 'Dr. Siti Nurhayati', 
      diagnosis: 'Hypertension',
      status: 'completed'
    },
    { 
      id: 'RM-20230004', 
      patientName: 'Dani Setiawan', 
      date: '2023-08-22', 
      doctor: 'Dr. Bambang Sutrisno', 
      diagnosis: 'Diabetes Mellitus',
      status: 'completed'
    },
    { 
      id: 'RM-20230005', 
      patientName: 'Eka Pratiwi', 
      date: '2023-08-25', 
      doctor: 'Dr. Agus Wijaya', 
      diagnosis: 'Bronchitis',
      status: 'ongoing'
    },
  ];

  const filteredRecords = activeTab === 'all' 
    ? medicalRecords 
    : medicalRecords.filter(record => record.status === activeTab);

  const searchedRecords = searchTerm 
    ? filteredRecords.filter(record => 
        record.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())
      ) 
    : filteredRecords;
  
  return (
    <div className="space-y-6">
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex justify-between items-center">
            <span>Rekam Medis Pasien</span>
            <Button size="sm" className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
              <FaFileMedical className="mr-2" />
              Tambah Rekam Medis
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="relative md:w-1/2">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input 
                  className="pl-10 border-red-100" 
                  placeholder="Cari rekam medis (ID, nama pasien, diagnosis)" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <Tabs value={activeTab} onValueChange={setActiveTab} className="md:w-1/2">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger 
                    value="all"
                    className={`${
                      activeTab === "all" 
                        ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                        : "bg-white hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    Semua
                  </TabsTrigger>
                  <TabsTrigger 
                    value="completed"
                    className={`${
                      activeTab === "completed" 
                        ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                        : "bg-white hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    Selesai
                  </TabsTrigger>
                  <TabsTrigger 
                    value="ongoing"
                    className={`${
                      activeTab === "ongoing" 
                        ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                        : "bg-white hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    Berlangsung
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            
            <div className="border rounded-md border-red-100 overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow className="hover:bg-gray-50">
                    <TableHead className="font-medium">ID</TableHead>
                    <TableHead className="font-medium">Pasien</TableHead>
                    <TableHead className="font-medium">Tanggal</TableHead>
                    <TableHead className="font-medium">Dokter</TableHead>
                    <TableHead className="font-medium">Diagnosis</TableHead>
                    <TableHead className="font-medium">Status</TableHead>
                    <TableHead className="font-medium text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {searchedRecords.length > 0 ? (
                    searchedRecords.map((record) => (
                      <TableRow key={record.id} className="hover:bg-red-50">
                        <TableCell className="font-medium">{record.id}</TableCell>
                        <TableCell>{record.patientName}</TableCell>
                        <TableCell>{new Date(record.date).toLocaleDateString('id-ID')}</TableCell>
                        <TableCell>{record.doctor}</TableCell>
                        <TableCell>{record.diagnosis}</TableCell>
                        <TableCell>
                          <Badge className={
                            record.status === 'completed'
                              ? 'bg-green-100 text-green-800 hover:bg-green-100'
                              : 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                          }>
                            {record.status === 'completed' ? 'Selesai' : 'Berlangsung'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button variant="outline" size="icon" className="h-8 w-8 border-red-200">
                            <FaEye className="text-red-600" />
                          </Button>
                          <Button variant="outline" size="icon" className="h-8 w-8 border-red-200">
                            <FaFilePdf className="text-red-600" />
                          </Button>
                          <Button variant="outline" size="icon" className="h-8 w-8 border-red-200">
                            <FaPrint className="text-red-600" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-gray-500">
                        Tidak ada rekam medis yang sesuai dengan pencarian
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            
            <div className="flex justify-between items-center pt-2">
              <div className="text-sm text-gray-500">
                Menampilkan {searchedRecords.length} dari {filteredRecords.length} rekam medis
              </div>
              <div className="flex space-x-1">
                <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
                  Sebelumnya
                </Button>
                <Button variant="outline" size="sm" className="border-red-200 bg-red-50 text-red-600 hover:bg-red-100">
                  1
                </Button>
                <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
                  Selanjutnya
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MedicalRecords;
