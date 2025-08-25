import React, { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useSession } from 'next-auth/react';
import { useToast } from '@/components/ui/use-toast';
import { ChevronLeftIcon } from '@heroicons/react/outline';

// Import layout
import dynamic from 'next/dynamic';
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

const TambahJadwalPage = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    doctorId: '',
    title: '',
    description: '',
    location: '',
    startTime: '',
    endTime: '',
    repeatType: 'none',
  });

  const [doctors, setDoctors] = useState([
    { id: 'doc1', name: 'Dr. Budi Santoso', specialty: 'Umum' },
    { id: 'doc2', name: 'Dr. Siti Nurhayati', specialty: 'Penyakit Dalam' },
    { id: 'doc3', name: 'Dr. Ahmad Wijaya', specialty: 'Anak' }
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate form
      if (!formData.doctorId || !formData.startTime || !formData.endTime) {
        throw new Error('Harap isi semua bidang yang wajib diisi');
      }

      // Start time must be before end time
      if (new Date(formData.startTime) >= new Date(formData.endTime)) {
        throw new Error('Waktu mulai harus sebelum waktu selesai');
      }

      // Submit to API
      const response = await fetch('/api/klinik/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          tenantId: session?.user?.tenantId,
          type: 'DOCTOR'
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Terjadi kesalahan saat menyimpan jadwal');
      }

      toast({
        title: 'Berhasil!',
        description: 'Jadwal berhasil dibuat',
        variant: 'default',
      });

      // Redirect to schedule list
      router.push('/klinik/jadwal');
    } catch (error) {
      toast({
        title: 'Gagal menyimpan jadwal',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Tambah Jadwal Baru | FARMANESIA-EVO</title>
        <meta name="description" content="Tambah jadwal dokter baru di klinik FARMANESIA" />
      </Head>
      
      <div className="container mx-auto pb-10">
        <div className="flex items-center mb-6">
          <Button
            variant="ghost"
            className="mr-2"
            onClick={() => router.back()}
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Tambah Jadwal Baru</h1>
            <p className="text-gray-600">Buat jadwal dokter atau klinik baru</p>
          </div>
        </div>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="doctorId" className="text-gray-700">Dokter <span className="text-red-500">*</span></Label>
                <Select 
                  name="doctorId"
                  value={formData.doctorId}
                  onValueChange={(value) => handleSelectChange('doctorId', value)}
                  required
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Pilih Dokter" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map(doctor => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        {doctor.name} - {doctor.specialty}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title" className="text-gray-700">Judul</Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="Contoh: Praktek Dokter Umum"
                  value={formData.title}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="startTime" className="text-gray-700">Waktu Mulai <span className="text-red-500">*</span></Label>
                <Input
                  id="startTime"
                  name="startTime"
                  type="datetime-local"
                  value={formData.startTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime" className="text-gray-700">Waktu Selesai <span className="text-red-500">*</span></Label>
                <Input
                  id="endTime"
                  name="endTime"
                  type="datetime-local"
                  value={formData.endTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location" className="text-gray-700">Lokasi</Label>
                <Input
                  id="location"
                  name="location"
                  placeholder="Contoh: Ruang Praktek 1"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="repeatType" className="text-gray-700">Pengulangan</Label>
                <Select 
                  name="repeatType"
                  value={formData.repeatType}
                  onValueChange={(value) => handleSelectChange('repeatType', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Pilih Jenis Pengulangan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Tidak Ada</SelectItem>
                    <SelectItem value="daily">Setiap Hari</SelectItem>
                    <SelectItem value="weekly">Setiap Minggu</SelectItem>
                    <SelectItem value="monthly">Setiap Bulan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-gray-700">Deskripsi / Catatan</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Deskripsi jadwal atau catatan tambahan"
                value={formData.description}
                onChange={handleChange}
                rows={3}
              />
            </div>

            <div className="pt-4 flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => router.push('/klinik/jadwal')}
              >
                Batal
              </Button>
              
              <Button
                type="submit"
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Menyimpan...' : 'Simpan Jadwal'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default TambahJadwalPage;
