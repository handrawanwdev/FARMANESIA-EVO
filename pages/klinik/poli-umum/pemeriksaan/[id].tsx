import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  FaUserMd, FaArrowLeft, FaHistory, FaFlask, FaSave, FaCheck,
  FaPrint, FaEye, FaUser, FaCalendarAlt, FaClipboardList, FaTimes
} from 'react-icons/fa';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Dialog, DialogContent, DialogDescription, DialogHeader, 
  DialogTitle, DialogFooter, DialogTrigger
} from '@/components/ui/dialog';

// Import custom components
import AnatomyViewer from '@/components/clinic/anatomy/AnatomyViewer';
import AnamnesisForm from '@/components/clinic/examination/AnamnesisForm';
import PhysicalExamForm from '@/components/clinic/examination/PhysicalExamForm';
import DiagnosisForm from '@/components/clinic/examination/DiagnosisForm';
import MedicalProcedureForm from '@/components/clinic/examination/MedicalProcedureForm';
import PrescriptionForm from '@/components/clinic/examination/PrescriptionForm';
import FollowUpForm from '@/components/clinic/examination/FollowUpForm';

// Import layout
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

// Validation schema for the form
const examinationFormSchema = z.object({
  // Basic patient data filled from the server
  patientId: z.string(),
  mrNumber: z.string(),
  
  // Anamnesis section
  chiefComplaint: z.string().min(1, { message: 'Keluhan utama harus diisi' }),
  presentIllnessHistory: z.string().optional(),
  pastMedicalHistory: z.string().optional(),
  allergies: z.array(z.string()).default([]),
  allergyDetails: z.string().optional(),
  familyHistory: z.string().optional(),
  
  // Physical examination
  bloodPressureSystolic: z.string().optional(),
  bloodPressureDiastolic: z.string().optional(),
  temperature: z.string().optional(),
  heartRate: z.string().optional(),
  weight: z.string().optional(),
  height: z.string().optional(),
  bmi: z.string().optional(),
  physicalExamNotes: z.string().optional(),
  
  // Diagnosis
  diagnoses: z.array(z.object({
    id: z.string(),
    code: z.string(),
    description: z.string(),
    type: z.enum(['primary', 'secondary']),
    notes: z.string().optional()
  })).default([]),
  diagnosisNotes: z.string().optional(),
  
  // Procedures
  procedures: z.object({
    selected: z.array(z.string()).default([]),
    custom: z.array(z.object({
      id: z.string(),
      name: z.string(),
      description: z.string(),
      notes: z.string().optional(),
      cost: z.number().optional(),
      images: z.array(z.string()).optional()
    })).default([]),
    notes: z.string().optional()
  }).default({}),
  
  // Prescription
  medications: z.array(z.object({
    id: z.string(),
    name: z.string(),
    dose: z.string().optional(),
    route: z.string(),
    frequency: z.string(),
    quantity: z.number(),
    instructions: z.string().optional(),
    note: z.string().optional()
  })).default([]),
  prescriptionNotes: z.string().optional(),
  
  // Follow-up
  followUp: z.object({
    type: z.enum(['discharge', 'referral', 'followup']).default('discharge'),
    specialist: z.string().optional(),
    referralDate: z.string().optional(),
    referralReason: z.string().optional(),
    referralNotes: z.string().optional(),
    followUpDate: z.string().optional(),
    followUpDuration: z.string().optional(),
    followUpReason: z.string().optional(),
    dischargeInstructions: z.string().optional(),
    finalNotes: z.string().optional()
  }).default({}),
  
  // ERM metadata
  ermData: z.object({
    createdBy: z.string().optional(),
    createdAt: z.string().optional(),
    updatedBy: z.string().optional(),
    updatedAt: z.string().optional(),
    status: z.enum(['draft', 'final', 'amended']).default('draft')
  }).default({})
});

type ExaminationFormValues = z.infer<typeof examinationFormSchema>;

// Mock patient data
const mockPatientData = {
  id: '2',
  name: 'Siti Nurhayati',
  age: 32,
  gender: 'Wanita',
  mrNumber: 'MR-221045',
  dob: '1993-05-12',
  address: 'Jl. Bunga Melati No. 23, Jakarta Selatan',
  phone: '081234567890',
  insurance: 'BPJS Kesehatan',
  insuranceNumber: '0002342341511',
  complaints: 'Sakit kepala, mual',
  queueNumber: 'A002',
  visitDate: '2025-05-10',
  visitTime: '08:45',
  lastVisit: '2025-02-15'
};

// Mock previous visits data
const mockPreviousVisits = [
  {
    id: '125',
    date: '2025-02-15',
    doctor: 'dr. Anisa Wijaya, Sp.PD',
    chiefComplaint: 'Demam, batuk berdahak',
    diagnosis: 'Faringitis akut (J02.9)',
    treatment: 'Paracetamol, Amoxicillin',
    followUp: 'Pulang'
  },
  {
    id: '118',
    date: '2024-11-22',
    doctor: 'dr. Budi Rahardjo',
    chiefComplaint: 'Nyeri perut, mual',
    diagnosis: 'Gastritis (K29.7)',
    treatment: 'Omeprazole, Antasida',
    followUp: 'Kontrol 1 minggu'
  },
  {
    id: '94',
    date: '2024-08-05',
    doctor: 'dr. Citra Dewi',
    chiefComplaint: 'Nyeri sendi, demam',
    diagnosis: 'Artritis (M13.9)',
    treatment: 'Ibuprofen, Paracetamol',
    followUp: 'Rujuk ke Spesialis Ortopedi'
  }
];

// Initial form values with patient data
const getDefaultFormValues = (patientData): ExaminationFormValues => {
  return {
    patientId: patientData.id,
    mrNumber: patientData.mrNumber,
    
    // Initialize with empty values
    chiefComplaint: patientData.complaints || '',
    presentIllnessHistory: '',
    pastMedicalHistory: '',
    allergies: [],
    allergyDetails: '',
    familyHistory: '',
    
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    temperature: '',
    heartRate: '',
    weight: '',
    height: '',
    bmi: '',
    physicalExamNotes: '',
    
    diagnoses: [],
    diagnosisNotes: '',
    
    procedures: {
      selected: [],
      custom: [],
      notes: ''
    },
    
    medications: [],
    prescriptionNotes: '',
    
    followUp: {
      type: 'discharge',
      dischargeInstructions: ''
    },
    
    ermData: {
      createdBy: 'dr. Anisa Wijaya, Sp.PD',
      createdAt: new Date().toISOString(),
      status: 'draft'
    }
  };
};

const PatientExamination = () => {
  const router = useRouter();
  const { id } = router.query;
  
  const [currentTab, setCurrentTab] = useState('anamnesis');
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [patient, setPatient] = useState(mockPatientData);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Form setup with validation
  const form = useForm<ExaminationFormValues>({
    resolver: zodResolver(examinationFormSchema),
    defaultValues: getDefaultFormValues(mockPatientData)
  });
  
  // Load patient data when ID is available
  useEffect(() => {
    if (id) {
      // In a real app, you would fetch patient data from an API
      // setPatient(fetchedPatient);
      // form.reset(getDefaultFormValues(fetchedPatient));
      
      // For now, we'll use mock data
      setPatient(mockPatientData);
      form.reset(getDefaultFormValues(mockPatientData));
    }
  }, [id, form]);
  
  // Handle form submission
  const onSubmit = async (data: ExaminationFormValues) => {
    setIsSubmitting(true);
    
    try {
      // In a real app, you would submit to an API
      console.log('Form data submitted:', data);
      
      // Update the form status to final
      form.setValue('ermData.status', 'final');
      form.setValue('ermData.updatedAt', new Date().toISOString());
      
      // Show success message and redirect
      setTimeout(() => {
        router.push('/klinik/poli-umum');
      }, 2000);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Save draft
  const saveDraft = async () => {
    setIsSaving(true);
    
    try {
      // Get current form values
      const data = form.getValues();
      console.log('Saving draft:', data);
      
      // Update timestamp
      form.setValue('ermData.updatedAt', new Date().toISOString());
      
      // Show success message briefly
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving draft:', error);
    } finally {
      setIsSaving(false);
    }
  };
  
  // Handle cancelation and return to dashboard
  const handleCancel = () => {
    // In a real app, you might want to confirm with the user before discarding changes
    router.push('/klinik/poli-umum');
  };
  
  // Get form status indicator
  const getStatusBadge = () => {
    const status = form.watch('ermData.status');
    
    switch(status) {
      case 'final':
        return <Badge className="bg-green-500">Final</Badge>;
      case 'amended':
        return <Badge className="bg-blue-500">Diubah</Badge>;
      default:
        return <Badge className="bg-amber-500">Draft</Badge>;
    }
  };

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Pemeriksaan Pasien | FARMANESIA-EVO</title>
      </Head>
      
      <div className="container mx-auto px-4 py-6 max-w-7xl space-y-6 mb-24">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center">
            <Button 
              variant="ghost" 
              size="sm" 
              className="mr-2"
              onClick={handleCancel}
            >
              <FaArrowLeft className="mr-2" />
              Kembali
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Pemeriksaan Pasien</h1>
              <p className="text-gray-600 text-sm">
                Poli Umum &middot; {patient.visitDate} &middot; {patient.visitTime}
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              className="border-blue-100 hover:bg-blue-50 text-blue-600"
              onClick={() => setHistoryDialogOpen(true)}
            >
              <FaHistory className="mr-2" size={14} />
              Riwayat Kunjungan
            </Button>
            
            <Button
              variant="outline"
              className="border-red-100 hover:bg-red-50 text-red-600"
              onClick={saveDraft}
              disabled={isSaving}
            >
              <FaSave className="mr-2" size={14} />
              {isSaving ? 'Menyimpan...' : 'Simpan Draft'}
            </Button>
            
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              onClick={form.handleSubmit(onSubmit)}
              disabled={isSubmitting}
            >
              <FaCheck className="mr-2" size={14} />
              {isSubmitting ? 'Memproses...' : 'Finalisasi'}
            </Button>
          </div>
        </div>
        
        {/* Save success message */}
        {saveSuccess && (
          <Alert className="bg-green-50 border-green-200 text-green-800">
            <FaCheck className="h-4 w-4" />
            <AlertTitle>Berhasil Disimpan</AlertTitle>
            <AlertDescription>
              Pemeriksaan pasien berhasil disimpan sebagai draft.
            </AlertDescription>
          </Alert>
        )}
        
        {/* Patient Info Card */}
        <Card className="border-red-100">
          <CardContent className="p-0">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200">
              <div className="p-4 flex items-start space-x-4">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                  {patient.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-lg font-bold text-gray-800">{patient.name}</h2>
                    {getStatusBadge()}
                  </div>
                  <p className="text-sm text-gray-500">
                    {patient.age} tahun, {patient.gender}
                  </p>
                  <div className="flex items-center mt-1 text-sm text-gray-700">
                    <FaUser className="mr-1 text-gray-400" size={14} />
                    No. RM: {patient.mrNumber}
                  </div>
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Informasi Kunjungan</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex">
                    <span className="text-gray-500 w-28">No. Antrian</span>
                    <span className="font-medium">{patient.queueNumber}</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-500 w-28">Tanggal</span>
                    <span>{patient.visitDate}</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-500 w-28">Status</span>
                    <Badge className="bg-green-500">Sedang Diperiksa</Badge>
                  </div>
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Asuransi</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex">
                    <span className="text-gray-500 w-28">Jenis</span>
                    <span>{patient.insurance}</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-500 w-28">Nomor</span>
                    <span>{patient.insuranceNumber}</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-500 w-28">Kunjungan Terakhir</span>
                    <span>{patient.lastVisit}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Form Tabs */}
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full space-y-6">
          <div className="bg-white p-2 rounded-lg border border-gray-200 overflow-x-auto">
            <TabsList className="grid grid-cols-7">
              <TabsTrigger value="anamnesis" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                Anamnesis
              </TabsTrigger>
              <TabsTrigger value="physical" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                Pemeriksaan Fisik
              </TabsTrigger>
              <TabsTrigger value="anatomy" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                Anatomi
              </TabsTrigger>
              <TabsTrigger value="diagnosis" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                Diagnosis
              </TabsTrigger>
              <TabsTrigger value="procedures" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                Tindakan
              </TabsTrigger>
              <TabsTrigger value="prescription" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                Resep
              </TabsTrigger>
              <TabsTrigger value="followup" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                Tindak Lanjut
              </TabsTrigger>
            </TabsList>
          </div>
          
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <TabsContent value="anamnesis" className="mt-0">
              <AnamnesisForm form={form} />
            </TabsContent>
            
            <TabsContent value="physical" className="mt-0">
              <PhysicalExamForm form={form} />
            </TabsContent>
            
            <TabsContent value="anatomy" className="mt-0">
              <AnatomyViewer patientId={patient.id} />
            </TabsContent>
            
            <TabsContent value="diagnosis" className="mt-0">
              <DiagnosisForm form={form} />
            </TabsContent>
            
            <TabsContent value="procedures" className="mt-0">
              <MedicalProcedureForm form={form} />
            </TabsContent>
            
            <TabsContent value="prescription" className="mt-0">
              <PrescriptionForm 
                form={form} 
                diagnoses={form.watch('diagnoses')?.map(d => ({
                  id: d.id,
                  code: d.code,
                  name: d.description, // Map description to name for compatibility
                  type: d.type
                })) || []} 
                chiefComplaint={form.watch('chiefComplaint')} 
              />
            </TabsContent>
            
            <TabsContent value="followup" className="mt-0">
              <FollowUpForm form={form} />
              
              {/* Form Actions */}
              <div className="flex justify-between mt-8">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleCancel}
                >
                  <FaTimes className="mr-2" size={14} />
                  Batal
                </Button>
                
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="border-red-100 hover:bg-red-50 text-red-600"
                    onClick={saveDraft}
                    disabled={isSaving}
                  >
                    <FaSave className="mr-2" size={14} />
                    {isSaving ? 'Menyimpan...' : 'Simpan Draft'}
                  </Button>
                  
                  <Button 
                    type="submit"
                    className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                    disabled={isSubmitting}
                  >
                    <FaCheck className="mr-2" size={14} />
                    {isSubmitting ? 'Memproses...' : 'Finalisasi Pemeriksaan'}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </form>
        </Tabs>
        
        {/* Patient History Dialog */}
        <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
          <DialogContent className="sm:max-w-[650px]">
            <DialogHeader>
              <DialogTitle>Riwayat Kunjungan</DialogTitle>
              <DialogDescription>
                Riwayat kunjungan sebelumnya untuk pasien {patient.name}
              </DialogDescription>
            </DialogHeader>
            
            <div className="max-h-[400px] overflow-y-auto pr-2 space-y-4">
              {mockPreviousVisits.map((visit) => (
                <Card key={visit.id} className="border-gray-200">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-base font-medium flex items-center">
                          <FaCalendarAlt className="mr-2 text-gray-400" size={14} />
                          {visit.date}
                        </CardTitle>
                        <CardDescription>
                          Dokter: {visit.doctor}
                        </CardDescription>
                      </div>
                      <Link 
                        href={`/klinik/poli-umum/rme/${visit.id}`}
                        passHref
                      >
                        <Button size="sm" variant="outline" className="border-blue-100 hover:bg-blue-50 text-blue-600">
                          <FaEye className="mr-2" size={12} />
                          Lihat RME
                        </Button>
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm space-y-1">
                      <div className="grid grid-cols-3">
                        <div className="text-gray-500">Keluhan Utama</div>
                        <div className="col-span-2">{visit.chiefComplaint}</div>
                      </div>
                      <div className="grid grid-cols-3">
                        <div className="text-gray-500">Diagnosis</div>
                        <div className="col-span-2">{visit.diagnosis}</div>
                      </div>
                      <div className="grid grid-cols-3">
                        <div className="text-gray-500">Tindakan/Terapi</div>
                        <div className="col-span-2">{visit.treatment}</div>
                      </div>
                      <div className="grid grid-cols-3">
                        <div className="text-gray-500">Tindak Lanjut</div>
                        <div className="col-span-2">{visit.followUp}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setHistoryDialogOpen(false)}
              >
                Tutup
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default PatientExamination;
