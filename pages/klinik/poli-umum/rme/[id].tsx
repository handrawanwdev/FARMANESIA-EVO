import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FaUser, FaCalendarAlt, FaClipboardList, FaEye, FaEdit, FaTrash, FaPlus, FaSave, FaTimes, FaHospital, FaArrowLeft, FaPen, FaPrint, FaFilePdf, FaSpinner } from 'react-icons/fa';
import { useToast } from '@/components/ui/use-toast';

// Import scheduler component
import PatientAppointmentScheduler from '@/components/clinic/schedule/PatientAppointmentScheduler';

// Import custom components
import RMEBasicInfo from '@/components/clinic/rme/RMEBasicInfo';
import RMEMedicalDetails from '@/components/clinic/rme/RMEMedicalDetails';
import AnatomyViewer from '@/components/clinic/anatomy/AnatomyViewer';
import InteractiveAnatomyViewer from '@/components/clinic/anatomy/InteractiveAnatomyViewer';
import DynamicAnatomyViewer from '@/components/clinic/anatomy/DynamicAnatomyViewer';
import StatusLokalisManager from '@/components/clinic/rme/StatusLokalisManager';
import MedicalActionHistory from '@/components/clinic/rme/MedicalActionHistory';
import OutpatientReferralForm from '@/components/referral/OutpatientReferralForm';
import PatientHistoryTimeline, { PatientVisitHistory } from '@/components/clinic/rme/PatientHistoryTimeline';
import { patientService } from '@/services/clinic/patientService';
import { 
  convertDiagnosesToAnnotations, 
  DiagnosisData, 
  AnatomyAnnotation,
  getDominantView
} from '@/components/clinic/rme/DiagnosisToAnatomyMapper';

// Import layout
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

// Mock data for RME
const mockRMEData = {
  id: '125',
  patient: {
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
  },
  visit: {
    id: '125',
    date: '2025-02-15',
    time: '09:30',
    doctor: 'dr. Anisa Wijaya, Sp.PD',
    status: 'final' as 'final' | 'draft' | 'amended',
  },
  anamnesis: {
    chiefComplaint: 'Demam, batuk berdahak sejak 3 hari yang lalu',
    presentIllnessHistory: 'Pasien mengeluh demam naik turun disertai batuk berdahak berwarna putih kekuningan sejak 3 hari yang lalu. Demam terutama muncul pada malam hari. Pasien juga mengeluh nyeri tenggorokan dan suara serak. Tidak ada riwayat sesak napas.',
    pastMedicalHistory: 'Pasien memiliki riwayat asma sejak kecil tetapi jarang kambuh dalam 5 tahun terakhir. Tidak ada riwayat penyakit kronis lainnya.',
    allergies: ['Seafood', 'Amoxicillin'],
    allergyDetails: 'Alergi seafood menyebabkan gatal-gatal dan pembengkakan. Alergi amoxicillin menyebabkan ruam kulit.',
    familyHistory: 'Ibu menderita hipertensi dan diabetes. Ayah memiliki riwayat penyakit jantung.',
  },
  physicalExam: {
    bloodPressureSystolic: '120',
    bloodPressureDiastolic: '80',
    temperature: '38.2',
    heartRate: '88',
    weight: '58',
    height: '160',
    bmi: '22.7',
    physicalExamNotes: 'Tenggorokan tampak hiperemis. Tonsil T1-T1. Suara nafas vesikuler, tidak ada wheezing maupun ronkhi. Suara jantung normal. Abdomen supel, tidak ada nyeri tekan.',
  },
  diagnoses: [
    {
      id: 'd1',
      code: 'J02.9',
      description: 'Faringitis akut, unspecified',
      type: 'primary' as 'primary' | 'secondary',
      notes: 'Diagnosa ditegakkan berdasarkan gejala klinis dan pemeriksaan fisik'
    },
    {
      id: 'd2',
      code: 'J06.9',
      description: 'Acute upper respiratory infection, unspecified',
      type: 'secondary' as 'primary' | 'secondary',
    }
  ],
  procedures: {
    selected: ['Pemeriksaan fisik umum', 'Edukasi pasien'],
    custom: [],
    notes: 'Pemeriksaan fisik dilakukan dengan standar protokol klinik'
  },
  medications: [
    {
      id: 'm1',
      name: 'Paracetamol 500 mg',
      dose: '500 mg',
      route: 'Oral',
      frequency: '3x1 tablet',
      quantity: 10,
      instructions: 'Diminum setelah makan, setiap 8 jam sekali'
    },
    {
      id: 'm2',
      name: 'Ambroxol 30 mg',
      dose: '30 mg',
      route: 'Oral',
      frequency: '3x1 tablet',
      quantity: 10,
      instructions: 'Diminum setelah makan'
    },
    {
      id: 'm3',
      name: 'Cetirizine 10 mg',
      dose: '10 mg',
      route: 'Oral',
      frequency: '1x1 tablet',
      quantity: 5,
      instructions: 'Diminum malam hari sebelum tidur'
    }
  ],
  followUp: {
    type: 'discharge' as 'discharge' | 'referral' | 'followup',
    dischargeInstructions: 'Istirahat yang cukup di rumah. Minum obat sesuai petunjuk. Minum air putih yang banyak. Hindari makanan pedas dan minuman dingin. Jika demam tidak membaik dalam 3 hari atau gejala memburuk, segera kontrol kembali.',
    finalNotes: 'Pasien diperbolehkan pulang dalam kondisi umum baik. Gejala demam diperkirakan akan membaik dalam 2-3 hari dengan pengobatan yang diberikan.'
  }
};

// Patient history will be loaded from API

const RMEViewer = () => {
  const router = useRouter();
  const { id } = router.query;
  const { toast } = useToast();
  
  const [rmeData, setRMEData] = useState(mockRMEData);
  const [currentTab, setCurrentTab] = useState('details');
  const [patientHistory, setPatientHistory] = useState<PatientVisitHistory[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // State tambahan untuk anotasi anatomi dari diagnosis
  const [anatomyAnnotations, setAnatomyAnnotations] = useState<AnatomyAnnotation[]>([]);
  const [dominantView, setDominantView] = useState<'front' | 'back'>('front');
  const [isAnnotationsLoading, setIsAnnotationsLoading] = useState<boolean>(false);
  const [isFromMockData, setIsFromMockData] = useState<boolean>(false);

  // State untuk status lokalis
  const [statusLokalis, setStatusLokalis] = useState<any[]>([
    {
      id: 'sl_1',
      organSystem: 'respiratory',
      findings: 'Suara nafas vesikuler, tidak ada wheezing maupun ronkhi. Tenggorokan tampak hiperemis.',
      date: '2025-02-15T09:30:00.000Z',
      doctor: 'dr. Anisa Wijaya, Sp.PD'
    },
    {
      id: 'sl_2',
      organSystem: 'digestive',
      findings: 'Abdomen supel, tidak ada nyeri tekan. Bising usus normal.',
      date: '2025-02-15T09:30:00.000Z',
      doctor: 'dr. Anisa Wijaya, Sp.PD'
    }
  ]);

  // State untuk riwayat tindakan medis
  const [medicalActions, setMedicalActions] = useState<any[]>([]);
  const [showReferralForm, setShowReferralForm] = useState(false);

  // Fungsi untuk mengambil riwayat kunjungan pasien dan mengkonversinya ke anotasi anatomi
  const fetchPatientHistoryAndCreateAnnotations = async (patientId: string) => {
    setIsHistoryLoading(true);
    setIsAnnotationsLoading(true);
    
    try {
      // Menggunakan patientService untuk mendapatkan data kunjungan
      const visitsResponse = await patientService.getPatientVisits(patientId);
      
      if (visitsResponse.success) {
        // Simpan riwayat kunjungan
        const visits = visitsResponse.data;
        setPatientHistory(visits);
        setIsFromMockData(visitsResponse.isFromMock);
        
        if (visitsResponse.isFromMock) {
          console.log('Using mock patient visits data');
        }
        
        // Konversi diagnosis dari semua kunjungan ke anotasi anatomi
        const allDiagnoses: DiagnosisData[] = [];
        
        visits.forEach((visit: any) => {
          if (visit.diagnoses && Array.isArray(visit.diagnoses)) {
            // Map diagnoses dari riwayat kunjungan ke format DiagnosisData
            const visitDiagnoses = visit.diagnoses.map((diag: any) => ({
              id: diag.id || `diag-${Math.random().toString(36).substring(2, 9)}`,
              code: diag.code || 'default',
              description: diag.description || 'Diagnosis tidak spesifik',
              type: diag.type as 'primary' | 'secondary' || 'primary',
              notes: diag.notes,
              date: visit.visitDate,
              doctor: visit.doctor
            }));
            
            allDiagnoses.push(...visitDiagnoses);
          }
        });
        
        // Konversi ke anotasi anatomi
        if (allDiagnoses.length > 0) {
          const annotations = convertDiagnosesToAnnotations(
            allDiagnoses, 
            new Date().toISOString(), // default date jika tidak ada
            'Dokter' // default doctor jika tidak ada
          );
          
          setAnatomyAnnotations(annotations);
          
          // Tentukan dominant view berdasarkan anotasi
          const dominantView = getDominantView(annotations);
          setDominantView(dominantView);
        } else {
          setAnatomyAnnotations([]);
        }
        
        setHistoryError(null);
      } else {
        throw new Error('Gagal mengambil data kunjungan pasien');
      }
    } catch (error) {
      console.error('Failed to fetch patient history or create annotations:', error);
      setHistoryError('Gagal memuat riwayat pasien');
      setPatientHistory([]);
      setAnatomyAnnotations([]);
      toast({
        title: "Gagal memuat data",
        description: "Terjadi kesalahan saat memuat data pasien dan anotasi anatomi.",
        variant: "destructive"
      });
    } finally {
      setIsHistoryLoading(false);
      setIsAnnotationsLoading(false);
    }
  };
  
  // Fetch RME dan riwayat pasien ketika ID tersedia
  useEffect(() => {
    if (id) {
      // Dalam aplikasi nyata, ambil data dari API
      // Example: fetchRMEData(id).then(data => setRMEData(data));
      
      // Untuk saat ini, gunakan mock data untuk RME
      setRMEData(mockRMEData);
      
      // Ambil riwayat pasien dan buat anotasi anatomi
      fetchPatientHistoryAndCreateAnnotations(mockRMEData.patient.id);
    }
  }, [id]);

  // Handle printing
  const handlePrint = () => {
    window.print();
  };

  // Handle generating PDF
  const handleGeneratePDF = () => {
    // In a real app, implement PDF generation
    console.log('Generating PDF for RME ID:', id);
    alert('PDF generation would happen here in the actual implementation');
  };

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Rekam Medis Elektronik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="container mx-auto px-4 py-6 max-w-7xl space-y-6 mb-24">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center">
            <Button 
              variant="ghost" 
              size="sm" 
              className="mr-2"
              onClick={() => router.push('/klinik/poli-umum')}
            >
              <FaArrowLeft className="mr-2" />
              Kembali
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Rekam Medis Elektronik</h1>
              <p className="text-gray-600 text-sm">
                Poli Umum &middot; No. RM: {rmeData.patient.mrNumber} &middot; Kunjungan: {rmeData.visit.date}
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Link href={`/klinik/poli-umum/pemeriksaan/edit/${rmeData.id}`} passHref>
              <Button 
                variant="outline" 
                className="border-blue-100 hover:bg-blue-50 text-blue-600"
              >
                <FaPen className="mr-2" size={14} />
                Edit
              </Button>
            </Link>
            
            <Button 
              variant="outline" 
              className="border-gray-100 hover:bg-gray-50"
              onClick={handlePrint}
            >
              <FaPrint className="mr-2" size={14} />
              Cetak
            </Button>
            
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              onClick={handleGeneratePDF}
            >
              <FaFilePdf className="mr-2" size={14} />
              Unduh PDF
            </Button>
          </div>
        </div>
        
        {/* Patient Info Card */}
        <RMEBasicInfo patient={rmeData.patient} visit={rmeData.visit} />
        
        {/* Main Content */}
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
          <TabsList className="grid grid-cols-6 md:w-[1000px]">
            <TabsTrigger value="details" className="data-active:bg-gradient-to-r data-active:from-red-600 data-active:to-orange-500 data-active:text-white">
              Detail Medis
            </TabsTrigger>
            <TabsTrigger value="status-lokalis" className="data-active:bg-gradient-to-r data-active:from-red-600 data-active:to-orange-500 data-active:text-white">
              Status Lokalis
            </TabsTrigger>
            <TabsTrigger value="riwayat-tindakan" className="data-active:bg-gradient-to-r data-active:from-red-600 data-active:to-orange-500 data-active:text-white">
              Riwayat Tindakan
            </TabsTrigger>
            <TabsTrigger value="rujukan" className="data-active:bg-gradient-to-r data-active:from-red-600 data-active:to-orange-500 data-active:text-white">
              Rujukan Rawat Inap
            </TabsTrigger>
            <TabsTrigger value="riwayat-kunjungan" className="data-active:bg-gradient-to-r data-active:from-red-600 data-active:to-orange-500 data-active:text-white">
              Riwayat Kunjungan
            </TabsTrigger>
            <TabsTrigger value="anatomy" className="data-active:bg-gradient-to-r data-active:from-red-600 data-active:to-orange-500 data-active:text-white">
              Anatomi
            </TabsTrigger>
          </TabsList>
          
          {/* Medical Details Tab */}
          <TabsContent value="details" className="mt-0">
            <RMEMedicalDetails 
              anamnesis={rmeData.anamnesis}
              physicalExam={rmeData.physicalExam}
              diagnoses={rmeData.diagnoses}
              procedures={rmeData.procedures}
              medications={rmeData.medications}
              followUp={rmeData.followUp}
            />
          </TabsContent>
          
          {/* Status Lokalis Tab */}
          <TabsContent value="status-lokalis" className="mt-0">
            <StatusLokalisManager
              patientId={rmeData.patient.id}
              patientGender={rmeData.patient.gender === 'Wanita' ? 'female' : 'male'}
              statusLokalis={statusLokalis}
              readOnly={false}
              onStatusLokalisChange={setStatusLokalis}
            />
          </TabsContent>
          
          {/* Medical Actions Tab */}
          <TabsContent value="riwayat-tindakan" className="space-y-6">
            <MedicalActionHistory 
              medicalActions={medicalActions}
              onMedicalActionsChange={setMedicalActions}
            />
          </TabsContent>

          <TabsContent value="rujukan" className="space-y-6">
            {showReferralForm ? (
              <OutpatientReferralForm
                patient={{
                  id: 'patient-1',
                  mrNumber: 'MR001234',
                  name: 'Siti Aminah',
                  age: 38,
                  gender: 'female',
                  dateOfBirth: '1985-05-15',
                  phone: '081234567890',
                  address: 'Jl. Merdeka No. 123, Jakarta',
                  emergencyContact: {
                    name: 'Ahmad Aminah',
                    relationship: 'Suami',
                    phone: '081234567891'
                  },
                  insurance: {
                    type: 'bpjs',
                    number: 'BPJS123456789'
                  }
                }}
                visitId={id as string}
                doctorId="doc-1"
                doctorName="dr. Ahmad Wijaya, Sp.PD"
                onSubmit={(referralData) => {
                  console.log('Referral submitted:', referralData);
                  setShowReferralForm(false);
                  // Here you would typically send to API
                }}
                onCancel={() => setShowReferralForm(false)}
              />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FaHospital className="text-red-600" />
                    Rujukan Rawat Inap
                  </CardTitle>
                  <CardDescription>
                    Buat rujukan untuk rawat inap jika pasien memerlukan perawatan lebih lanjut
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <FaHospital className="mx-auto text-4xl text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-4">
                      Pasien belum memiliki rujukan rawat inap aktif
                    </p>
                    <Button 
                      className="bg-gradient-to-r from-red-600 to-orange-500"
                      onClick={() => setShowReferralForm(true)}
                    >
                      <FaPlus className="mr-2" />
                      Buat Rujukan Rawat Inap
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Patient Visit History Tab */}
          <TabsContent value="riwayat-kunjungan" className="space-y-6">
            {isHistoryLoading ? (
              <Card className="border-red-100">
                <CardContent className="p-6 flex justify-center items-center min-h-[200px]">
                  <div className="flex flex-col items-center">
                    <FaSpinner className="text-red-500 animate-spin text-2xl" />
                    <p className="mt-4 text-gray-600">Memuat riwayat pasien...</p>
                  </div>
                </CardContent>
              </Card>
            ) : historyError ? (
              <Card className="border-red-100">
                <CardContent className="p-6 text-center">
                  <p className="text-red-500">{historyError}</p>
                  <Button 
                    onClick={() => fetchPatientHistoryAndCreateAnnotations(rmeData.patient.id)}
                    variant="outline"
                    className="mt-4 border-red-100 hover:bg-red-50 text-red-600"
                  >
                    Coba Lagi
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <PatientHistoryTimeline 
                history={patientHistory} 
                patientId={rmeData.patient.id} 
              />
            )}
          </TabsContent>

          {/* Anatomy Tab */}
          <TabsContent value="anatomy" className="mt-0">
            <DynamicAnatomyViewer
              patientId={rmeData.patient.id}
              gender={rmeData.patient.gender === 'Wanita' ? 'female' : 'male'}
              statusLokalis={statusLokalis}
              readOnly={false}
              diagnosisType={rmeData.diagnoses && rmeData.diagnoses.length > 0 ? rmeData.diagnoses[0].description : ''}
              onStatusLokalisAdd={(data: any) => {
                const newStatusLokalis = {
                  ...data,
                  id: 'sl_' + Date.now().toString()
                };
                setStatusLokalis([...statusLokalis, newStatusLokalis]);
              }}
              onStatusLokalisUpdate={(id: any, data: any) => {
                setStatusLokalis(statusLokalis.map(item => 
                  item.id === id ? { ...item, ...data } : item
                ));
              }}
              onStatusLokalisDelete={(id: any) => {
                setStatusLokalis(statusLokalis.filter(item => item.id !== id));
              }}
            />
          </TabsContent>
        </Tabs>
      </div>
      
    </FarmanesiaDashboardLayout>
  );
};

export default RMEViewer;
