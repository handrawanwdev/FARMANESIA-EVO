import React, { useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FaCheckCircle, FaUser, FaIdCard, FaBuilding, FaPhone, FaFileAlt, FaChartLine } from 'react-icons/fa';

interface WelcomeFormData {
  businessName: string;
  owner: string;
  phone: string;
  taxId: string;
  employeeCount: string;
  licenseNumber: string;
}

const WelcomePage: NextPage = () => {
  const router = useRouter();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("profile");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<WelcomeFormData>({
    businessName: '',
    owner: '',
    phone: '',
    taxId: '',
    employeeCount: '',
    licenseNumber: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Simulasi pengiriman data ke server
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      console.log('Welcome form data submitted:', formData);
      
      toast({
        title: "Data tersimpan!",
        description: "Informasi Anda telah berhasil disimpan.",
        variant: "default",
      });
      
      // Redirect ke dashboard
      router.push('/dashboard');
    } catch (error) {
      toast({
        title: "Gagal menyimpan data",
        description: "Terjadi kesalahan saat menyimpan data. Silakan coba lagi.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const features = [
    {
      icon: <FaFileAlt className="h-10 w-10 text-red-500" />,
      title: "Manajemen Inventaris",
      description: "Kelola stok obat dan produk dengan mudah. Terima notifikasi untuk stok rendah dan kedaluwarsa."
    },
    {
      icon: <FaChartLine className="h-10 w-10 text-red-500" />,
      title: "Analisis Bisnis",
      description: "Dapatkan wawasan tentang penjualan, tren produk, dan kinerja bisnis Anda secara real-time."
    },
    {
      icon: <FaBuilding className="h-10 w-10 text-red-500" />,
      title: "Manajemen Pembelian",
      description: "Kelola pemesanan dan pembelian dari pemasok dengan efisien dan lacak semua transaksi."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
      <Head>
        <title>Selamat Datang - FARMANESIA</title>
        <meta name="description" content="Selamat datang di FARMANESIA - Selesaikan pengaturan akun Anda" />
      </Head>

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center mb-8">
          <div className="relative w-48 h-16">
            <Image
              src="/images/farmanesia.png"
              alt="FARMANESIA Logo"
              fill
              className="object-contain"
            />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-5xl mx-auto"
        >
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h1 className="text-2xl md:text-3xl font-bold text-center mb-2 bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                Selamat Datang di FARMANESIA
              </h1>
              <p className="text-gray-600 text-center">
                Selesaikan pengaturan akun Anda untuk mulai menggunakan layanan kami
              </p>
            </div>

            <div className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8">
                  <TabsTrigger value="profile" className="text-sm">
                    <FaUser className="mr-2 h-4 w-4" /> Profil Bisnis
                  </TabsTrigger>
                  <TabsTrigger value="features" className="text-sm">
                    <FaCheckCircle className="mr-2 h-4 w-4" /> Fitur Utama
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="space-y-4">
                  <Card>
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="businessName" className="flex items-center gap-1 mb-1.5">
                            <FaBuilding className="text-red-500 h-3.5 w-3.5" /> Nama Bisnis/Apotek
                          </Label>
                          <Input
                            id="businessName"
                            name="businessName"
                            value={formData.businessName}
                            onChange={handleChange}
                            className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                            placeholder="Contoh: Apotek Sejahtera"
                            required
                          />
                        </div>

                        <div>
                          <Label htmlFor="owner" className="flex items-center gap-1 mb-1.5">
                            <FaUser className="text-red-500 h-3.5 w-3.5" /> Nama Pemilik
                          </Label>
                          <Input
                            id="owner"
                            name="owner"
                            value={formData.owner}
                            onChange={handleChange}
                            className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                            placeholder="Nama lengkap pemilik"
                            required
                          />
                        </div>

                        <div>
                          <Label htmlFor="phone" className="flex items-center gap-1 mb-1.5">
                            <FaPhone className="text-red-500 h-3.5 w-3.5" /> Telepon Bisnis
                          </Label>
                          <Input
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                            placeholder="Nomor telepon bisnis"
                          />
                        </div>

                        <div>
                          <Label htmlFor="taxId" className="flex items-center gap-1 mb-1.5">
                            <FaIdCard className="text-red-500 h-3.5 w-3.5" /> NPWP
                          </Label>
                          <Input
                            id="taxId"
                            name="taxId"
                            value={formData.taxId}
                            onChange={handleChange}
                            className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                            placeholder="Nomor NPWP (opsional)"
                          />
                        </div>

                        <div>
                          <Label htmlFor="employeeCount" className="flex items-center gap-1 mb-1.5">
                            <FaUser className="text-red-500 h-3.5 w-3.5" /> Jumlah Karyawan
                          </Label>
                          <Input
                            id="employeeCount"
                            name="employeeCount"
                            value={formData.employeeCount}
                            onChange={handleChange}
                            className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                            placeholder="Jumlah karyawan"
                          />
                        </div>

                        <div>
                          <Label htmlFor="licenseNumber" className="flex items-center gap-1 mb-1.5">
                            <FaFileAlt className="text-red-500 h-3.5 w-3.5" /> Nomor Izin
                          </Label>
                          <Input
                            id="licenseNumber"
                            name="licenseNumber"
                            value={formData.licenseNumber}
                            onChange={handleChange}
                            className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                            placeholder="Nomor SIA/SIPA (opsional)"
                          />
                        </div>
                      </div>

                      <div className="pt-4 flex justify-end">
                        <Button 
                          type="submit" 
                          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                              Menyimpan...
                            </>
                          ) : (
                            'Lanjutkan ke Dashboard'
                          )}
                        </Button>
                      </div>
                    </form>
                  </Card>

                  <div className="text-sm text-gray-500 text-center">
                    <p>Anda dapat melengkapi profil bisnis Anda nanti di halaman pengaturan</p>
                  </div>
                </TabsContent>

                <TabsContent value="features">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                      <Card key={index} className="overflow-hidden">
                        <div className="p-6">
                          <div className="flex justify-center mb-4">
                            <div className="p-3 bg-red-50 rounded-full">
                              {feature.icon}
                            </div>
                          </div>
                          <h3 className="text-lg font-semibold text-center mb-2">{feature.title}</h3>
                          <p className="text-gray-600 text-center text-sm">{feature.description}</p>
                        </div>
                      </Card>
                    ))}
                  </div>

                  <div className="pt-8 flex justify-end">
                    <Button 
                      onClick={() => setActiveTab("profile")}
                      className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                    >
                      Kembali ke Profil
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>

          <div className="text-center mt-6 text-gray-500 text-sm" suppressHydrationWarning>
            &copy; {new Date().getFullYear()} FARMANESIA - Solusi Bisnis Farmasi Anda
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default WelcomePage;
