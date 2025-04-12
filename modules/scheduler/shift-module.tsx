import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FaCalendarAlt, 
  FaPlus, 
  FaSearch,
  FaFilter,
  FaSun,
  FaCoffee,
  FaMoon,
  FaRegClock,
  FaUserFriends,
  FaStore,
  FaCalendarCheck,
  FaPencilAlt,
  FaTrashAlt,
  FaInfoCircle
} from 'react-icons/fa';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, addDays, subDays, startOfWeek, endOfWeek, eachDayOfInterval, isToday } from 'date-fns';
import { id } from 'date-fns/locale';

// Dummy data untuk shift
const dummyShifts = [
  {
    id: 'shift1',
    name: 'Pagi',
    color: 'green',
    startTime: '07:00',
    endTime: '15:00',
    description: 'Shift pagi untuk staff apotek',
    branches: ['Apotek Utama', 'Cabang Selatan', 'Cabang Timur'],
    staffRoles: ['Apoteker', 'Asisten Apoteker', 'Kasir']
  },
  {
    id: 'shift2',
    name: 'Siang',
    color: 'amber',
    startTime: '14:00',
    endTime: '22:00',
    description: 'Shift siang untuk staff apotek',
    branches: ['Apotek Utama', 'Cabang Selatan', 'Cabang Timur'],
    staffRoles: ['Apoteker', 'Asisten Apoteker', 'Kasir']
  },
  {
    id: 'shift3',
    name: 'Malam',
    color: 'indigo',
    startTime: '21:00',
    endTime: '08:00',
    description: 'Shift malam untuk staff apotek',
    branches: ['Apotek Utama', 'Cabang Selatan'],
    staffRoles: ['Apoteker', 'Asisten Apoteker']
  },
  {
    id: 'shift4',
    name: 'Administrasi',
    color: 'blue',
    startTime: '08:00',
    endTime: '16:00',
    description: 'Shift administrasi untuk staff back office',
    branches: ['Apotek Utama'],
    staffRoles: ['Admin', 'HR', 'Akuntan']
  }
];



// Komponen untuk menampilkan badge shift dengan warna yang sesuai
const ShiftTypeBadge = ({ name, color }: { name: string; color: string }) => {
  let colorClasses = '';
  let icon = null;
  
  switch (color) {
    case 'green':
      colorClasses = 'bg-green-50 text-green-700 border-green-200';
      icon = <FaSun className="mr-1 text-green-500" />;
      break;
    case 'amber':
      colorClasses = 'bg-amber-50 text-amber-700 border-amber-200';
      icon = <FaCoffee className="mr-1 text-amber-500" />;
      break;
    case 'indigo':
      colorClasses = 'bg-indigo-50 text-indigo-700 border-indigo-200';
      icon = <FaMoon className="mr-1 text-indigo-500" />;
      break;
    case 'blue':
      colorClasses = 'bg-blue-50 text-blue-700 border-blue-200';
      icon = <FaRegClock className="mr-1 text-blue-500" />;
      break;
    default:
      colorClasses = 'bg-gray-50 text-gray-700 border-gray-200';
      icon = <FaRegClock className="mr-1 text-gray-500" />;
  }
  
  return (
    <Badge variant="outline" className={`${colorClasses} flex items-center`}>
      {icon} {name}
    </Badge>
  );
};

const ShiftModule = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedShift, setSelectedShift] = useState<any>(null);
  const [showNewShiftDialog, setShowNewShiftDialog] = useState(false);
  
  // Filter data berdasarkan pencarian
  const filteredShifts = dummyShifts.filter(shift => {
    return (
      shift.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shift.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });
  
  // Menampilkan detail shift
  const handleViewDetail = (shift: any) => {
    setSelectedShift(shift);
    setShowDetailDialog(true);
  };

  return (
    <div className="space-y-6">
      {/* Header kartu dengan ornamen */}
      <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-100 shadow-sm overflow-hidden relative">
        <div className="absolute right-0 top-0 h-24 w-24 opacity-10">
          <FaCalendarAlt className="w-full h-full text-orange-500" />
        </div>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg text-orange-700 flex items-center">
            <FaCalendarAlt className="mr-2 text-orange-500" /> Definisi Shift
          </CardTitle>
          <CardDescription>
            Kelola semua jenis shift yang digunakan di jaringan apotek Anda
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input 
                  placeholder="Cari jenis shift..." 
                  className="pl-9 border-orange-200" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <Button 
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
              onClick={() => setShowNewShiftDialog(true)}
            >
              <FaPlus className="mr-2" /> Tambah Shift Baru
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabel daftar shift */}
      <Card className="border-orange-100 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-orange-50">
              <TableRow>
                <TableHead className="w-[120px]">Nama Shift</TableHead>
                <TableHead>Waktu</TableHead>
                <TableHead>Deskripsi</TableHead>
                <TableHead>Cabang</TableHead>
                <TableHead>Posisi Staff</TableHead>
                <TableHead className="text-right w-[100px]">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredShifts.map((shift) => (
                <TableRow key={shift.id} className="hover:bg-orange-50/50">
                  <TableCell>
                    <ShiftTypeBadge name={shift.name} color={shift.color} />
                  </TableCell>
                  <TableCell className="font-medium">
                    {shift.startTime} - {shift.endTime}
                  </TableCell>
                  <TableCell>{shift.description}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {shift.branches.map((branch, index) => (
                        <Badge 
                          key={index} 
                          variant="outline" 
                          className="bg-blue-50 text-blue-700 border-blue-200 text-xs"
                        >
                          <FaStore className="w-3 h-3 mr-1" /> {branch}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {shift.staffRoles.map((role, index) => (
                        <Badge 
                          key={index} 
                          variant="outline" 
                          className="bg-gray-50 text-gray-700 border-gray-200 text-xs"
                        >
                          <FaUserFriends className="w-3 h-3 mr-1" /> {role}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="h-8 w-8 p-0 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                        onClick={() => handleViewDetail(shift)}
                      >
                        <FaInfoCircle className="h-4 w-4" />
                        <span className="sr-only">Detail</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="h-8 w-8 p-0 text-amber-600 hover:text-amber-800 hover:bg-amber-50"
                      >
                        <FaPencilAlt className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-800 hover:bg-red-50"
                      >
                        <FaTrashAlt className="h-4 w-4" />
                        <span className="sr-only">Hapus</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredShifts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <FaSearch className="w-6 h-6 text-gray-300 mb-2" />
                      <p>Tidak ditemukan shift yang sesuai dengan pencarian</p>
                      <Button 
                        variant="link" 
                        className="mt-2 text-orange-500"
                        onClick={() => setSearchTerm('')}
                      >
                        Reset pencarian
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>



      {/* Dialog detail shift */}
      {selectedShift && (
        <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center">
                <FaCalendarCheck className="mr-2 text-orange-500" /> 
                Detail Jenis Shift
              </DialogTitle>
              <DialogDescription>
                Informasi lengkap tentang jenis shift yang dipilih
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 my-4">
              <div className="flex items-center justify-center mb-4">
                <ShiftTypeBadge name={selectedShift.name} color={selectedShift.color} />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Waktu Mulai</div>
                  <div className="font-medium">{selectedShift.startTime}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Waktu Selesai</div>
                  <div className="font-medium">{selectedShift.endTime}</div>
                </div>
              </div>
              
              <div>
                <div className="text-xs text-gray-500 mb-1">Deskripsi</div>
                <div className="p-3 bg-orange-50 border border-orange-100 rounded-md">
                  {selectedShift.description}
                </div>
              </div>
              
              <div>
                <div className="text-xs text-gray-500 mb-1">Cabang</div>
                <div className="flex flex-wrap gap-2">
                  {selectedShift.branches.map((branch: string, index: number) => (
                    <Badge 
                      key={index} 
                      variant="outline" 
                      className="bg-blue-50 text-blue-700 border-blue-200"
                    >
                      <FaStore className="mr-1" /> {branch}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div>
                <div className="text-xs text-gray-500 mb-1">Posisi Staff</div>
                <div className="flex flex-wrap gap-2">
                  {selectedShift.staffRoles.map((role: string, index: number) => (
                    <Badge 
                      key={index} 
                      variant="outline" 
                      className="bg-gray-50 text-gray-700 border-gray-200"
                    >
                      <FaUserFriends className="mr-1" /> {role}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter>
              <div className="flex space-x-2 w-full">
                <Button 
                  variant="outline" 
                  className="border-amber-200 hover:bg-amber-50 text-amber-700 flex-1"
                >
                  <FaPencilAlt className="mr-2" /> Edit
                </Button>
                <Button 
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 flex-1"
                  onClick={() => setShowDetailDialog(false)}
                >
                  Tutup
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog form shift baru */}
      <Dialog open={showNewShiftDialog} onOpenChange={setShowNewShiftDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <FaPlus className="mr-2 text-orange-500" /> 
              Tambah Jenis Shift Baru
            </DialogTitle>
            <DialogDescription>
              Isi form berikut untuk menambahkan jenis shift baru
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 my-4">
            {/* Form Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Shift <span className="text-red-500">*</span></label>
                <Input placeholder="Contoh: Pagi, Siang, Malam" className="border-orange-200" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Waktu Mulai <span className="text-red-500">*</span></label>
                <Input type="time" className="border-orange-200" defaultValue="07:00" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Waktu Selesai <span className="text-red-500">*</span></label>
                <Input type="time" className="border-orange-200" defaultValue="15:00" />
              </div>
              
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <Input placeholder="Deskripsi singkat tentang shift ini" className="border-orange-200" />
              </div>
              
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Warna <span className="text-red-500">*</span></label>
                <Select defaultValue="green">
                  <SelectTrigger className="border-orange-200">
                    <SelectValue placeholder="Pilih warna" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="green">Hijau (Pagi)</SelectItem>
                    <SelectItem value="amber">Oranye (Siang)</SelectItem>
                    <SelectItem value="indigo">Ungu (Malam)</SelectItem>
                    <SelectItem value="blue">Biru (Administrasi)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Cabang <span className="text-red-500">*</span></label>
                <Select defaultValue="all">
                  <SelectTrigger className="border-orange-200">
                    <SelectValue placeholder="Pilih cabang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Cabang</SelectItem>
                    <SelectItem value="main">Apotek Utama</SelectItem>
                    <SelectItem value="south">Cabang Selatan</SelectItem>
                    <SelectItem value="east">Cabang Timur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Posisi Staff <span className="text-red-500">*</span></label>
                <Select defaultValue="all">
                  <SelectTrigger className="border-orange-200">
                    <SelectValue placeholder="Pilih posisi staff" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Posisi</SelectItem>
                    <SelectItem value="pharmacist">Apoteker</SelectItem>
                    <SelectItem value="assistant">Asisten Apoteker</SelectItem>
                    <SelectItem value="cashier">Kasir</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <div className="flex space-x-2 w-full">
              <Button 
                variant="outline"
                className="border-orange-200 hover:bg-orange-50 text-orange-700 flex-1"
                onClick={() => setShowNewShiftDialog(false)}
              >
                Batal
              </Button>
              <Button 
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 flex-1"
                onClick={() => {
                  // Simulate form submission
                  setShowNewShiftDialog(false);
                  // Show success notification
                  alert('Shift baru berhasil ditambahkan');
                }}
              >
                <FaPlus className="mr-2" /> Tambah Shift
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Ornamen dekoratif sebagai background */}
      <div className="fixed bottom-10 right-10 z-0 opacity-[0.03] pointer-events-none">
        <svg width="300" height="300" viewBox="0 0 300 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="150" cy="150" r="145" stroke="#FB923C" strokeWidth="10" strokeDasharray="15 10" />
          <circle cx="150" cy="150" r="100" stroke="#F97316" strokeWidth="15" strokeOpacity="0.5" />
          <path d="M150 50L173.612 123.475L250 123.475L189.194 168.549L212.806 242.025L150 197.451L87.1944 242.025L110.806 168.549L50 123.475L126.388 123.475L150 50Z" fill="#F59E0B" fillOpacity="0.2"/>
        </svg>
      </div>
    </div>
  );
};

export default ShiftModule;
