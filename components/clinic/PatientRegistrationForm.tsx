import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { FaUserPlus, FaIdCard, FaAddressCard, FaHeartbeat, FaFileSignature, FaSave, FaArrowLeft, FaSpinner } from 'react-icons/fa';
// Untuk implementasi tanda tangan sebenarnya, Anda perlu menginstall:
// npm install react-signature-canvas
// Sebagai fallback sementara, kita gunakan canvas biasa
import { useRef as useSignatureRef } from 'react';

// Import bagian-bagian formulir
import PatientRegistrationAdministrative from './PatientRegistrationAdministrative';
import PatientRegistrationContact from './PatientRegistrationContact';
import PatientRegistrationHealth from './PatientRegistrationHealth';
import PatientRegistrationConsent from './PatientRegistrationConsent';

// Skema validasi form
const patientFormSchema = z.object({
  // Data Administratif
  identityNumber: z.string().min(16, 'NIK harus terdiri dari 16 digit').max(16),
  medicalRecordNumber: z.string().optional(),
  fullName: z.string().min(3, 'Nama harus diisi minimal 3 karakter'),
  birthPlace: z.string().min(3, 'Tempat lahir harus diisi'),
  birthDate: z.date({
    required_error: "Tanggal lahir harus diisi",
  }),
  gender: z.string().min(1, 'Jenis kelamin harus dipilih'),
  bloodType: z.string().optional(),
  maritalStatus: z.string().min(1, 'Status pernikahan harus dipilih'),
  religion: z.string().optional(),
  education: z.string().optional(),
  occupation: z.string().optional(),
  
  // Kontak & Alamat
  address: z.string().min(5, 'Alamat harus diisi dengan lengkap'),
  rt: z.string().optional(),
  rw: z.string().optional(),
  kelurahan: z.string().min(2, 'Kelurahan/Desa harus diisi'),
  kecamatan: z.string().min(2, 'Kecamatan harus diisi'),
  city: z.string().min(2, 'Kota/Kabupaten harus diisi'),
  province: z.string().min(2, 'Provinsi harus dipilih'),
  postalCode: z.string().optional(),
  phoneNumber: z.string().min(10, 'Nomor telepon harus diisi dengan benar'),
  email: z.string().email('Format email tidak valid').optional().or(z.literal('')),
  emergencyContactName: z.string().min(3, 'Nama kontak darurat harus diisi'),
  emergencyContactRelationship: z.string().min(1, 'Hubungan dengan pasien harus dipilih'),
  emergencyContactPhone: z.string().min(10, 'Nomor telepon kontak darurat harus diisi dengan benar'),
  
  // Asuransi & Informasi Kesehatan
  insuranceType: z.string().min(1, 'Jenis asuransi harus dipilih'),
  insuranceNumber: z.string().optional(),
  bpjsClass: z.string().optional(),
  primaryHealthcareProvider: z.string().optional(),
  rhesus: z.string().optional(),
  height: z.string().optional(),
  weight: z.string().optional(),
  allergiesText: z.string().optional(),
  allergies: z.record(z.boolean().optional()).optional(),
  medicalHistoryText: z.string().optional(),
  diseases: z.record(z.boolean().optional()).optional(),
  familyDiseaseHistory: z.string().optional(),
  
  // Persetujuan
  consentMedicalData: z.boolean().refine((val) => val === true, {
    message: 'Anda harus menyetujui penggunaan data medis',
  }),
  consentMedicalProcedure: z.boolean().refine((val) => val === true, {
    message: 'Anda harus menyetujui tindakan medis umum',
  }),
  additionalNotes: z.string().optional(),
  signatureProvided: z.boolean().optional(),
  signatureImage: z.string().optional(),
  confirmTrueInformation: z.boolean().refine((val) => val === true, {
    message: 'Anda harus mengonfirmasi kebenaran informasi yang diberikan',
  }),
});

type PatientFormValues = z.infer<typeof patientFormSchema>;

interface PatientRegistrationFormProps {
  onBackClick: () => void;
  onFormSubmit: (data: PatientFormValues) => void;
}

const PatientRegistrationForm: React.FC<PatientRegistrationFormProps> = ({
  onBackClick,
  onFormSubmit
}) => {
  const [activeTab, setActiveTab] = useState('administrative');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const signatureRef = useSignatureRef<HTMLCanvasElement>(null);
  
  // Form dengan nilai default
  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    defaultValues: {
      medicalRecordNumber: 'Otomatis',
      identityNumber: '',
      fullName: '',
      birthPlace: '',
      gender: '',
      bloodType: '',
      maritalStatus: '',
      religion: '',
      education: '',
      occupation: '',
      address: '',
      rt: '',
      rw: '',
      kelurahan: '',
      kecamatan: '',
      city: '',
      province: '',
      postalCode: '',
      phoneNumber: '',
      email: '',
      emergencyContactName: '',
      emergencyContactRelationship: '',
      emergencyContactPhone: '',
      insuranceType: 'NONE',
      rhesus: 'unknown',
      allergiesText: '',
      medicalHistoryText: '',
      familyDiseaseHistory: '',
      additionalNotes: '',
      signatureProvided: false,
      consentMedicalData: false,
      consentMedicalProcedure: false,
      confirmTrueInformation: false,
    }
  });

  const clearSignature = () => {
    if (signatureRef.current) {
      const ctx = signatureRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, signatureRef.current.width, signatureRef.current.height);
        form.setValue('signatureProvided', false);
      }
    }
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  const validateSignature = () => {
    // Dalam implementasi sebenarnya, periksa apakah tanda tangan telah dibuat
    // Untuk saat ini, kita selalu mengembalikan true
    form.setValue('signatureProvided', true);
    return true;
  };

  const onSubmit = async (data: PatientFormValues) => {
    if (!validateSignature()) {
      setActiveTab('consent');
      toast({
        title: "Tanda tangan diperlukan",
        description: "Silakan lengkapi tanda tangan Anda untuk melanjutkan.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Dalam implementasi sebenarnya, ambil tanda tangan sebagai base64
      // Untuk sementara, kita hanya simulasikan
      data = { ...data, signatureImage: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAASwAA...' };
      
      // Simulasi pengiriman data ke server
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Panggil fungsi callback onFormSubmit
      onFormSubmit(data);
      
      toast({
        title: "Pendaftaran Berhasil",
        description: "Data pasien berhasil disimpan.",
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      toast({
        title: "Pendaftaran Gagal",
        description: "Terjadi kesalahan. Silakan coba lagi nanti.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-red-100 shadow-sm">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center text-gray-800">
            <FaUserPlus className="mr-2 text-red-500" />
            Formulir Pendaftaran Pasien Baru
          </CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            className="text-gray-500"
            onClick={onBackClick}
          >
            <FaArrowLeft className="mr-1 h-3 w-3" /> Kembali
          </Button>
        </div>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent>
            <div className="space-y-6">
              {/* Tab Navigation */}
              <Tabs 
                defaultValue="administrative" 
                value={activeTab} 
                onValueChange={handleTabChange}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
                  <TabsTrigger 
                    value="administrative"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                  >
                    <FaIdCard className="mr-2 h-4 w-4" />
                    Data Administratif
                  </TabsTrigger>
                  <TabsTrigger 
                    value="contact"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                  >
                    <FaAddressCard className="mr-2 h-4 w-4" />
                    Kontak & Alamat
                  </TabsTrigger>
                  <TabsTrigger 
                    value="health"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                  >
                    <FaHeartbeat className="mr-2 h-4 w-4" />
                    Info Kesehatan
                  </TabsTrigger>
                  <TabsTrigger 
                    value="consent"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                  >
                    <FaFileSignature className="mr-2 h-4 w-4" />
                    Persetujuan
                  </TabsTrigger>
                </TabsList>

                <div className="mt-6">
                  <TabsContent value="administrative" className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 mb-4">
                      <h2 className="text-lg font-medium text-gray-800 mb-1">Data Administratif</h2>
                      <p className="text-sm text-gray-600">
                        Isi data administratif pasien sesuai dengan KTP atau identitas resmi lainnya.
                      </p>
                    </div>
                    <PatientRegistrationAdministrative form={form} />
                    <div className="flex justify-end">
                      <Button 
                        type="button" 
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                        onClick={() => setActiveTab('contact')}
                      >
                        Lanjut ke Kontak & Alamat
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="contact" className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 mb-4">
                      <h2 className="text-lg font-medium text-gray-800 mb-1">Kontak & Alamat</h2>
                      <p className="text-sm text-gray-600">
                        Isi informasi alamat tinggal pasien dan kontak yang dapat dihubungi.
                      </p>
                    </div>
                    <PatientRegistrationContact form={form} />
                    <div className="flex justify-between">
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="border-red-200 text-red-600 hover:bg-red-50"
                        onClick={() => setActiveTab('administrative')}
                      >
                        Kembali
                      </Button>
                      <Button 
                        type="button" 
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                        onClick={() => setActiveTab('health')}
                      >
                        Lanjut ke Info Kesehatan
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="health" className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 mb-4">
                      <h2 className="text-lg font-medium text-gray-800 mb-1">Informasi Kesehatan</h2>
                      <p className="text-sm text-gray-600">
                        Isi informasi asuransi kesehatan dan riwayat kesehatan pasien.
                      </p>
                    </div>
                    <PatientRegistrationHealth form={form} />
                    <div className="flex justify-between">
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="border-red-200 text-red-600 hover:bg-red-50"
                        onClick={() => setActiveTab('contact')}
                      >
                        Kembali
                      </Button>
                      <Button 
                        type="button" 
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                        onClick={() => setActiveTab('consent')}
                      >
                        Lanjut ke Persetujuan
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="consent" className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 mb-4">
                      <h2 className="text-lg font-medium text-gray-800 mb-1">Persetujuan</h2>
                      <p className="text-sm text-gray-600">
                        Tinjau dan berikan persetujuan medis yang diperlukan.
                      </p>
                    </div>
                    <PatientRegistrationConsent 
                      form={form} 
                      signatureRef={signatureRef} 
                      clearSignature={clearSignature} 
                    />
                    <div className="flex justify-between">
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="border-red-200 text-red-600 hover:bg-red-50"
                        onClick={() => setActiveTab('health')}
                      >
                        Kembali
                      </Button>
                      <Button 
                        type="submit" 
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <FaSpinner className="mr-2 h-4 w-4 animate-spin" />
                            Memproses...
                          </>
                        ) : (
                          <>
                            <FaSave className="mr-2 h-4 w-4" />
                            Simpan Data Pasien
                          </>
                        )}
                      </Button>
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          </CardContent>
          <CardFooter className="border-t border-gray-100 flex justify-between pt-4">
            <p className="text-sm text-gray-500">
              <span className="text-red-500">*</span> menandakan kolom yang wajib diisi
            </p>
            <div className="flex gap-2">
              <Button 
                type="button" 
                variant="outline" 
                className="border-red-200 text-red-600 hover:bg-red-50"
                onClick={onBackClick}
              >
                Batal
              </Button>
              <Button 
                type="submit" 
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="mr-2 h-4 w-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <FaSave className="mr-2 h-4 w-4" />
                    Simpan
                  </>
                )}
              </Button>
            </div>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
};

export default PatientRegistrationForm;
