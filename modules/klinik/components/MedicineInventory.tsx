import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FaSearch, FaMedkit, FaExclamationTriangle, FaEdit, FaPlusCircle, FaMinus } from 'react-icons/fa';
import { Progress } from '@/components/ui/progress';

const MedicineInventory: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  const medicines = [
    { 
      id: 'MED001', 
      name: 'Paracetamol 500mg', 
      category: 'Analgesik',
      stock: 350,
      minStock: 100,
      expiry: '2025-12-30',
      unit: 'Tablet',
      supplier: 'PT Farma Utama'
    },
    { 
      id: 'MED002', 
      name: 'Amoxicillin 500mg', 
      category: 'Antibiotik',
      stock: 120,
      minStock: 50,
      expiry: '2026-01-15',
      unit: 'Kapsul',
      supplier: 'PT Medika Sejahtera'
    },
    { 
      id: 'MED003', 
      name: 'Loratadine 10mg', 
      category: 'Antihistamin',
      stock: 85,
      minStock: 40,
      expiry: '2025-10-20',
      unit: 'Tablet',
      supplier: 'PT Farma Utama'
    },
    { 
      id: 'MED004', 
      name: 'Omeprazole 20mg', 
      category: 'Antasida',
      stock: 30,
      minStock: 50,
      expiry: '2025-11-05',
      unit: 'Kapsul',
      supplier: 'PT Medika Sejahtera'
    },
    { 
      id: 'MED005', 
      name: 'Salbutamol Inhaler', 
      category: 'Asma',
      stock: 25,
      minStock: 20,
      expiry: '2026-03-10',
      unit: 'Unit',
      supplier: 'PT Sehat Sentosa'
    },
  ];

  const categories = ['Analgesik', 'Antibiotik', 'Antihistamin', 'Antasida', 'Asma'];

  const filteredMedicines = categoryFilter === 'all'
    ? medicines
    : medicines.filter(med => med.category === categoryFilter);

  const searchedMedicines = searchTerm
    ? filteredMedicines.filter(med => 
        med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        med.id.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : filteredMedicines;

  const getStockStatus = (stock: number, minStock: number) => {
    if (stock <= minStock * 0.5) return 'critical';
    if (stock <= minStock) return 'low';
    return 'normal';
  };

  const getExpiryStatus = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffMonths = (expiry.getTime() - today.getTime()) / (1000 * 3600 * 24 * 30);
    
    if (diffMonths <= 0) return 'expired';
    if (diffMonths <= 3) return 'soon';
    return 'safe';
  };
  
  return (
    <div className="space-y-6">
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex justify-between items-center">
            <span>Inventaris Obat Klinik</span>
            <Button size="sm" className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
              <FaMedkit className="mr-2" />
              Tambah Obat
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border border-red-100">
                <CardContent className="p-4 flex items-center space-x-4">
                  <div className="p-3 rounded-full bg-red-100">
                    <FaMedkit className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Obat</p>
                    <p className="text-2xl font-bold">{medicines.length}</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-red-100">
                <CardContent className="p-4 flex items-center space-x-4">
                  <div className="p-3 rounded-full bg-amber-100">
                    <FaMinus className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Stok Rendah</p>
                    <p className="text-2xl font-bold">{medicines.filter(m => m.stock <= m.minStock).length}</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-red-100">
                <CardContent className="p-4 flex items-center space-x-4">
                  <div className="p-3 rounded-full bg-orange-100">
                    <FaExclamationTriangle className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Mendekati Kadaluarsa</p>
                    <p className="text-2xl font-bold">{medicines.filter(m => getExpiryStatus(m.expiry) === 'soon').length}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="relative md:w-1/2">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input 
                  className="pl-10 border-red-100" 
                  placeholder="Cari obat (ID, nama)" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="md:w-1/2">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="border-red-100">
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Kategori</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="border rounded-md border-red-100 overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow className="hover:bg-gray-50">
                    <TableHead className="font-medium">ID</TableHead>
                    <TableHead className="font-medium">Nama Obat</TableHead>
                    <TableHead className="font-medium">Kategori</TableHead>
                    <TableHead className="font-medium">Stok</TableHead>
                    <TableHead className="font-medium">Kadaluarsa</TableHead>
                    <TableHead className="font-medium">Status</TableHead>
                    <TableHead className="font-medium text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {searchedMedicines.length > 0 ? (
                    searchedMedicines.map((medicine) => {
                      const stockStatus = getStockStatus(medicine.stock, medicine.minStock);
                      const expiryStatus = getExpiryStatus(medicine.expiry);
                      
                      return (
                        <TableRow key={medicine.id} className="hover:bg-red-50">
                          <TableCell className="font-medium">{medicine.id}</TableCell>
                          <TableCell>{medicine.name}</TableCell>
                          <TableCell>{medicine.category}</TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span>{medicine.stock} {medicine.unit}</span>
                                <span>{medicine.minStock} min</span>
                              </div>
                              <Progress
                                value={(medicine.stock / Math.max(medicine.minStock * 2, medicine.stock)) * 100}
                                className={`h-2 ${
                                  stockStatus === 'critical' ? 'bg-red-200' :
                                  stockStatus === 'low' ? 'bg-amber-200' :
                                  'bg-green-200'
                                }`}
                              />
                            </div>
                          </TableCell>
                          <TableCell>{new Date(medicine.expiry).toLocaleDateString('id-ID')}</TableCell>
                          <TableCell>
                            <Badge className={
                              stockStatus === 'critical' ? 'bg-red-100 text-red-800 hover:bg-red-100' :
                              stockStatus === 'low' ? 'bg-amber-100 text-amber-800 hover:bg-amber-100' :
                              expiryStatus === 'soon' ? 'bg-orange-100 text-orange-800 hover:bg-orange-100' :
                              expiryStatus === 'expired' ? 'bg-red-100 text-red-800 hover:bg-red-100' :
                              'bg-green-100 text-green-800 hover:bg-green-100'
                            }>
                              {stockStatus === 'critical' ? 'Stok Kritis' :
                               stockStatus === 'low' ? 'Stok Rendah' :
                               expiryStatus === 'soon' ? 'Segera Kadaluarsa' :
                               expiryStatus === 'expired' ? 'Kadaluarsa' :
                               'Normal'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button variant="outline" size="icon" className="h-8 w-8 border-red-200">
                              <FaEdit className="text-red-600" />
                            </Button>
                            <Button variant="outline" size="icon" className="h-8 w-8 border-red-200">
                              <FaPlusCircle className="text-red-600" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-gray-500">
                        Tidak ada obat yang sesuai dengan pencarian
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            
            <div className="flex justify-between items-center pt-2">
              <div className="text-sm text-gray-500">
                Menampilkan {searchedMedicines.length} dari {filteredMedicines.length} obat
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

export default MedicineInventory;
