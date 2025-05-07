import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useSubscriptions, SubscriptionPackage } from '@/hooks/useSubscriptions';
import SubscriptionPackageCard from '@/components/subscriptions/SubscriptionPackageCard';
import { FaPlus, FaSearch } from 'react-icons/fa';
import toast from 'react-hot-toast';
import AdminLayout from '@/components/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

const SubscriptionPackagesPage: React.FC = () => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [packageToDelete, setPackageToDelete] = useState<SubscriptionPackage | null>(null);
  
  // Use our custom hook for subscription data
  const { 
    packages, 
    isLoading, 
    error, 
    refetch, 
    deletePackage: apiDeletePackage 
  } = useSubscriptions();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleCreatePackage = () => {
    router.push('/partner-admin/subscriptions/create');
  };

  const handleEditPackage = (pkg: SubscriptionPackage) => {
    router.push(`/partner-admin/subscriptions/edit/${pkg.id}`);
  };

  const confirmDeletePackage = (pkg: SubscriptionPackage) => {
    setPackageToDelete(pkg);
    setShowDeleteDialog(true);
  };

  const deletePackage = async () => {
    if (!packageToDelete) return;
    
    const success = await apiDeletePackage(packageToDelete.id);
    
    if (success) {
      toast.success(`Paket ${packageToDelete.name} berhasil dihapus`);
    }
    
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

  return (
    <AdminLayout>
      <div className="container mx-auto py-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Paket Langganan</h1>
            <p className="text-gray-500 mt-1">Kelola paket langganan untuk partner apotek</p>
          </div>
          <div className="mt-4 md:mt-0">
            <Button 
              onClick={handleCreatePackage} 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              <FaPlus className="mr-2" /> Buat Paket Baru
            </Button>
          </div>
        </div>

        <Card className="mb-6 border-red-100 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle>Filter & Pencarian</CardTitle>
            <CardDescription>Cari dan filter paket berdasarkan nama atau status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Cari paket langganan..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-red-100 focus-visible:ring-red-500"
                  />
                </div>
              </div>
              <div>
                <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid grid-cols-5 w-full">
                    <TabsTrigger value="all" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                      Semua
                    </TabsTrigger>
                    <TabsTrigger value="active" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                      Aktif
                    </TabsTrigger>
                    <TabsTrigger value="inactive" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                      Nonaktif
                    </TabsTrigger>
                    <TabsTrigger value="monthly" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                      Bulanan
                    </TabsTrigger>
                    <TabsTrigger value="annual" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                      Tahunan
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Integration with Credit Rating System */}
        <Card className="mb-6 border-red-100 shadow-sm bg-gradient-to-r from-red-50 to-orange-50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-red-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              Persyaratan Skor Kredit
            </CardTitle>
            <CardDescription>Beberapa paket memiliki persyaratan skor kredit minimum untuk apotek</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Untuk paket yang memiliki persyaratan skor kredit, apotek partner harus memenuhi skor minimum tersebut sebelum
              dapat berlanggan. Sistem akan otomatis melakukan pengecekan kredit saat apotek mencoba untuk berlangganan.
            </p>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-red-100 shadow-sm">
                <CardHeader>
                  <Skeleton className="h-6 w-32 mb-2" />
                  <Skeleton className="h-4 w-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-10 w-24 mb-4" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card className="border-red-100 shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center py-10">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Terjadi Kesalahan</h3>
                <p className="text-gray-500 mb-6">{error}</p>
                <Button 
                  onClick={() => refetch()} 
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                >
                  Coba Lagi
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : filteredPackages.length === 0 ? (
          <Card className="border-red-100 shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center py-10">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-orange-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak Ada Paket Langganan</h3>
                <p className="text-gray-500 mb-6">Tidak ada paket langganan yang sesuai dengan filter pencarian.</p>
                <Button 
                  onClick={() => {
                    setSearchTerm('');
                    setActiveTab('all');
                  }} 
                  variant="outline" 
                  className="border-red-200 text-red-600 hover:bg-red-50 mr-2"
                >
                  Reset Filter
                </Button>
                <Button 
                  onClick={handleCreatePackage} 
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                >
                  Buat Paket Baru
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages.map((pkg) => (
              <SubscriptionPackageCard
                key={pkg.id}
                package={pkg}
                onEdit={handleEditPackage}
                onDelete={confirmDeletePackage}
              />
            ))}
          </div>
        )}

        <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Konfirmasi Hapus Paket</DialogTitle>
              <DialogDescription>
                Apakah Anda yakin ingin menghapus paket langganan ini? Tindakan ini tidak dapat dibatalkan.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              {packageToDelete && (
                <div className="bg-red-50 p-4 rounded-md">
                  <p className="font-medium text-red-800 mb-1">{packageToDelete.name}</p>
                  <p className="text-sm text-red-600">{packageToDelete.description}</p>
                  <p className="text-sm text-red-600 mt-1">{formatPrice(packageToDelete.price)} / {packageToDelete.billingCycle === 'monthly' ? 'bulan' : 'tahun'}</p>
                </div>
              )}
            </div>
            <DialogFooter className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setShowDeleteDialog(false)}
                className="border-red-200 text-gray-700 hover:bg-gray-50"
              >
                Batal
              </Button>
              <Button 
                onClick={deletePackage} 
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              >
                Hapus Paket
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default SubscriptionPackagesPage;
