import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FaArrowLeft, FaCheck, FaSave } from 'react-icons/fa';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useSubscriptions, SubscriptionPackage } from '@/hooks/useSubscriptions';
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

interface Module {
  id: string;
  name: string;
  description: string;
}

const CreatePackagePage: React.FC = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [modules, setModules] = useState<Module[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { createPackage } = useSubscriptions();
  
  const [formData, setFormData] = useState<Partial<SubscriptionPackage>>({
    name: '',
    description: '',
    price: 0,
    billingCycle: 'monthly',
    features: [
    
      id: module.id,
      name: module.name,
      included: false
    })),
    isPopular: false,
    maxUsers: '5',
    maxBranches: '1',
    active: true,
    createAnnualVariant: false,
    annualDiscount: '10',
    hasSetupFee: false,
    hasUserLimit: false,
    hasFreeTrialPeriod: false,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleBillingCycleChange = (value) => {
    setFormData({
      ...formData,
      billingCycle: value,
    });
  };

  const handleFeatureToggle = (value: boolean, feature: string) => {
    setFormData({
      ...formData,
      features: value
        ? [...(formData.features || []), feature]
        : (formData.features || []).filter(f => f !== feature)
    });
  };

  const calculateAnnualPrice = () => {
    const monthlyPrice = parseFloat(formData.price) || 0;
    const discount = parseFloat(formData.annualDiscount) || 0;
    const annualPrice = monthlyPrice * 12 * (1 - discount / 100);
    return annualPrice.toLocaleString('id-ID');
  };

  useEffect(() => {
    const fetchModules = async () => {
      try {
        const response = await axios.get('/api/partner-admin/modules');
        if (response.data && response.data.modules) {
          setModules(response.data.modules);
        }
      } catch (error) {
        console.error('Error fetching modules:', error);
        setError('Gagal memuat data modul. Silakan muat ulang halaman.');
      }
    };
    
    fetchModules();
  }, []);

  const handleSubmit = async () => {
    setIsLoading(true);
    
    try {
      await createSubscription(formData as SubscriptionPackage);
      toast.success('Paket berhasil dibuat!');
      router.push('/partner-admin/subscriptions');
    } catch (error) {
      console.error('Error creating package:', error);
      toast.error('Gagal membuat paket. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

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
            <h1 className="text-3xl font-bold">Buat Paket Langganan Baru</h1>
            <p className="text-gray-500 mt-1">Buat paket langganan baru untuk partner</p>
          </div>
        </div>

        <form onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}>
          <Tabs defaultValue="basic" className="w-full" onValueChange={setActiveTab}>
            <div className="mb-6">
              <TabsList className="grid grid-cols-3 w-[600px]">
                <TabsTrigger value="basic">Informasi Dasar</TabsTrigger>
                <TabsTrigger value="features">Modul & Fitur</TabsTrigger>
                <TabsTrigger value="pricing">Harga & Batasan</TabsTrigger>
              </TabsList>
            </div>

            <div className="grid gap-6">
              <TabsContent value="basic" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Informasi Paket</CardTitle>
                    <CardDescription>
                      Masukkan informasi dasar untuk paket langganan baru
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Nama Paket <span className="text-red-500">*</span></Label>
                      <Input
                        id="name"
                        name="name"
                        placeholder="e.g. Basic, Pro, Enterprise"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="description">Deskripsi Paket</Label>
                      <Textarea
                        id="description"
                        name="description"
                        placeholder="Jelaskan tentang paket ini"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows={4}
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="billingCycle">Siklus Penagihan <span className="text-red-500">*</span></Label>
                      <Select 
                        defaultValue={formData.billingCycle} 
                        onValueChange={handleBillingCycleChange}
                      >
                        <SelectTrigger id="billingCycle">
                          <SelectValue placeholder="Pilih siklus penagihan" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monthly">Bulanan</SelectItem>
                          <SelectItem value="annual">Tahunan</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="isPopular"
                        name="isPopular"
                        checked={formData.hasSetupFee === true}
                        onCheckedChange={(checked) => setFormData({...formData, isPopular: checked})}
                      />
                      <label
                        htmlFor="isPopular"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Tandai sebagai paket populer
                      </label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="active"
                        name="active"
                        checked={formData.hasUserLimit === true}
                        onCheckedChange={(checked) => setFormData({...formData, active: checked})}
                      />
                      <label
                        htmlFor="active"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Aktifkan paket
                      </label>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button 
                      variant="outline" 
                      onClick={() => router.push('/partner-admin/subscriptions')}
                    >
                      Batal
                    </Button>
                    <Button type="button" onClick={() => setActiveTab('features')}>
                      Selanjutnya
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>

              <TabsContent value="features" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Pilih Modul & Fitur</CardTitle>
                    <CardDescription>
                      Pilih modul yang akan disertakan dalam paket ini
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {modules.map((module) => (
                        <Card key={module.id} className="p-4 border">
                          <div className="flex items-start space-x-3">
                            <Checkbox
                              id={`feature-${module.id}`}
                              checked={formData.features.includes(module.id)}
                              onCheckedChange={(checked) => handleFeatureToggle(checked, module.id)}
                              className="mt-1"
                            />
                            <div>
                              <label
                                htmlFor={`feature-${module.id}`}
                                className="text-sm font-medium"
                              >
                                {module.name}
                              </label>
                              <p className="text-xs text-gray-500 mt-1">
                                {module.description}
                              </p>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button 
                      variant="outline" 
                      type="button"
                      onClick={() => setActiveTab('basic')}
                    >
                      Kembali
                    </Button>
                    <Button type="button" onClick={() => setActiveTab('pricing')}>
                      Selanjutnya
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>

              <TabsContent value="pricing" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Harga & Batasan</CardTitle>
                    <CardDescription>
                      Tentukan harga dan batasan penggunaan paket
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="price">
                        Harga Paket ({formData.billingCycle === 'monthly' ? 'per bulan' : 'per tahun'}) <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-500">Rp</span>
                        <Input
                          id="price"
                          name="price"
                          className="pl-10"
                          placeholder="Contoh: 499000"
                          value={formData.price}
                          onChange={handleInputChange}
                          type="number"
                          min="0"
                          required
                        />
                      </div>
                    </div>
                    
                    {formData.billingCycle === 'monthly' && (
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="createAnnualVariant"
                            name="createAnnualVariant"
                            checked={formData.hasFreeTrialPeriod === true}
                            onCheckedChange={(checked) => setFormData({...formData, createAnnualVariant: checked})}
                          />
                          <label
                            htmlFor="createAnnualVariant"
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            Buat juga varian tahunan dengan diskon
                          </label>
                        </div>
                        
                        {formData.createAnnualVariant && (
                          <div className="ml-6 mt-3 space-y-3">
                            <div className="grid gap-2">
                              <Label htmlFor="annualDiscount">Diskon Tahunan (%)</Label>
                              <div className="relative">
                                <Input
                                  id="annualDiscount"
                                  name="annualDiscount"
                                  className="pr-8"
                                  value={formData.annualDiscount}
                                  onChange={handleInputChange}
                                  type="number"
                                  min="0"
                                  max="100"
                                />
                                <span className="absolute right-3 top-2.5 text-gray-500">%</span>
                              </div>
                            </div>
                            
                            <div className="p-3 bg-gray-50 rounded-md">
                              <div className="text-sm">
                                <span className="font-medium">Harga Tahunan: </span>
                                <span className="text-green-600 font-semibold">
                                  Rp {calculateAnnualPrice()}
                                </span>
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                Harga sudah termasuk diskon {formData.annualDiscount}% dari total Rp {((parseFloat(formData.price) || 0) * 12).toLocaleString('id-ID')}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    <div className="grid gap-2">
                      <Label htmlFor="maxUsers">Jumlah Pengguna Maksimum <span className="text-red-500">*</span></Label>
                      <Input
                        id="maxUsers"
                        name="maxUsers"
                        placeholder="Contoh: 5"
                        value={formData.maxUsers}
                        onChange={handleInputChange}
                        type="number"
                        min="1"
                        required
                      />
                      <p className="text-xs text-gray-500">
                        Jumlah maksimum user yang dapat dibuat oleh partner
                      </p>
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="maxBranches">Jumlah Cabang Maksimum <span className="text-red-500">*</span></Label>
                      <Input
                        id="maxBranches"
                        name="maxBranches"
                        placeholder="Contoh: 3"
                        value={formData.maxBranches}
                        onChange={handleInputChange}
                        type="number"
                        min="1"
                        required
                      />
                      <p className="text-xs text-gray-500">
                        Jumlah maksimum cabang yang dapat dikelola oleh partner
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button 
                      variant="outline" 
                      type="button"
                      onClick={() => setActiveTab('features')}
                    >
                      Kembali
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Menyimpan...
                        </>
                      ) : (
                        <>
                          <FaSave className="mr-2" /> Simpan Paket
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>
            </div>
          </Tabs>
        </form>
      </div>
    </AdminLayout>
  );
};

export default CreatePackagePage;
