import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import axios from 'axios';
import { 
  FaStethoscope, 
  FaUserPlus, 
  FaChevronRight, 
  FaSyncAlt, 
  FaUsers,
  FaPrint,
  FaBell,
  FaUserClock
} from 'react-icons/fa';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';

// Import componentes
import PatientHistorySearch, { PatientData, PatientHistoryItem } from '@/components/clinic/PatientHistorySearch';
import PatientQueueList, { PatientQueueItem } from '@/components/clinic/PatientQueueList';
import PatientRegistrationForm from '@/components/clinic/PatientRegistrationForm';

// Import layout
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

// Mock data para antrian
const mockQueues: PatientQueueItem[] = [
  {
    id: '1',
    queueNumber: 'A01',
    patientName: 'Ahmad Rizky',
    medicalRecordNumber: 'RM-2025-001',
    polyclinic: 'Poli Umum',
    doctor: 'dr. Bambang Sutrisno',
    registrationTime: new Date(new Date().setHours(8, 30)),
    estimatedTime: new Date(new Date().setHours(9, 0)),
    status: 'WAITING'
  },
  {
    id: '2',
    queueNumber: 'A02',
    patientName: 'Siti Fatimah',
    medicalRecordNumber: 'RM-2025-045',
    polyclinic: 'Poli Umum',
    doctor: 'dr. Bambang Sutrisno',
    registrationTime: new Date(new Date().setHours(8, 45)),
    estimatedTime: new Date(new Date().setHours(9, 15)),
    status: 'WAITING'
  },
  {
    id: '3',
    queueNumber: 'B01',
    patientName: 'Budi Santoso',
    medicalRecordNumber: 'RM-2024-156',
    polyclinic: 'Poli Gigi',
    doctor: 'drg. Ratna Dewi',
    registrationTime: new Date(new Date().setHours(8, 15)),
    estimatedTime: new Date(new Date().setHours(8, 45)),
    status: 'PROCESSING'
  },
  {
    id: '4',
    queueNumber: 'A03',
    patientName: 'Diana Rahayu',
    medicalRecordNumber: 'RM-2023-089',
    polyclinic: 'Poli Umum',
    doctor: 'dr. Bambang Sutrisno',
    registrationTime: new Date(new Date().setHours(9, 0)),
    estimatedTime: new Date(new Date().setHours(9, 30)),
    status: 'WAITING'
  },
  {
    id: '5',
    queueNumber: 'C01',
    patientName: 'Eko Prasetyo',
    medicalRecordNumber: 'RM-2025-078',
    polyclinic: 'Poli Anak',
    doctor: 'dr. Siti Nurhayati, Sp.A',
    registrationTime: new Date(new Date().setHours(8, 0)),
    estimatedTime: new Date(new Date().setHours(8, 30)),
    status: 'COMPLETED'
  }
];

// Mock data historias médicas
const mockPatientHistory: PatientHistoryItem[] = [
  {
    id: '1',
    date: new Date(new Date().setDate(new Date().getDate() - 5)),
    polyclinic: 'Poli Umum',
    doctor: 'dr. Bambang Sutrisno',
    diagnosis: 'Infeksi Saluran Pernapasan Akut',
    prescriptions: ['Paracetamol 500mg', 'Amoxicillin 500mg', 'Vitamin C 500mg']
  },
  {
    id: '2',
    date: new Date(new Date().setDate(new Date().getDate() - 35)),
    polyclinic: 'Poli Umum',
    doctor: 'dr. Bambang Sutrisno',
    diagnosis: 'Gastroenteritis',
    prescriptions: ['Omeprazole 20mg', 'Ondansetron 4mg']
  },
  {
    id: '3',
    date: new Date(new Date().setMonth(new Date().getMonth() - 3)),
    polyclinic: 'Poli Gigi',
    doctor: 'drg. Ratna Dewi',
    diagnosis: 'Karies Gigi',
    prescriptions: ['Amoxicillin 500mg', 'Paracetamol 500mg']
  }
];

// Mock data paciente
const mockPatient: PatientData = {
  id: '123',
  name: 'Ahmad Rizky',
  medicalRecordNumber: 'RM-2025-001',
  identityNumber: '3275012504890001',
  birthDate: new Date(1989, 3, 25),
  gender: 'Laki-laki',
  address: 'Jl. Melati No. 10, RT 05/RW 02, Kel. Rawamangun, Kec. Pulogadung, Jakarta Timur',
  phone: '081234567890',
  insuranceType: 'BPJS',
  insuranceNumber: '0001234567890',
  lastVisit: new Date(new Date().setDate(new Date().getDate() - 5)),
  history: mockPatientHistory
};

const KlinikPendaftaranPage = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [queueSearchTerm, setQueueSearchTerm] = useState('');
  const [queues, setQueues] = useState<PatientQueueItem[]>(mockQueues);
  const [activeTab, setActiveTab] = useState('registration');
  const [showNewPatientForm, setShowNewPatientForm] = useState(false);
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  
  useEffect(() => {
    // Implementación futura: Cargar datos reales de la API
  }, []);
  
  // Búsqueda de pacientes por NIK/No.RM
  const handlePatientSearch = async (searchType: string, term: string): Promise<PatientData | null> => {
    setIsLoading(true);
    
    try {
      // Implementación futura: Buscar en la API real
      // const response = await axios.get(`/api/clinic/patients/search?type=${searchType}&term=${term}`);
      // return response.data;
      
      // Por ahora, simulamos la respuesta
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simulamos búsqueda exitosa solo para ciertos términos
      if (term === '3275012504890001' || term === 'RM-2025-001') {
        return mockPatient;
      }
      
      return null;
    } catch (error) {
      console.error('Error searching for patient:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };
  
  // Registrar nuevo paciente
  const handleRegisterNew = () => {
    setShowNewPatientForm(true);
    setActiveTab('new-patient');
  };
  
  // Registrar visita para paciente existente
  const handleRegisterVisit = (patientId: string) => {
    setSelectedPatientId(patientId);
    setShowVisitForm(true);
    setActiveTab('new-visit');
  };
  
  // Llamar al paciente en la sala de espera
  const handleCallPatient = (id: string) => {
    // Implementación futura: API para cambiar estado y notificar
    toast({
      title: "Paciente llamado",
      description: "Se ha llamado al paciente a la sala de consulta.",
    });
    
    // Actualizamos localmente el estado
    setQueues(prevQueues => 
      prevQueues.map(queue => 
        queue.id === id 
          ? { ...queue, status: 'PROCESSING' as const } 
          : queue
      )
    );
  };
  
  // Imprimir ticket
  const handlePrintTicket = (id: string) => {
    toast({
      title: "Imprimiendo ticket",
      description: "El ticket se está enviando a la impresora.",
    });
  };

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Pendaftaran Pasien Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #fee2e2;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #ef4444, #f97316);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #dc2626, #ea580c);
        }
      `}</style>
      
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-gradient-to-br from-red-500/10 to-orange-400/5 blur-xl"></div>
        <div className="absolute top-1/3 -left-40 w-80 h-80 rounded-full bg-gradient-to-tr from-orange-400/10 to-red-500/5 blur-xl"></div>
        <div className="absolute -bottom-40 right-1/4 w-96 h-96 rounded-full bg-gradient-to-tl from-orange-400/5 to-red-500/10 blur-xl"></div>
      </div>
      
      <div className="container mx-auto px-4 py-6 space-y-6 mb-24">
        {/* Header Section */}
        <Card className="border-red-100 bg-white shadow-sm overflow-hidden relative">
          {/* Ornamental elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-red-600/10 to-orange-500/10 rounded-bl-full z-0"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-orange-500/10 to-red-600/10 rounded-tr-full z-0"></div>
          
          <div className="absolute top-0 left-6 h-1 w-16 bg-gradient-to-r from-red-600 to-orange-500"></div>
          <div className="absolute bottom-0 right-6 h-1 w-16 bg-gradient-to-r from-orange-500 to-red-600"></div>
          
          <CardContent className="py-6 relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="flex items-center">
                <div className="mr-3 h-10 w-10 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center hover:scale-110 transition-transform duration-300">
                  <FaUserPlus className="text-white text-lg" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                    Pendaftaran Pasien
                  </h1>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    <Link href="/klinik" className="hover:text-red-600 transition-colors flex items-center">
                      <FaStethoscope className="mr-1 h-3 w-3" />
                      <span>Klinik</span>
                    </Link>
                    <FaChevronRight className="mx-2 h-2 w-2" />
                    <span>Pendaftaran</span>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-2 mt-4 md:mt-0">
                <Button 
                  variant="outline" 
                  className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <FaSyncAlt className="mr-2 h-4 w-4" />
                  Refresh Data
                </Button>
                <Button 
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                  onClick={handleRegisterNew}
                >
                  <FaUserPlus className="mr-2 h-4 w-4" />
                  Pasien Baru
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-red-100 hover:shadow-md transition-all">
            <CardContent className="p-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Total Antrian Hari Ini</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">12</h3>
                </div>
                <div className="p-3 bg-red-50 rounded-lg">
                  <FaUserClock className="h-6 w-6 text-red-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-red-100 hover:shadow-md transition-all">
            <CardContent className="p-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Menunggu</p>
                  <h3 className="text-2xl font-bold text-blue-600 mt-1">5</h3>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <FaUsers className="h-6 w-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-red-100 hover:shadow-md transition-all">
            <CardContent className="p-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Dalam Pemeriksaan</p>
                  <h3 className="text-2xl font-bold text-yellow-600 mt-1">3</h3>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <FaStethoscope className="h-6 w-6 text-yellow-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-red-100 hover:shadow-md transition-all">
            <CardContent className="p-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Selesai</p>
                  <h3 className="text-2xl font-bold text-green-600 mt-1">4</h3>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <FaPrint className="h-6 w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Main Content Tabs */}
        <Tabs defaultValue="registration" className="w-full" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-white border border-red-100 p-1 rounded-lg mb-6">
            <TabsTrigger 
              value="registration" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Cari & Daftar Pasien
            </TabsTrigger>
            <TabsTrigger 
              value="queue" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              Antrian
            </TabsTrigger>
            {showNewPatientForm && (
              <TabsTrigger 
                value="new-patient" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Pasien Baru
              </TabsTrigger>
            )}
            {showVisitForm && (
              <TabsTrigger 
                value="new-visit" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Pendaftaran Kunjungan
              </TabsTrigger>
            )}
          </TabsList>
          
          {/* Cari & Daftar Pasien */}
          <TabsContent value="registration" className="space-y-6">
            <PatientHistorySearch 
              isLoading={isLoading}
              onSearch={handlePatientSearch}
              onRegisterNew={handleRegisterNew}
              onRegisterVisit={handleRegisterVisit}
            />
          </TabsContent>
          
          {/* Antrian */}
          <TabsContent value="queue" className="space-y-6">
            <PatientQueueList 
              queues={queues}
              isLoading={isLoading}
              searchTerm={queueSearchTerm}
              onSearchChange={setQueueSearchTerm}
              onCallPatient={handleCallPatient}
              onPrintTicket={handlePrintTicket}
            />
          </TabsContent>
          
          {/* Pasien Baru */}
          <TabsContent value="new-patient" className="space-y-6">
            <PatientRegistrationForm
              onBackClick={() => setActiveTab('registration')}
              onFormSubmit={(data) => {
                console.log('Form submitted:', data);
                toast({
                  title: "Pendaftaran Berhasil",
                  description: `Pasien ${data.fullName} berhasil didaftarkan dengan nomor RM-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}.`,
                  variant: "default"
                });
                setActiveTab('registration');
                
                // Reset form state setelah sukses
                setShowNewPatientForm(false);
              }}
            />
          </TabsContent>
          
          {/* Pendaftaran Kunjungan */}
          <TabsContent value="new-visit" className="space-y-6">
            <Card className="border-red-100 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center text-gray-800">
                  <FaStethoscope className="mr-2 text-red-500" />
                  Formulir Pendaftaran Kunjungan
                </CardTitle>
                <CardDescription>
                  Pendaftaran kunjungan baru untuk pasien
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-10">
                  <p className="text-gray-500">Formulir pendaftaran kunjungan akan tampil di sini.</p>
                  <p className="text-gray-500 mt-2">
                    (Komponen formulir pendaftaran kunjungan belum diimplementasikan)
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default KlinikPendaftaranPage;
