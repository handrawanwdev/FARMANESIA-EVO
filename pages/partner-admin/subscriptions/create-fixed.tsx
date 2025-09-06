import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FaArrowLeft, FaSave, FaCheck, FaTimes } from 'react-icons/fa';
import toast from 'react-hot-toast';
import axios from 'axios';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { SubscriptionPackage, SubscriptionFeature } from '@/hooks/useSubscriptions';

interface Module {
  id: string;
  name: string;
  description: string;
}

const CreatePackagePage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [error, setError] = useState<string | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  
  const [formData, setFormData] = useState<Partial<SubscriptionPackage>>({
    name: '',
    description: '',
    price: 0,
    billingCycle: 'monthly',
    features: [],
    isPopular: false,
    maxUsers: 5,
    maxBranches: 1,
    active: true,
    creditScoreThreshold: 0,
    trialDays: 14,
  });

  useEffect(() => {
    setIsLoading(false);
    fetchModules();
  }, []);

  useEffect(() => {
    if (id) {
      fetchPackageData();
    }
  }, [id]);

  const fetchPackageData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`/api/partner-admin/subscriptions/${id}`);
      
      if (response.data.success) {
        setFormData(response.data.data);
      } else {
        throw new Error(response.data.error || 'Failed to fetch subscription package');
      }
    } catch (err) {
      console.error('Error fetching subscription package:', err);
      setError('Terjadi kesalahan saat mengambil data paket langganan');
      toast.error('Gagal memuat data paket langganan');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchModules = async () => {
    try {
      const response = await axios.get('/api/partner-admin/modules');
      
      if (response.data.success) {
        setModules(response.data.data);
      } else {
        throw new Error(response.data.error || 'Failed to fetch modules');
      }
    } catch (err) {
      console.error('Error fetching modules:', err);
      // Use mock data as fallback
      setModules([
        { id: '1', name: 'Manajemen Kasir', description: 'Modul untuk transaksi kasir dan pembayaran' },
        { id: '2', name: 'Manajemen Persediaan', description: 'Modul untuk mengelola stok barang apotek' },
        { id: '3', name: 'Laporan Keuangan Basic', description: 'Laporan keuangan dasar untuk apotek' },
        { id: '4', name: 'Manajemen Karyawan', description: 'Modul untuk mengelola karyawan dan shift' },
        { id: '5', name: 'Modul Pembelian', description: 'Modul untuk manajemen order dan pembelian' },
        { id: '6', name: 'Modul Resep', description: 'Modul untuk mengelola resep dokter' },
        { id: '7', name: 'Analisis Bisnis', description: 'Analisis dan dashboard bisnis advanced' },
        { id: '8', name: 'Integrasi e-Commerce', description: 'Integrasi dengan platform e-commerce' },
        { id: '9', name: 'Manajemen Loyalty Program', description: 'Modul untuk loyalty dan membership' },
        { id: '10', name: 'Sistem Pelaporan BPOM', description: 'Integrasi dengan sistem pelaporan BPOM' },
        { id: '11', name: 'Akuntansi Advanced', description: 'Fitur akuntansi lanjutan dan pajak' },
        { id: '12', name: 'Business Intelligence', description: 'Dashboard dan analitik tingkat lanjut' },
      ]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    setFormData({
      ...formData,
      [name]: type === 'number' ? parseFloat(value) : value,
    });
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData({
      ...formData,
      [name]: checked,
    });
  };

  const handleBillingCycleChange = (value: string) => {
    setFormData({
      ...formData,
      billingCycle: value as 'monthly' | 'quarterly' | 'annual',
    });
  };

  const handleFeatureToggle = (moduleId: string, checked: boolean) => {
    const updatedFeatures = formData.features ? [...formData.features] : [];
    
    const featureIndex = updatedFeatures.findIndex(f => f.id === moduleId);
    
    if (featureIndex >= 0) {
      updatedFeatures[featureIndex] = {
        ...updatedFeatures[featureIndex],
        included: checked,
      };
    } else {
      const module = modules.find(m => m.id === moduleId);
      if (module) {
        updatedFeatures.push({
          id: moduleId,
          name: module.name,
          included: checked,
        });
      }
    }
    
    setFormData({
      ...formData,
      features: updatedFeatures,
    });
  };

  const isFeatureIncluded = (moduleId: string): boolean => {
    if (!formData.features) return false;
    
    const feature = formData.features.find(f => f.id === moduleId);
    return feature ? feature.included : false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // Validasi
      if (!formData.name?.trim()) {
        throw new Error('Nama paket wajib diisi');
      }
      
      if (!formData.price || isNaN(Number(formData.price))) {
        throw new Error('Harga harus berupa angka');
      }

      if (!formData.maxUsers || isNaN(Number(formData.maxUsers))) {
        throw new Error('Jumlah pengguna maksimum harus berupa angka');
      }

      if (!formData.maxBranches || isNaN(Number(formData.maxBranches))) {
        throw new Error('Jumlah cabang maksimum harus berupa angka');
      }

      const response = await axios.put(`/api/partner-admin/subscriptions/${id}`, formData);
      
      if (response.data.success) {
        toast.success('Paket berhasil diperbarui!');
        router.push('/partner-admin/subscriptions');
      } else {
        throw new Error(response.data.error || 'Failed to update subscription package');
      }
    } catch (err) {
      console.error('Error updating subscription package:', err);
      toast.error(err.message || 'Terjadi kesalahan saat memperbarui paket');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="container mx-auto py-6">
          <div className="flex items-center mb-6">
            <Button 
              variant="ghost" 
              className="mr-4"
              onClick={() => router.push('/partner-admin/subscriptions')}
            >
              <FaArrowLeft className="mr-2" /> Kembali
            </Button>
            <div>
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-48 mt-1" />
            </div>
          </div>
          
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-full" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            </CardContent>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="container mx-auto py-6">
          <div className="flex items-center mb-6">
            <Button 
              variant="ghost" 
              className="mr-4"
              onClick={() => router.push('/partner-admin/subscriptions')}
            >
              <FaArrowLeft className="mr-2" /> Kembali
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Edit Paket Langganan</h1>
              <p className="text-gray-500 mt-1">Edit paket langganan yang sudah ada</p>
            </div>
          </div>
          
          <Card className="border-red-100">
            <CardContent className="pt-6">
              <div className="text-center py-10">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Terjadi Kesalahan</h3>
                <p className="text-gray-500 mb-6">{error}</p>
                <Button 
                  onClick={() => fetchPackageData()} 
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                >
                  Coba Lagi
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="container mx-auto py-6">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            className="mr-4"
            onClick={() => router.push('/partner-admin/subscriptions')}
          >
            <FaArrowLeft className="mr-2" /> Kembali
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Edit Paket Langganan</h1>
            <p className="text-gray-500 mt-1">Edit paket langganan: {formData.name}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <Tabs defaultValue="basic" className="w-full" onValueChange={setActiveTab}>
            <div className="mb-6">
              <TabsList className="grid grid-cols-3 w-[600px]">
                <TabsTrigger 
                  value="basic"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                >
                  Informasi Dasar
                </TabsTrigger>
                <TabsTrigger 
                  value="features"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                >
                  Modul & Fitur
                </TabsTrigger>
                <TabsTrigger 
                  value="pricing"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                >
                  Harga & Batasan
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="grid gap-6">
              <TabsContent value="basic" className="space-y-6">
                <Card className="border-red-100 shadow-sm">
                  <CardHeader>
                    <CardTitle>Informasi Paket</CardTitle>
                    <CardDescription>
                      Edit informasi dasar untuk paket langganan
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Nama Paket <span className="text-red-500">*</span></Label>
                      <Input
                        id="name"
                        name="name"
                        placeholder="e.g. Basic, Pro, Enterprise"
                        value={formData.name || ''}
                        onChange={handleInputChange}
                        className="border-red-100 focus-visible:ring-red-500"
                        required
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="description">Deskripsi Paket</Label>
                      <Textarea
                        id="description"
                        name="description"
                        placeholder="Jelaskan tentang paket ini"
                        value={formData.description || ''}
                        onChange={handleInputChange}
                        className="border-red-100 focus-visible:ring-red-500"
                        rows={4}
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="billingCycle">Siklus Penagihan <span className="text-red-500">*</span></Label>
                      <Select 
                        defaultValue={formData.billingCycle} 
                        onValueChange={handleBillingCycleChange}
                      >
                        <SelectTrigger id="billingCycle" className="border-red-100 focus-visible:ring-red-500">
                          <SelectValue placeholder="Pilih siklus penagihan" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monthly">Bulanan</SelectItem>
                          <SelectItem value="quarterly">Per 3 Bulan</SelectItem>
                          <SelectItem value="annual">Tahunan</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="isPopular"
                        checked={formData.isPopular || false}
                        onCheckedChange={(checked) => handleSwitchChange('isPopular', checked)}
                      />
                      <Label htmlFor="isPopular">Tandai sebagai paket populer</Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="active"
                        checked={formData.active || false}
                        onCheckedChange={(checked) => handleSwitchChange('active', checked)}
                      />
                      <Label htmlFor="active">Paket aktif dan dapat dipilih oleh pelanggan</Label>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="features" className="space-y-6">
                <Card className="border-red-100 shadow-sm">
                  <CardHeader>
                    <CardTitle>Modul & Fitur</CardTitle>
                    <CardDescription>
                      Pilih modul dan fitur yang termasuk dalam paket langganan ini
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4">
                      {modules.map((module) => (
                        <div key={module.id} className="flex items-start space-x-3 p-3 rounded-md border border-gray-100 hover:bg-gray-50">
                          <Checkbox
                            id={`module-${module.id}`}
                            checked={isFeatureIncluded(module.id)}
                            onCheckedChange={(checked) => handleFeatureToggle(module.id, !!checked)}
                            className="mt-1 data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
                          />
                          <div>
                            <Label
                              htmlFor={`module-${module.id}`}
                              className="font-medium"
                            >
                              {module.name}
                            </Label>
                            <p className="text-sm text-gray-500">{module.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="pricing" className="space-y-6">
                <Card className="border-red-100 shadow-sm">
                  <CardHeader>
                    <CardTitle>Harga & Batasan</CardTitle>
                    <CardDescription>
                      Tentukan harga dan batasan untuk paket langganan ini
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="price">Harga (Rp) <span className="text-red-500">*</span></Label>
                      <Input
                        id="price"
                        name="price"
                        type="number"
                        placeholder="e.g. 499000"
                        value={formData.price || ''}
                        onChange={handleInputChange}
                        className="border-red-100 focus-visible:ring-red-500"
                        required
                      />
                      <p className="text-sm text-gray-500">
                        Harga per {formData.billingCycle === 'monthly' ? 'bulan' : formData.billingCycle === 'quarterly' ? '3 bulan' : 'tahun'}
                      </p>
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="trialDays">Masa Uji Coba (hari)</Label>
                      <Input
                        id="trialDays"
                        name="trialDays"
                        type="number"
                        placeholder="e.g. 14"
                        value={formData.trialDays || ''}
                        onChange={handleInputChange}
                        className="border-red-100 focus-visible:ring-red-500"
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="maxUsers">Jumlah Pengguna Maksimum <span className="text-red-500">*</span></Label>
                      <Input
                        id="maxUsers"
                        name="maxUsers"
                        type="number"
                        placeholder="e.g. 5"
                        value={formData.maxUsers || ''}
                        onChange={handleInputChange}
                        className="border-red-100 focus-visible:ring-red-500"
                        required
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="maxBranches">Jumlah Cabang Maksimum <span className="text-red-500">*</span></Label>
                      <Input
                        id="maxBranches"
                        name="maxBranches"
                        type="number"
                        placeholder="e.g. 1"
                        value={formData.maxBranches || ''}
                        onChange={handleInputChange}
                        className="border-red-100 focus-visible:ring-red-500"
                        required
                      />
                    </div>
                    
                    {/* Integrasi dengan Credit Rating System */}
                    <div className="p-4 bg-red-50 rounded-md">
                      <h4 className="font-medium text-red-800 mb-2 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        Persyaratan Skor Kredit
                      </h4>
                      <p className="text-sm text-red-600 mb-3">
                        Atur skor kredit minimum yang diperlukan untuk berlangganan paket ini. 
                        Set ke 0 jika tidak memerlukan persyaratan skor.
                      </p>
                      
                      <div className="grid gap-2">
                        <Label htmlFor="creditScoreThreshold">Skor Kredit Minimum</Label>
                        <Input
                          id="creditScoreThreshold"
                          name="creditScoreThreshold"
                          type="number"
                          placeholder="e.g. 70"
                          value={formData.creditScoreThreshold || 0}
                          onChange={handleInputChange}
                          className="border-red-200 bg-white focus-visible:ring-red-500"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </div>

            <div className="mt-6 flex justify-end">
              <Button
                type="button"
                variant="outline"
                className="mr-2 border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => router.push('/partner-admin/subscriptions')}
              >
                <FaTimes className="mr-2" /> Batal
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <FaSave className="mr-2" /> Simpan Perubahan
                  </>
                )}
              </Button>
            </div>
          </Tabs>
        </form>
      </div>
    </AdminLayout>
  );
};

export default CreatePackagePage;
