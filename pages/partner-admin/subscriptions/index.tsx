import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FaEdit, FaTrash, FaPlus, FaCheck, FaTimes, FaSearch } from 'react-icons/fa';
import toast from 'react-hot-toast';
import AdminLayout from '@/components/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Dummy data untuk paket langganan
const MOCK_SUBSCRIPTION_PACKAGES = [
  {
    id: '1',
    name: 'Basic',
    description: 'Paket dasar untuk apotek kecil',
    price: 499000,
    billingCycle: 'monthly',
    features: [
      { id: '1', name: 'Manajemen Kasir', included: true },
      { id: '2', name: 'Manajemen Persediaan', included: true },
      { id: '3', name: 'Laporan Keuangan Basic', included: true },
      { id: '4', name: 'Manajemen Karyawan', included: false },
      { id: '5', name: 'Modul Pembelian', included: false },
      { id: '6', name: 'Modul Resep', included: false },
      { id: '7', name: 'Analisis Bisnis', included: false },
      { id: '8', name: 'Integrasi e-Commerce', included: false },
    ],
    isPopular: false,
    maxUsers: 3,
    maxBranches: 1,
    active: true,
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Pro',
    description: 'Paket untuk apotek menengah dengan fitur tambahan',
    price: 899000,
    billingCycle: 'monthly',
    features: [
      { id: '1', name: 'Manajemen Kasir', included: true },
      { id: '2', name: 'Manajemen Persediaan', included: true },
      { id: '3', name: 'Laporan Keuangan Basic', included: true },
      { id: '4', name: 'Manajemen Karyawan', included: true },
      { id: '5', name: 'Modul Pembelian', included: true },
      { id: '6', name: 'Modul Resep', included: true },
      { id: '7', name: 'Analisis Bisnis', included: false },
      { id: '8', name: 'Integrasi e-Commerce', included: false },
    ],
    isPopular: true,
    maxUsers: 10,
    maxBranches: 3,
    active: true,
    createdAt: '2025-01-05T00:00:00Z',
  },
  {
    id: '3',
    name: 'Enterprise',
    description: 'Paket lengkap untuk jaringan apotek',
    price: 1999000,
    billingCycle: 'monthly',
    features: [
      { id: '1', name: 'Manajemen Kasir', included: true },
      { id: '2', name: 'Manajemen Persediaan', included: true },
      { id: '3', name: 'Laporan Keuangan Basic', included: true },
      { id: '4', name: 'Manajemen Karyawan', included: true },
      { id: '5', name: 'Modul Pembelian', included: true },
      { id: '6', name: 'Modul Resep', included: true },
      { id: '7', name: 'Analisis Bisnis', included: true },
      { id: '8', name: 'Integrasi e-Commerce', included: true },
    ],
    isPopular: false,
    maxUsers: 50,
    maxBranches: 10,
    active: true,
    createdAt: '2025-01-10T00:00:00Z',
  },
  {
    id: '4',
    name: 'Basic Annual',
    description: 'Paket dasar dengan pembayaran tahunan, hemat 10%',
    price: 5390000,
    billingCycle: 'annual',
    features: [
      { id: '1', name: 'Manajemen Kasir', included: true },
      { id: '2', name: 'Manajemen Persediaan', included: true },
      { id: '3', name: 'Laporan Keuangan Basic', included: true },
      { id: '4', name: 'Manajemen Karyawan', included: false },
      { id: '5', name: 'Modul Pembelian', included: false },
      { id: '6', name: 'Modul Resep', included: false },
      { id: '7', name: 'Analisis Bisnis', included: false },
      { id: '8', name: 'Integrasi e-Commerce', included: false },
    ],
    isPopular: false,
    maxUsers: 3,
    maxBranches: 1,
    active: true,
    createdAt: '2025-02-01T00:00:00Z',
  },
];

// Dummy data untuk modul
const AVAILABLE_MODULES = [
  { id: '1', name: 'Manajemen Kasir', description: 'Modul untuk transaksi kasir dan pembayaran' },
  { id: '2', name: 'Manajemen Persediaan', description: 'Modul untuk mengelola stok barang apotek' },
  { id: '3', name: 'Laporan Keuangan Basic', description: 'Laporan keuangan dasar untuk apotek' },
  { id: '4', name: 'Manajemen Karyawan', description: 'Modul untuk mengelola karyawan dan shift' },
  { id: '5', name: 'Modul Pembelian', description: 'Modul untuk manajemen order dan pembelian' },
  { id: '6', name: 'Modul Resep', description: 'Modul untuk mengelola resep dokter' },
  { id: '7', name: 'Analisis Bisnis', description: 'Analisis dan dashboard bisnis advanced' },
  { id: '8', name: 'Integrasi e-Commerce', description: 'Integrasi dengan platform e-commerce' },
];

const SubscriptionPackagesPage = () => {
  const router = useRouter();
  const [packages, setPackages] = useState(MOCK_SUBSCRIPTION_PACKAGES);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [packageToDelete, setPackageToDelete] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [modules, setModules] = useState(AVAILABLE_MODULES);

  useEffect(() => {
    // Simulasi loading data
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  }, []);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleCreatePackage = () => {
    router.push('/partner-admin/subscriptions/create');
  };

  const handleEditPackage = (id) => {
    router.push(`/partner-admin/subscriptions/edit/${id}`);
  };

  const confirmDeletePackage = (pkg) => {
    setPackageToDelete(pkg);
    setShowDeleteDialog(true);
  };

  const deletePackage = () => {
    // Simulasi penghapusan paket
    const updatedPackages = packages.filter(pkg => pkg.id !== packageToDelete.id);
    setPackages(updatedPackages);
    toast.success(`Paket ${packageToDelete.name} berhasil dihapus`);
    setShowDeleteDialog(false);
    setPackageToDelete(null);
  };

  const filteredPackages = packages.filter(pkg => {
    const matchesSearch = 
      pkg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'active') return matchesSearch && pkg.active;
    if (activeTab === 'inactive') return matchesSearch && !pkg.active;
    if (activeTab === 'monthly') return matchesSearch && pkg.billingCycle === 'monthly';
    if (activeTab === 'annual') return matchesSearch && pkg.billingCycle === 'annual';
    
    return matchesSearch;
  });

  const handleManageModules = () => {
    router.push('/partner-admin/subscriptions/modules');
  };

  return (
    <AdminLayout>
      <div className="container mx-auto py-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Manajemen Paket Langganan</h1>
            <p className="text-gray-500 mt-1">Kelola paket langganan dan modul yang tersedia</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleManageModules} variant="outline">
              Kelola Modul
            </Button>
            <Button onClick={handleCreatePackage}>
              <FaPlus className="mr-2" /> Tambah Paket Baru
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Paket Langganan</CardTitle>
                  <CardDescription>
                    Daftar semua paket langganan yang tersedia untuk partner
                  </CardDescription>
                </div>
                <div className="relative w-64">
                  <FaSearch className="absolute left-3 top-3 text-gray-400" />
                  <Input
                    placeholder="Cari paket..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
                <div className="px-6">
                  <TabsList className="grid grid-cols-5 w-[600px]">
                    <TabsTrigger value="all">Semua</TabsTrigger>
                    <TabsTrigger value="active">Aktif</TabsTrigger>
                    <TabsTrigger value="inactive">Tidak Aktif</TabsTrigger>
                    <TabsTrigger value="monthly">Bulanan</TabsTrigger>
                    <TabsTrigger value="annual">Tahunan</TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="all" className="m-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nama Paket</TableHead>
                        <TableHead>Harga</TableHead>
                        <TableHead>Durasi</TableHead>
                        <TableHead>Jumlah Modul</TableHead>
                        <TableHead>Max. User</TableHead>
                        <TableHead>Max. Cabang</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        Array(4)
                          .fill(0)
                          .map((_, index) => (
                            <TableRow key={index}>
                              <TableCell>
                                <Skeleton className="h-6 w-[200px]" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-6 w-[100px]" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-6 w-[80px]" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-6 w-[40px]" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-6 w-[40px]" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-6 w-[40px]" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-6 w-[60px]" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-6 w-[80px]" />
                              </TableCell>
                            </TableRow>
                          ))
                      ) : filteredPackages.length > 0 ? (
                        filteredPackages.map((pkg) => (
                          <TableRow key={pkg.id}>
                            <TableCell className="font-medium">
                              <div className="flex flex-col">
                                {pkg.name}
                                {pkg.isPopular && (
                                  <Badge className="mt-1 w-fit bg-amber-500">
                                    Populer
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{formatPrice(pkg.price)}</TableCell>
                            <TableCell>
                              {pkg.billingCycle === 'monthly' ? 'Bulanan' : 'Tahunan'}
                            </TableCell>
                            <TableCell>
                              {pkg.features.filter(f => f.included).length} / {pkg.features.length}
                            </TableCell>
                            <TableCell>{pkg.maxUsers}</TableCell>
                            <TableCell>{pkg.maxBranches}</TableCell>
                            <TableCell>
                              <Badge
                                className={
                                  pkg.active
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }
                              >
                                {pkg.active ? 'Aktif' : 'Tidak Aktif'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Buka menu</span>
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      className="h-4 w-4"
                                    >
                                      <circle cx="12" cy="12" r="1" />
                                      <circle cx="12" cy="5" r="1" />
                                      <circle cx="12" cy="19" r="1" />
                                    </svg>
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => handleEditPackage(pkg.id)}>
                                    <FaEdit className="mr-2" /> Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    className="text-red-600"
                                    onClick={() => confirmDeletePackage(pkg)}
                                  >
                                    <FaTrash className="mr-2" /> Hapus
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-4">
                            Tidak ada paket yang ditemukan
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TabsContent>

                {/* Tabs lainnya menggunakan konten yang sama */}
                <TabsContent value="active" className="m-0">
                  {/* Konten sama dengan tab "all" */}
                  <Table>{/* ... */}</Table>
                </TabsContent>
                <TabsContent value="inactive" className="m-0">
                  {/* Konten sama dengan tab "all" */}
                  <Table>{/* ... */}</Table>
                </TabsContent>
                <TabsContent value="monthly" className="m-0">
                  {/* Konten sama dengan tab "all" */}
                  <Table>{/* ... */}</Table>
                </TabsContent>
                <TabsContent value="annual" className="m-0">
                  {/* Konten sama dengan tab "all" */}
                  <Table>{/* ... */}</Table>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Perbandingan Fitur Paket</CardTitle>
                <CardDescription>
                  Fitur yang tersedia pada setiap paket langganan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Fitur</th>
                        {packages
                          .filter(pkg => pkg.active && pkg.billingCycle === 'monthly')
                          .map(pkg => (
                            <th key={pkg.id} className="text-center py-3 px-4">
                              <div className="font-semibold">{pkg.name}</div>
                              <div className="text-sm text-gray-500">{formatPrice(pkg.price)}/bulan</div>
                            </th>
                          ))}
                      </tr>
                    </thead>
                    <tbody>
                      {modules.map(module => (
                        <tr key={module.id} className="border-b">
                          <td className="text-left py-3 px-4">{module.name}</td>
                          {packages
                            .filter(pkg => pkg.active && pkg.billingCycle === 'monthly')
                            .map(pkg => {
                              const feature = pkg.features.find(f => f.id === module.id);
                              return (
                                <td key={pkg.id} className="text-center py-3 px-4">
                                  {feature?.included ? (
                                    <FaCheck className="inline text-green-500" />
                                  ) : (
                                    <FaTimes className="inline text-red-500" />
                                  )}
                                </td>
                              );
                            })}
                        </tr>
                      ))}
                      <tr className="border-b">
                        <td className="text-left py-3 px-4 font-medium">Max User</td>
                        {packages
                          .filter(pkg => pkg.active && pkg.billingCycle === 'monthly')
                          .map(pkg => (
                            <td key={pkg.id} className="text-center py-3 px-4">
                              {pkg.maxUsers}
                            </td>
                          ))}
                      </tr>
                      <tr className="border-b">
                        <td className="text-left py-3 px-4 font-medium">Max Cabang</td>
                        {packages
                          .filter(pkg => pkg.active && pkg.billingCycle === 'monthly')
                          .map(pkg => (
                            <td key={pkg.id} className="text-center py-3 px-4">
                              {pkg.maxBranches}
                            </td>
                          ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Statistik Penggunaan Paket</CardTitle>
                <CardDescription>
                  Jumlah partner yang menggunakan setiap paket
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {packages
                    .filter(pkg => pkg.active)
                    .map(pkg => {
                      // Simulasi penggunaan paket
                      const usage = Math.floor(Math.random() * 100) + 1;
                      return (
                        <div key={pkg.id} className="space-y-2">
                          <div className="flex justify-between">
                            <span className="font-medium">{pkg.name}</span>
                            <span className="text-gray-500">{usage} partner</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                              className="bg-blue-600 h-2.5 rounded-full"
                              style={{ width: `${(usage / 100) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Dialog konfirmasi hapus */}
      {showDeleteDialog && (
        <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Konfirmasi Hapus</DialogTitle>
              <DialogDescription>
                Apakah Anda yakin ingin menghapus paket "{packageToDelete?.name}"? Tindakan ini tidak dapat dibatalkan.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex space-x-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowDeleteDialog(false)}
              >
                Batal
              </Button>
              <Button
                variant="destructive"
                onClick={deletePackage}
              >
                Hapus
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </AdminLayout>
  );
};

export default SubscriptionPackagesPage;
