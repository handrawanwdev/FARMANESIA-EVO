import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import SettingsLayout from '@/components/layouts/settings-layout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { FaUsers, FaBuilding, FaUserShield, FaCog, FaMapMarkerAlt, FaUserMd, FaPrescriptionBottleAlt, FaUserTie, FaUserCog, FaPlus, FaSearch, FaKey, FaMagic, FaEye, FaEyeSlash, FaFileInvoiceDollar } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useRouter } from 'next/router';
import { toast } from 'react-hot-toast';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import axios from 'axios';
import LoadingSpinner from '@/components/LoadingSpinner';

// Definisi interface untuk data dari API
interface SettingsData {
  businessName: string;
  logoUrl: string;
  address: string;
  phone: string;
  email: string;
  taxId: string;
  currency: string;
  language: string;
  timezone: string;
  theme: {
    primary: string;
    secondary: string;
    gradient: string;
  };
}

interface Branch {
  id: string;
  name: string;
  code: string;
  manager: string;
  status: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

export default function SettingsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [quickEmployeeData, setQuickEmployeeData] = useState({
    name: '',
    role: '',
    branch: '',
    username: '',
    password: ''
  });
  const [isAddingEmployee, setIsAddingEmployee] = useState(false);
  const [useAutoGenerate, setUseAutoGenerate] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // State untuk data dari API
  const [settingsData, setSettingsData] = useState<SettingsData | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  
  // Fetch data saat komponen dimuat
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setLoadingError(null);
      
      try {
        // Fetch pengaturan umum
        const settingsResponse = await axios.get('/api/settings');
        
        if (settingsResponse.data.success) {
          setSettingsData(settingsResponse.data.data);
        } else {
          throw new Error('Failed to fetch settings data');
        }
        
        // Fetch cabang
        const branchesResponse = await axios.get('/api/settings/branches');
        
        if (branchesResponse.data.success) {
          setBranches(branchesResponse.data.data);
        } else {
          throw new Error('Failed to fetch branches data');
        }
        
        // Fetch roles dari API roles (jika tersedia) atau gunakan data statis
        try {
          const rolesResponse = await axios.get('/api/settings/roles');
          if (rolesResponse.data.success) {
            setRoles(rolesResponse.data.data);
          }
        } catch (error) {
          // Fallback ke data statis untuk role jika endpoint belum tersedia
          setRoles([
            { id: '1', name: 'Apoteker', description: 'Pengelola obat dan resep', permissions: [] },
            { id: '2', name: 'Asisten Apoteker', description: 'Asisten pengelola obat', permissions: [] },
            { id: '3', name: 'Admin', description: 'Administrator sistem', permissions: [] },
            { id: '4', name: 'Gudang', description: 'Pengelola inventori', permissions: [] },
            { id: '5', name: 'Finance', description: 'Pengelola keuangan', permissions: [] }
          ]);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching settings data:', error);
        setLoadingError('Gagal memuat data pengaturan');
        
        // Fallback ke data statis
        setSettingsData({
          businessName: 'FARMANESIA APOTIK PUSAT',
          logoUrl: '/images/logo-pharmacy.png',
          address: 'Jl. Apoteker No. 123, Jakarta Pusat',
          phone: '+62 21 5552 8899',
          email: 'info@farmanesia.co.id',
          taxId: '09.876.543.2-123.000',
          currency: 'IDR',
          language: 'id-ID',
          timezone: 'Asia/Jakarta',
          theme: {
            primary: '#ef4444',    // Merah
            secondary: '#f97316',  // Oranye
            gradient: 'from-red-600 to-orange-500'
          }
        });
        
        setBranches([
          { id: '1', name: 'Cabang Pusat', code: 'CP-001', manager: 'Dr. Anita Wijaya', status: 'Active' },
          { id: '2', name: 'Cabang Barat', code: 'CB-002', manager: 'Hendra Wijaya', status: 'Active' },
          { id: '3', name: 'Cabang Timur', code: 'CT-003', manager: 'Sinta Dewi', status: 'Active' }
        ]);
        
        setRoles([
          { id: '1', name: 'Apoteker', description: 'Pengelola obat dan resep', permissions: [] },
          { id: '2', name: 'Asisten Apoteker', description: 'Asisten pengelola obat', permissions: [] },
          { id: '3', name: 'Admin', description: 'Administrator sistem', permissions: [] },
          { id: '4', name: 'Gudang', description: 'Pengelola inventori', permissions: [] },
          { id: '5', name: 'Finance', description: 'Pengelola keuangan', permissions: [] }
        ]);
        
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const settingsCategories = [
    {
      id: 1,
      title: 'Manajemen Karyawan',
      icon: <FaUsers className="h-8 w-8" />,
      description: 'Kelola karyawan, apoteker, dan staf',
      link: '/settings/employees',
      color: 'from-red-600 to-orange-500' // Menggunakan skema merah-oranye sesuai preferensi
    },
    {
      id: 2,
      title: 'Manajemen Cabang',
      icon: <FaBuilding className="h-8 w-8" />,
      description: 'Setup dan konfigurasi cabang apotek',
      link: '/settings/branches',
      color: 'from-red-600 to-orange-500'
    },
    {
      id: 3,
      title: 'Role & Privileges',
      icon: <FaUserShield className="h-8 w-8" />,
      description: 'Kelola peran dan akses pengguna',
      link: '/settings/roles',
      color: 'from-red-600 to-orange-500'
    },
    {
      id: 4,
      title: 'Pengaturan Umum',
      icon: <FaCog className="h-8 w-8" />,
      description: 'Konfigurasi umum aplikasi',
      link: '/settings/general',
      color: 'from-red-600 to-orange-500'
    },
    {
      id: 5,
      title: 'Manajemen Billing',
      icon: <FaFileInvoiceDollar className="h-8 w-8" />,
      description: 'Kelola langganan dan pembayaran',
      link: '/billing?tab=settings&from=settings',
      color: 'from-red-600 to-orange-500'
    }
  ];
  
  // Generate random password
  const generatePassword = (length = 10) => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      password += charset[randomIndex];
    }
    return password;
  };
  
  // Generate username from name
  const generateUsername = (name: string) => {
    if (!name) return '';
    // Ambil nama depan dan belakang
    const nameParts = name.toLowerCase().split(' ');
    let username = '';
    
    if (nameParts.length > 1) {
      // Jika ada nama belakang, gabungkan huruf pertama nama depan dengan nama belakang
      username = nameParts[0].charAt(0) + nameParts[nameParts.length - 1];
    } else {
      // Jika hanya satu kata, gunakan nama tersebut
      username = nameParts[0];
    }
    
    // Tambahkan 3 angka random
    const randomNum = Math.floor(Math.random() * 900) + 100; // 100-999
    return username + randomNum;
  };
  
  // Auto generate username dan password ketika nama berubah
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setQuickEmployeeData({...quickEmployeeData, name: newName});
    
    if (useAutoGenerate) {
      const generatedUsername = generateUsername(newName);
      const generatedPassword = generatePassword();
      setQuickEmployeeData(prev => ({
        ...prev, 
        name: newName,
        username: generatedUsername,
        password: generatedPassword
      }));
    }
  };
  
  // Toggle auto generate
  const handleAutoGenerateToggle = (checked: boolean) => {
    setUseAutoGenerate(checked);
    
    if (checked) {
      // Segera generate ketika toggle diaktifkan
      const generatedUsername = generateUsername(quickEmployeeData.name);
      const generatedPassword = generatePassword();
      setQuickEmployeeData(prev => ({
        ...prev, 
        username: generatedUsername,
        password: generatedPassword
      }));
    }
  };
  
  // Handle quick search
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/settings/search?query=${encodeURIComponent(searchQuery)}`);
    }
  };
  
  // Handle quick add employee
  const handleQuickAddEmployee = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (quickEmployeeData.name && quickEmployeeData.role && quickEmployeeData.branch && 
        quickEmployeeData.username && quickEmployeeData.password) {
        
      try {
        // Panggil API untuk menambahkan karyawan
        const response = await axios.post('/api/settings/employees', {
          name: quickEmployeeData.name,
          role: quickEmployeeData.role,
          branch: quickEmployeeData.branch,
          username: quickEmployeeData.username,
          password: quickEmployeeData.password,
          email: `${quickEmployeeData.username}@farmanesia.co.id`,
          status: 'Active',
          joinDate: new Date().toISOString().split('T')[0]
        });
        
        if (response.data.success) {
          toast.success(`Karyawan ${quickEmployeeData.name} berhasil ditambahkan!`);
          setQuickEmployeeData({ name: '', role: '', branch: '', username: '', password: '' });
          setIsAddingEmployee(false);
        } else {
          toast.error(response.data.error || 'Gagal menambahkan karyawan');
        }
      } catch (error: any) {
        console.error('Error adding employee:', error);
        toast.error(error.response?.data?.error || 'Gagal menambahkan karyawan');
      }
    } else {
      toast.error('Mohon lengkapi semua data karyawan!');
    }
  };

  // Tampilkan loading spinner saat data sedang dimuat
  if (isLoading) {
    return (
      <SettingsLayout showBackButton={true}>
        <div className="flex items-center justify-center min-h-[70vh]">
          <LoadingSpinner size="lg" text="Memuat pengaturan..." />
        </div>
      </SettingsLayout>
    );
  }

  return (
    <SettingsLayout showBackButton={true}>
      <Head>
        <title>Pengaturan Bisnis - {settingsData?.businessName || 'FARMANESIA'}</title>
        <meta name="description" content="Pengaturan dan konfigurasi bisnis apotek" />
      </Head>

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Pengaturan Bisnis</h1>
          <p className="text-gray-500">Kelola dan konfigurasi seluruh aspek bisnis apotek Anda</p>
        </div>

        {loadingError && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <p className="text-red-700 font-medium">{loadingError}</p>
            <p className="text-red-600 text-sm mt-1">Menampilkan data sementara. Beberapa pengaturan mungkin tidak tersedia.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settingsCategories.map((category) => (
            <Link href={category.link} key={category.id}>
              <Card className="hover:shadow-md transition-all cursor-pointer border-red-100 hover:border-red-200">
                <CardHeader className="pb-2">
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${category.color} text-white`}>
                      {category.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{category.title}</CardTitle>
                      <CardDescription>{category.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          {/* Informasi Bisnis */}
          <Card className="border-red-100 md:col-span-2">
            <CardHeader>
              <CardTitle>Informasi Bisnis</CardTitle>
              <CardDescription>Informasi utama bisnis Anda</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="bg-gradient-to-r from-red-600 to-orange-500 rounded-lg w-16 h-16 flex items-center justify-center text-white">
                    <FaBuilding className="h-8 w-8" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{settingsData?.businessName}</h3>
                    <p className="text-gray-500 text-sm">{settingsData?.address}</p>
                    <div className="mt-1 flex space-x-2">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100">NPWP: {settingsData?.taxId}</Badge>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{settingsData?.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Telepon</p>
                    <p className="font-medium">{settingsData?.phone}</p>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50" asChild>
                <Link href="/settings/general">
                  Edit Informasi Bisnis
                </Link>
              </Button>
            </CardFooter>
          </Card>

          {/* Quick Search */}
          <Card className="border-red-100">
            <CardHeader>
              <CardTitle>Pencarian Cepat</CardTitle>
              <CardDescription>Cari pengaturan atau karyawan</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="search">Kata Kunci</Label>
                  <div className="relative">
                    <Input 
                      id="search"
                      placeholder="Cari..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                    <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
                  </div>
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                  Cari
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {/* Manajemen Cabang */}
          <Card className="border-red-100">
            <CardHeader>
              <CardTitle>Cabang Aktif</CardTitle>
              <CardDescription>Daftar cabang yang saat ini aktif</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {branches.slice(0, 3).map((branch) => (
                  <div key={branch.id} className="flex items-center justify-between border-b border-gray-100 pb-2 last:border-0">
                    <div className="flex items-center space-x-3">
                      <FaBuilding className="text-red-500" />
                      <div>
                        <p className="font-medium">{branch.name}</p>
                        <p className="text-xs text-gray-500">Kode: {branch.code}</p>
                      </div>
                    </div>
                    {branch.status === 'Active' ? (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-100">Aktif</Badge>
                    ) : (
                      <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-100">Tidak Aktif</Badge>
                    )}
                  </div>
                ))}
                
                {branches.length === 0 && (
                  <div className="text-center py-6 text-gray-500">
                    <FaBuilding className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                    <p>Belum ada cabang yang ditambahkan</p>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50" asChild>
                <Link href="/settings/branches">
                  Lihat Semua Cabang
                </Link>
              </Button>
            </CardFooter>
          </Card>

          {/* Tambah Karyawan Cepat */}
          <Dialog open={isAddingEmployee} onOpenChange={setIsAddingEmployee}>
            <Card className="border-red-100">
              <CardHeader>
                <CardTitle>Manajemen Staf</CardTitle>
                <CardDescription>Tambah & kelola karyawan dengan cepat</CardDescription>
              </CardHeader>
              <CardContent>
                <DialogTrigger asChild>
                  <Button className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                    <FaPlus className="mr-2" /> Tambah Karyawan Baru
                  </Button>
                </DialogTrigger>
                <div className="mt-4">
                  <div className="text-sm text-gray-500 mb-2">Karyawan Terbaru</div>
                  <div className="space-y-3">
                    {/* Tampilkan 3 karyawan terbaru dari API yang akan diimplementasikan nanti */}
                    <div className="flex items-center space-x-3 border-b border-gray-100 pb-2">
                      <FaUserMd className="text-red-500" />
                      <div>
                        <p className="font-medium">Dr. Anita Wijaya</p>
                        <p className="text-xs text-gray-500">Apoteker - Cabang Pusat</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 border-b border-gray-100 pb-2">
                      <FaUserCog className="text-red-500" />
                      <div>
                        <p className="font-medium">Budi Santoso</p>
                        <p className="text-xs text-gray-500">Asisten Apoteker - Cabang Pusat</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50" asChild>
                  <Link href="/settings/employees">
                    Kelola Semua Karyawan
                  </Link>
                </Button>
              </CardFooter>
            </Card>

            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Tambah Karyawan Baru</DialogTitle>
                <DialogDescription>
                  Isi informasi dasar untuk karyawan baru.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleQuickAddEmployee} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Lengkap</Label>
                  <Input 
                    id="name"
                    placeholder="Masukkan nama lengkap"
                    value={quickEmployeeData.name}
                    onChange={handleNameChange}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="role">Pilih Role</Label>
                  <Select 
                    value={quickEmployeeData.role} 
                    onValueChange={(value) => setQuickEmployeeData({...quickEmployeeData, role: value})}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Pilih role" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.name}>
                          {role.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="branch">Pilih Cabang</Label>
                  <Select 
                    value={quickEmployeeData.branch} 
                    onValueChange={(value) => setQuickEmployeeData({...quickEmployeeData, branch: value})}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Pilih cabang" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.name}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-generate" className="text-sm font-normal">Generate username & password otomatis</Label>
                    <Switch
                      id="auto-generate"
                      checked={useAutoGenerate}
                      onCheckedChange={handleAutoGenerateToggle}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input 
                    id="username"
                    placeholder="Username login"
                    value={quickEmployeeData.username}
                    onChange={(e) => setQuickEmployeeData({...quickEmployeeData, username: e.target.value})}
                    disabled={useAutoGenerate}
                    className={useAutoGenerate ? "bg-gray-50" : ""}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input 
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Password login"
                      value={quickEmployeeData.password}
                      onChange={(e) => setQuickEmployeeData({...quickEmployeeData, password: e.target.value})}
                      disabled={useAutoGenerate}
                      className={`pr-10 ${useAutoGenerate ? "bg-gray-50" : ""}`}
                    />
                    <button 
                      type="button"
                      className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                
                <DialogFooter>
                  <Button type="submit" className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                    Simpan Karyawan
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </SettingsLayout>
  );
}
