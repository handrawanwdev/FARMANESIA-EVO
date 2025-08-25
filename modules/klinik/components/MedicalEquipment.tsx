import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { FaSearch, FaTools, FaExclamationTriangle, FaEdit, FaClipboardCheck } from 'react-icons/fa';

const MedicalEquipment: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const equipments = [
    { 
      id: 'EQ001', 
      name: 'Stetoskop', 
      category: 'Alat Periksa',
      condition: 'good',
      lastMaintenance: '2025-06-15',
      nextMaintenance: '2025-12-15',
      room: 'Ruang Periksa 1',
      serialNumber: 'ST-2345678'
    },
    { 
      id: 'EQ002', 
      name: 'Tensimeter Digital', 
      category: 'Alat Ukur',
      condition: 'good',
      lastMaintenance: '2025-05-20',
      nextMaintenance: '2025-11-20',
      room: 'Ruang Periksa 2',
      serialNumber: 'TD-8765432'
    },
    { 
      id: 'EQ003', 
      name: 'Termometer Inframerah', 
      category: 'Alat Ukur',
      condition: 'maintenance',
      lastMaintenance: '2025-07-10',
      nextMaintenance: '2025-08-30',
      room: 'Ruang Triase',
      serialNumber: 'TI-1234567'
    },
    { 
      id: 'EQ004', 
      name: 'EKG Machine', 
      category: 'Alat Diagnostik',
      condition: 'repair',
      lastMaintenance: '2025-04-05',
      nextMaintenance: '2025-10-05',
      room: 'Ruang Tindakan',
      serialNumber: 'EKG-7654321'
    },
    { 
      id: 'EQ005', 
      name: 'Nebulizer', 
      category: 'Alat Terapi',
      condition: 'good',
      lastMaintenance: '2025-07-01',
      nextMaintenance: '2025-09-01',
      room: 'Ruang Periksa 3',
      serialNumber: 'NB-2468101'
    },
  ];

  const filteredEquipments = activeTab === 'all'
    ? equipments
    : equipments.filter(eq => eq.condition === activeTab);

  const searchedEquipments = searchTerm
    ? filteredEquipments.filter(eq => 
        eq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        eq.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        eq.room.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : filteredEquipments;

  const getMaintenanceStatus = (nextMaintenanceDate: string) => {
    const today = new Date();
    const nextMaintenance = new Date(nextMaintenanceDate);
    const diffDays = Math.ceil((nextMaintenance.getTime() - today.getTime()) / (1000 * 3600 * 24));
    
    if (diffDays <= 0) return 'overdue';
    if (diffDays <= 7) return 'soon';
    return 'scheduled';
  };

  return (
    <div className="space-y-6">
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex justify-between items-center">
            <span>Peralatan Medis</span>
            <Button size="sm" className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
              <FaTools className="mr-2" />
              Tambah Peralatan
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="border border-red-100">
                <CardContent className="p-4 flex items-center space-x-4">
                  <div className="p-3 rounded-full bg-blue-100">
                    <FaTools className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Alat</p>
                    <p className="text-2xl font-bold">{equipments.length}</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-red-100">
                <CardContent className="p-4 flex items-center space-x-4">
                  <div className="p-3 rounded-full bg-green-100">
                    <FaClipboardCheck className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Kondisi Baik</p>
                    <p className="text-2xl font-bold">{equipments.filter(e => e.condition === 'good').length}</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-red-100">
                <CardContent className="p-4 flex items-center space-x-4">
                  <div className="p-3 rounded-full bg-amber-100">
                    <FaExclamationTriangle className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Perlu Perawatan</p>
                    <p className="text-2xl font-bold">{equipments.filter(e => e.condition === 'maintenance').length}</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-red-100">
                <CardContent className="p-4 flex items-center space-x-4">
                  <div className="p-3 rounded-full bg-red-100">
                    <FaTools className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Perlu Perbaikan</p>
                    <p className="text-2xl font-bold">{equipments.filter(e => e.condition === 'repair').length}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="relative md:w-1/2">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input 
                  className="pl-10 border-red-100" 
                  placeholder="Cari peralatan (ID, nama, lokasi)" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <Tabs value={activeTab} onValueChange={setActiveTab} className="md:w-1/2">
                <TabsList className="grid w-full grid-cols-4">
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
                    value="good"
                    className={`${
                      activeTab === "good" 
                        ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                        : "bg-white hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    Baik
                  </TabsTrigger>
                  <TabsTrigger 
                    value="maintenance"
                    className={`${
                      activeTab === "maintenance" 
                        ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                        : "bg-white hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    Perawatan
                  </TabsTrigger>
                  <TabsTrigger 
                    value="repair"
                    className={`${
                      activeTab === "repair" 
                        ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                        : "bg-white hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    Perbaikan
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            
            <div className="border rounded-md border-red-100 overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow className="hover:bg-gray-50">
                    <TableHead className="font-medium">ID</TableHead>
                    <TableHead className="font-medium">Nama Alat</TableHead>
                    <TableHead className="font-medium">Kategori</TableHead>
                    <TableHead className="font-medium">Lokasi</TableHead>
                    <TableHead className="font-medium">Perawatan Berikutnya</TableHead>
                    <TableHead className="font-medium">Status</TableHead>
                    <TableHead className="font-medium text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {searchedEquipments.length > 0 ? (
                    searchedEquipments.map((equipment) => {
                      const maintenanceStatus = getMaintenanceStatus(equipment.nextMaintenance);
                      
                      return (
                        <TableRow key={equipment.id} className="hover:bg-red-50">
                          <TableCell className="font-medium">{equipment.id}</TableCell>
                          <TableCell>{equipment.name}</TableCell>
                          <TableCell>{equipment.category}</TableCell>
                          <TableCell>{equipment.room}</TableCell>
                          <TableCell>{new Date(equipment.nextMaintenance).toLocaleDateString('id-ID')}</TableCell>
                          <TableCell>
                            <Badge className={
                              equipment.condition === 'repair' ? 'bg-red-100 text-red-800 hover:bg-red-100' :
                              equipment.condition === 'maintenance' ? 'bg-amber-100 text-amber-800 hover:bg-amber-100' :
                              maintenanceStatus === 'overdue' ? 'bg-red-100 text-red-800 hover:bg-red-100' :
                              maintenanceStatus === 'soon' ? 'bg-amber-100 text-amber-800 hover:bg-amber-100' :
                              'bg-green-100 text-green-800 hover:bg-green-100'
                            }>
                              {equipment.condition === 'repair' ? 'Perlu Perbaikan' :
                               equipment.condition === 'maintenance' ? 'Sedang Perawatan' :
                               maintenanceStatus === 'overdue' ? 'Perawatan Terlambat' :
                               maintenanceStatus === 'soon' ? 'Perawatan Segera' :
                               'Kondisi Baik'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button variant="outline" size="icon" className="h-8 w-8 border-red-200">
                              <FaEdit className="text-red-600" />
                            </Button>
                            <Button variant="outline" size="icon" className="h-8 w-8 border-red-200">
                              <FaClipboardCheck className="text-red-600" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-gray-500">
                        Tidak ada peralatan yang sesuai dengan pencarian
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            
            <div className="flex justify-between items-center pt-2">
              <div className="text-sm text-gray-500">
                Menampilkan {searchedEquipments.length} dari {filteredEquipments.length} peralatan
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

export default MedicalEquipment;
