import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FaArrowLeft, FaPrint, FaFilePdf, FaHistory, FaPen, FaSpinner } from 'react-icons/fa';

// Import custom components
import RMEBasicInfo from '@/components/clinic/rme/RMEBasicInfo';
import RMEMedicalDetails from '@/components/clinic/rme/RMEMedicalDetails';
import AnatomyViewer from '@/components/clinic/anatomy/AnatomyViewer';
import PatientHistoryTimeline, { PatientVisitHistory } from '@/components/clinic/rme/PatientHistoryTimeline';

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
    status: 'final',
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
      type: 'primary',
      notes: 'Diagnosa ditegakkan berdasarkan gejala klinis dan pemeriksaan fisik'
    },
    {
      id: 'd2',
      code: 'J06.9',
      description: 'Acute upper respiratory infection, unspecified',
      type: 'secondary',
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
    type: 'discharge',
    dischargeInstructions: 'Istirahat yang cukup di rumah. Minum obat sesuai petunjuk. Minum air putih yang banyak. Hindari makanan pedas dan minuman dingin. Jika demam tidak membaik dalam 3 hari atau gejala memburuk, segera kontrol kembali.',
    finalNotes: 'Pasien diperbolehkan pulang dalam kondisi umum baik. Gejala demam diperkirakan akan membaik dalam 2-3 hari dengan pengobatan yang diberikan.'
  }
};

// Patient history will be loaded from API

const RMEViewer = () => {
  const router = useRouter();
  const { id } = router.query;
  
  const [rmeData, setRMEData] = useState(mockRMEData);
  const [currentTab, setCurrentTab] = useState('details');
  const [patientHistory, setPatientHistory] = useState<PatientVisitHistory[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // Fetch RME and patient history data when ID is available
  useEffect(() => {
    if (id) {
      // In a real app, fetch data from API
      // Example: fetchRMEData(id).then(data => setRMEData(data));
      
      // For now, we'll use our mock data for RME
      setRMEData(mockRMEData);
      
      // Fetch patient history from our API
      const fetchPatientHistory = async () => {
        setIsHistoryLoading(true);
        try {
          const response = await fetch(`/api/klinik/patient/${mockRMEData.patient.id}/history`);
          
          if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
          }
          
          const data = await response.json();
          if (data && data.success && data.data) {
            setPatientHistory(data.data);
          } else {
            setPatientHistory([]);
          }
          setHistoryError(null);
        } catch (error) {
          console.error('Failed to fetch patient history:', error);
          setHistoryError('Gagal memuat riwayat pasien');
          setPatientHistory([]);
        } finally {
          setIsHistoryLoading(false);
        }
      };
      
      fetchPatientHistory();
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
          <TabsList className="grid grid-cols-2 md:w-[400px]">
            <TabsTrigger value="details" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Detail Medis
            </TabsTrigger>
            <TabsTrigger value="anatomy" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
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
          
          {/* Anatomy Tab */}
          <TabsContent value="anatomy" className="mt-0">
            <Card className="border-red-100">
              <CardContent className="p-6">
                <AnatomyViewer patientId={rmeData.patient.id} readOnly={true} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* Patient Visit History Section */}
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
                onClick={() => {
                  setIsHistoryLoading(true);
                  fetch(`/api/klinik/patient/${mockRMEData.patient.id}/history`)
                    .then(res => res.json())
                    .then(data => {
                      if (data && data.success) {
                        setPatientHistory(data.data);
                        setHistoryError(null);
                      }
                    })
                    .catch(err => console.error(err))
                    .finally(() => setIsHistoryLoading(false));
                }}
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
      </div>
      
      {/* Print Styles - Only applied when printing */}
      <style jsx global>{`
        @media print {
          nav, button, a, header, footer, [role="navigation"], .no-print {
            display: none !important;
          }
          body, .container, main {
            width: 100% !important;
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          * {
            box-shadow: none !important;
            background: white !important;
            color: black !important;
            border-color: #ccc !important;
          }
        }
      `}</style>
    </FarmanesiaDashboardLayout>
  );
};

export default RMEViewer;
