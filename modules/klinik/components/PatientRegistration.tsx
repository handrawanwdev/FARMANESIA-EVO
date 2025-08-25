import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { FaPlus, FaSearch, FaUser, FaCalendarAlt, FaIdCard, FaPhone } from 'react-icons/fa';

const PatientRegistration: React.FC = () => {
  const [activeTab, setActiveTab] = useState('new');
  const [searchTerm, setSearchTerm] = useState('');
  
  return (
    <div className="space-y-6">
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle>Pendaftaran Pasien</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger 
                value="new"
                className={`${
                  activeTab === "new" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Pasien Baru
              </TabsTrigger>
              <TabsTrigger 
                value="existing"
                className={`${
                  activeTab === "existing" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Pasien Terdaftar
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="new">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Nama Lengkap</label>
                    <div className="relative">
                      <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input className="pl-10 border-red-100" placeholder="Nama lengkap pasien" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Tanggal Lahir</label>
                    <div className="relative">
                      <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input type="date" className="pl-10 border-red-100" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">NIK / No. Identitas</label>
                    <div className="relative">
                      <FaIdCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input className="pl-10 border-red-100" placeholder="Nomor identitas" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Nomor Telepon</label>
                    <div className="relative">
                      <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input className="pl-10 border-red-100" placeholder="Nomor telepon" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Jenis Kelamin</label>
                    <Select>
                      <SelectTrigger className="border-red-100">
                        <SelectValue placeholder="Pilih jenis kelamin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Laki-laki</SelectItem>
                        <SelectItem value="female">Perempuan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Golongan Darah</label>
                    <Select>
                      <SelectTrigger className="border-red-100">
                        <SelectValue placeholder="Pilih golongan darah" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A">A</SelectItem>
                        <SelectItem value="B">B</SelectItem>
                        <SelectItem value="AB">AB</SelectItem>
                        <SelectItem value="O">O</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Alamat</label>
                  <Textarea className="border-red-100" placeholder="Alamat lengkap" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Riwayat Medis</label>
                  <Textarea className="border-red-100" placeholder="Riwayat penyakit, alergi obat, dll" />
                </div>
                
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                    Reset
                  </Button>
                  <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                    Daftar Pasien
                  </Button>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="existing">
              <div className="space-y-6">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input 
                    className="pl-10 border-red-100" 
                    placeholder="Cari pasien (nama, NIK, no. telepon)" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="border border-red-100 rounded-md overflow-hidden">
                  <div className="bg-gray-50 px-4 py-3 border-b border-red-100 text-sm font-medium">
                    <div className="grid grid-cols-6 gap-4">
                      <div className="col-span-2">Nama Pasien</div>
                      <div className="col-span-1">No. RM</div>
                      <div className="col-span-1">Tanggal Lahir</div>
                      <div className="col-span-1">No. Telepon</div>
                      <div className="col-span-1 text-right">Aksi</div>
                    </div>
                  </div>
                  
                  <div className="divide-y divide-red-100">
                    {[1, 2, 3].map((index) => (
                      <div key={index} className="px-4 py-3 bg-white hover:bg-red-50">
                        <div className="grid grid-cols-6 gap-4 items-center">
                          <div className="col-span-2 font-medium">Pasien {index}</div>
                          <div className="col-span-1 text-gray-600">RM-2023{index.toString().padStart(4, '0')}</div>
                          <div className="col-span-1 text-gray-600">01/0{index}/1990</div>
                          <div className="col-span-1 text-gray-600">0812345{index}789</div>
                          <div className="col-span-1 text-right">
                            <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                              Pilih
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                    <FaPlus className="mr-2" />
                    Tambah Kunjungan Baru
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientRegistration;
