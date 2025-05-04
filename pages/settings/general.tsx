import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import SettingsLayout from '@/components/layouts/settings-layout';
import { useRouter } from 'next/router';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FaBuilding, FaSave, FaMapMarkerAlt, FaPhone, FaGlobe, FaEnvelope, FaIdCard, FaCog } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '@/components/LoadingSpinner';

// Business settings interface
interface BusinessSettings {
  id?: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  taxId?: string;
  logo?: string;
  currency: string;
  language: string;
  timezone: string;
  theme: string;
  tenantId?: string;
}

// Default settings
const defaultSettings: BusinessSettings = {
  name: 'Apotek Farmanesia',
  address: 'Jalan Sudirman No. 123, Jakarta Pusat',
  phone: '021-5551234',
  email: 'info@farmanesia.co.id',
  website: 'www.farmanesia.co.id',
  taxId: '123.456.789.0-123.000',
  currency: 'IDR',
  language: 'id',
  timezone: 'Asia/Jakarta',
  theme: 'red-orange',
};

// List of available timezones in Indonesia
const timezones = [
  { value: 'Asia/Jakarta', label: 'WIB - Waktu Indonesia Barat (GMT+7)' },
  { value: 'Asia/Makassar', label: 'WITA - Waktu Indonesia Tengah (GMT+8)' },
  { value: 'Asia/Jayapura', label: 'WIT - Waktu Indonesia Timur (GMT+9)' },
];

// List of available currencies
const currencies = [
  { value: 'IDR', label: 'Rupiah (Rp)' },
  { value: 'USD', label: 'US Dollar ($)' },
  { value: 'SGD', label: 'Singapore Dollar (S$)' },
  { value: 'MYR', label: 'Malaysian Ringgit (RM)' },
];

// List of available languages
const languages = [
  { value: 'id', label: 'Bahasa Indonesia' },
  { value: 'en', label: 'English' },
];

// List of available themes
const themes = [
  { value: 'red-orange', label: 'Merah-Oranye (Default)' },
  { value: 'blue', label: 'Biru' },
  { value: 'green', label: 'Hijau' },
  { value: 'purple', label: 'Ungu' },
];

export default function GeneralSettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<BusinessSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadingError, setLoadingError] = useState<string | null>(null);

  // Load settings from API
  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      setLoadingError(null);
      
      try {
        const response = await axios.get('/api/settings', {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        if (response.data.success) {
          setSettings(response.data.data);
        } else {
          throw new Error('Failed to fetch settings data');
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
        setLoadingError('Gagal memuat pengaturan bisnis');
        // Keep using default settings
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchSettings();
  }, []);

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle select changes
  const handleSelectChange = (name: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Save settings to API
  const handleSave = async () => {
    if (!settings.name || !settings.address || !settings.phone || !settings.email) {
      toast.error('Mohon lengkapi informasi bisnis yang diperlukan');
      return;
    }
    
    setIsSaving(true);
    
    try {
      const response = await axios.put('/api/settings', settings, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (response.data.success) {
        toast.success('Pengaturan bisnis berhasil disimpan');
      } else {
        throw new Error(response.data.error || 'Failed to save settings');
      }
    } catch (error: any) {
      console.error('Error saving settings:', error);
      toast.error(error.response?.data?.error || 'Gagal menyimpan pengaturan bisnis');
    } finally {
      setIsSaving(false);
    }
  };

  // Render loading state
  if (isLoading) {
    return (
      <SettingsLayout>
        <div className="flex items-center justify-center min-h-[70vh]">
          <LoadingSpinner size="lg" text="Memuat pengaturan bisnis..." />
        </div>
      </SettingsLayout>
    );
  }

  return (
    <SettingsLayout>
      <Head>
        <title>Pengaturan Umum | FARMANESIA-EVO</title>
      </Head>
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Pengaturan Umum</h1>
            <p className="text-gray-600">Kelola informasi dan preferensi bisnis Anda</p>
          </div>
          
          <Button 
            onClick={handleSave}
            disabled={isSaving}
            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
          >
            {isSaving ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Menyimpan...
              </>
            ) : (
              <>
                <FaSave className="mr-2" /> Simpan Pengaturan
              </>
            )}
          </Button>
        </div>
        
        {loadingError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <p>{loadingError}</p>
            <p className="text-sm">Menggunakan pengaturan default.</p>
          </div>
        )}
        
        {/* Business Information Card */}
        <Card className="mb-6 border-red-100">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FaBuilding className="mr-2 text-orange-500" /> 
              Informasi Bisnis
            </CardTitle>
            <CardDescription>
              Detail utama bisnis Anda yang akan ditampilkan pada dokumen dan laporan
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Nama Bisnis <span className="text-red-500">*</span></Label>
                <Input
                  id="name"
                  name="name"
                  value={settings.name}
                  onChange={handleChange}
                  placeholder="Nama Apotek/Bisnis"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="taxId">NPWP</Label>
                <Input
                  id="taxId"
                  name="taxId"
                  value={settings.taxId || ''}
                  onChange={handleChange}
                  placeholder="000.000.000.0-000.000"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="address">Alamat <span className="text-red-500">*</span></Label>
              <Textarea
                id="address"
                name="address"
                value={settings.address}
                onChange={handleChange}
                placeholder="Alamat lengkap"
                required
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Telepon <span className="text-red-500">*</span></Label>
                <Input
                  id="phone"
                  name="phone"
                  value={settings.phone}
                  onChange={handleChange}
                  placeholder="Nomor telepon"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="email">Email <span className="text-red-500">*</span></Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={settings.email}
                  onChange={handleChange}
                  placeholder="Email kontak"
                  required
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                name="website"
                value={settings.website || ''}
                onChange={handleChange}
                placeholder="URL website (opsional)"
              />
            </div>
          </CardContent>
        </Card>
        
        {/* Preferences Card */}
        <Card className="border-red-100">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FaCog className="mr-2 text-orange-500" /> 
              Preferensi Sistem
            </CardTitle>
            <CardDescription>
              Pengaturan preferensi untuk aplikasi
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="currency">Mata Uang</Label>
                <Select 
                  value={settings.currency} 
                  onValueChange={(value) => handleSelectChange('currency', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih mata uang" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((currency) => (
                      <SelectItem key={currency.value} value={currency.value}>
                        {currency.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="language">Bahasa</Label>
                <Select 
                  value={settings.language} 
                  onValueChange={(value) => handleSelectChange('language', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih bahasa" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((language) => (
                      <SelectItem key={language.value} value={language.value}>
                        {language.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="timezone">Zona Waktu</Label>
                <Select 
                  value={settings.timezone} 
                  onValueChange={(value) => handleSelectChange('timezone', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih zona waktu" />
                  </SelectTrigger>
                  <SelectContent>
                    {timezones.map((timezone) => (
                      <SelectItem key={timezone.value} value={timezone.value}>
                        {timezone.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="theme">Tema</Label>
                <Select 
                  value={settings.theme} 
                  onValueChange={(value) => handleSelectChange('theme', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih tema" />
                  </SelectTrigger>
                  <SelectContent>
                    {themes.map((theme) => (
                      <SelectItem key={theme.value} value={theme.value}>
                        {theme.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 mt-1">
                  Perubahan tema akan diterapkan pada sesi berikutnya
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </SettingsLayout>
  );
}

// Define layout for the page
GeneralSettingsPage.getLayout = function getLayout(page: React.ReactNode) {
  return <SettingsLayout>{page}</SettingsLayout>;
};
