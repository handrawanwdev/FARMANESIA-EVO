import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import {
  FaSearch, FaUserMd, FaNotesMedical, FaArrowRight, FaCalendarAlt, FaHospital,
  FaFileMedical, FaChartBar, FaFilter, FaMale, FaFemale, FaClock, FaStethoscope, 
  FaPrescriptionBottleAlt, FaIdCard, FaHeartbeat, FaProcedures, FaEye
} from 'react-icons/fa';

// Buat komponen dashboard statis terpisah nanti
import PatientHistoryTimeline from '@/components/clinic/rme/PatientHistoryTimeline';

// Import layout
const FarmanesiaDashboardLayout = dynamic(
  () => import('@/components/layouts/farmanesia-dashboard-layout'),
  { ssr: false }
);

interface PatientRecord {
  id: string;
  mrNumber: string;
  name: string;
  age: number;
  gender: string;
  dob: string;
  address: string;
  phone: string;
  insurance: string;
  insuranceNumber: string;
  complaints: string;
  queueNumber: string;
  visitDate: string;
  visitTime: string;
  lastVisit: string;
  primaryDiagnosis: string;
  doctor: string;
}

// Statistik ringkasan RME untuk dashboard
const rmeStats = [
  { 
    title: 'Total Pasien',
    value: '1,450', 
    icon: <FaUserMd className="h-8 w-8 text-red-500" />,
    change: '+12%',
    trend: 'up'
  },
  { 
    title: 'Kunjungan Bulan Ini',
    value: '318', 
    icon: <FaCalendarAlt className="h-8 w-8 text-orange-500" />,
    change: '+8%',
    trend: 'up'
  },
  { 
    title: 'Poli Terbanyak',
    value: 'Umum', 
    icon: <FaHospital className="h-8 w-8 text-red-500" />,
    subvalue: '45% kunjungan'
  },
  { 
    title: 'Diagnosa Tersering',
    value: 'ISPA', 
    icon: <FaStethoscope className="h-8 w-8 text-orange-500" />,
    subvalue: '23% kasus'
  }
];

// Patient Card Component
const PatientCard: React.FC<{ patient: PatientRecord }> = ({ patient }) => {
  return (
    <Card className="border-red-100 overflow-hidden transition-all hover:shadow-md group">
      <CardContent className="p-0">
        <div className="bg-gradient-to-r from-red-50 to-orange-50 group-hover:from-red-100 group-hover:to-orange-100 transition-colors p-4 flex items-start justify-between border-b border-red-100">
          <div className="flex gap-3">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white">
              {patient.gender === 'Pria' ? 
                <FaMale className="h-6 w-6" /> : 
                <FaFemale className="h-6 w-6" />
              }
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">{patient.name}</h3>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <span className="flex items-center">
                  <FaIdCard className="mr-1 text-red-500" size={12} />
                  {patient.mrNumber}
                </span>
                <span>•</span>
                <span>{patient.age} tahun</span>
                <span>•</span>
                <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-200">
                  {patient.insurance}
                </Badge>
              </div>
            </div>
          </div>
          <Link href={`/klinik/poli-umum/rme/${patient.id}`} passHref>
            <Button size="sm" variant="outline" className="border-red-100 text-red-600 hover:bg-red-50">
              <FaEye className="mr-1.5" size={14} /> Detail
            </Button>
          </Link>
        </div>

        <div className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div>
              <div className="text-gray-500 flex items-center">
                <FaFileMedical className="mr-1.5 text-red-500" size={12} />
                Diagnosa Utama
              </div>
              <div className="font-medium">{patient.primaryDiagnosis || '-'}</div>
            </div>
            <div>
              <div className="text-gray-500 flex items-center">
                <FaUserMd className="mr-1.5 text-red-500" size={12} />
                Dokter
              </div>
              <div className="font-medium">{patient.doctor || '-'}</div>
            </div>
            <div>
              <div className="text-gray-500 flex items-center">
                <FaHeartbeat className="mr-1.5 text-red-500" size={12} />
                Keluhan Utama
              </div>
              <div className="line-clamp-1">{patient.complaints || '-'}</div>
            </div>
            <div>
              <div className="text-gray-500 flex items-center">
                <FaClock className="mr-1.5 text-red-500" size={12} />
                Kunjungan Terakhir
              </div>
              <div>{patient.lastVisit || '-'}</div>
            </div>
          </div>

          <div className="pt-2 border-t border-dashed border-red-100">
            <div className="flex justify-between text-xs text-gray-500">
              <span className="flex items-center">
                <FaCalendarAlt className="mr-1 text-red-400" size={10} />
                {patient.visitDate} {patient.visitTime}
              </span>
              {patient.queueNumber && (
                <Badge className="bg-gradient-to-r from-red-600 to-orange-500">
                  Antrian {patient.queueNumber}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const RMEListPage: React.FC = () => {
  const [records, setRecords] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string|null>(null);
  const [activeTab, setActiveTab] = useState('semua');
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    setLoading(true);
    fetch(`/api/klinik/rme/list?q=${encodeURIComponent(search)}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setRecords(data.data);
        else setRecords([]);
        setError(null);
      })
      .catch(() => setError('Gagal memuat data rekam medis'))
      .finally(() => setLoading(false));
  }, [search]);

  // Get mock history for selected patient
  const mockVisitHistory = [
    {
      id: '125',
      date: '2025-02-15',
      doctor: 'dr. Anisa Wijaya, Sp.PD',
      diagnosis: 'Faringitis akut',
      diagnosisCode: 'J02.9',
      medications: [
        { name: 'Paracetamol 500mg', dose: '3x1 tab' },
        { name: 'Amoxicillin 500mg', dose: '3x1 cap' }
      ],
      labResults: [
        { name: 'Darah Lengkap', result: 'Leukosit meningkat', isAbnormal: true }
      ],
      vitalSigns: {
        bloodPressure: '120/80 mmHg',
        heartRate: '88 bpm',
        temperature: '38.2°C'
      },
      notes: 'Pasien dianjurkan istirahat dan minum banyak cairan.'
    },
    {
      id: '118',
      date: '2024-11-22',
      doctor: 'dr. Budi Rahardjo',
      diagnosis: 'Gastritis',
      diagnosisCode: 'K29.7',
      medications: [
        { name: 'Omeprazole 20mg', dose: '1x1 cap' },
        { name: 'Antasida', dose: '3x1 tab' }
      ],
      vitalSigns: {
        bloodPressure: '110/70 mmHg',
        heartRate: '76 bpm',
        temperature: '36.8°C'
      },
      notes: 'Hindari makanan pedas dan asam.'
    },
    {
      id: '94',
      date: '2024-08-05',
      doctor: 'dr. Citra Dewi',
      diagnosis: 'Artritis',
      diagnosisCode: 'M13.9',
      medications: [
        { name: 'Ibuprofen 400mg', dose: '3x1 tab' },
        { name: 'Paracetamol 500mg', dose: '3x1 tab' }
      ],
      vitalSigns: {
        bloodPressure: '130/85 mmHg',
        heartRate: '82 bpm',
        temperature: '37.1°C'
      },
      notes: 'Rujuk ke Spesialis Ortopedi jika tidak membaik.'
    }
  ];

  // Filter patients based on active tab
  const filteredRecords = records.filter(patient => {
    if (activeTab === 'semua') return true;
    if (activeTab === 'pria') return patient.gender === 'Pria';
    if (activeTab === 'wanita') return patient.gender === 'Wanita';
    return true;
  });

  return (
    <FarmanesiaDashboardLayout>
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <Head>
          <title>Rekam Medis Elektronik | FARMANESIA-EVO</title>
        </Head>
        
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-orange-500">
            Rekam Medis Elektronik
          </h1>
          <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
            <FaFileMedical className="mr-2" /> Pasien Baru
          </Button>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {rmeStats.map((stat, index) => (
            <Card key={index} className="border-red-100 hover:shadow-md transition-all">
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">{stat.title}</p>
                    <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
                    {stat.change && (
                      <p className={`text-xs ${stat.trend === 'up' ? 'text-green-500' : 'text-red-500'} mt-1`}>
                        {stat.change} dari bulan lalu
                      </p>
                    )}
                    {stat.subvalue && (
                      <p className="text-xs text-gray-500 mt-1">{stat.subvalue}</p>
                    )}
                  </div>
                  <div className="p-3 rounded-lg bg-gradient-to-br from-red-50 to-orange-50 border border-red-100">
                    {stat.icon}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search and Filters */}
        <Card className="border-red-100 mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Cari nama pasien, No. RM, atau diagnosa..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="border-red-100 focus:ring-red-500 focus:border-orange-500"
                  prefix={<FaSearch className="text-red-500" />}
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="border-orange-100 text-orange-600 hover:bg-orange-50">
                  <FaFilter className="mr-2" /> Filter
                </Button>
                <Button variant="outline" className="border-red-100 text-red-600 hover:bg-red-50">
                  <FaChartBar className="mr-2" /> Laporan
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Patient List */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-red-100 rounded-t-lg overflow-hidden">
              <div className="p-4 border-b border-red-100 flex justify-between items-center">
                <h2 className="font-bold text-gray-800 flex items-center">
                  <FaUserMd className="mr-2 text-red-500" /> Daftar Pasien
                </h2>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
                  <TabsList className="h-8 bg-red-50">
                    <TabsTrigger 
                      value="semua" 
                      className="text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                    >
                      Semua
                    </TabsTrigger>
                    <TabsTrigger 
                      value="pria" 
                      className="text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                    >
                      <FaMale className="mr-1.5" /> Pria
                    </TabsTrigger>
                    <TabsTrigger 
                      value="wanita" 
                      className="text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                    >
                      <FaFemale className="mr-1.5" /> Wanita
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="p-4 grid gap-4">
                {loading ? (
                  <div className="p-8 text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-t-transparent border-red-500 rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-500">Memuat data rekam medis...</p>
                  </div>
                ) : error ? (
                  <div className="p-8 text-center text-red-500">{error}</div>
                ) : filteredRecords.length === 0 ? (
                  <div className="p-8 text-center">
                    <FaNotesMedical className="h-12 w-12 text-red-200 mx-auto mb-3" />
                    <p className="text-gray-500">Tidak ada data rekam medis ditemukan.</p>
                  </div>
                ) : (
                  <>
                    {filteredRecords.map(patient => (
                      <div key={patient.id} onClick={() => setSelectedPatient(patient.id)}>
                        <PatientCard patient={patient} />
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Patient History Timeline */}
          <div className="lg:col-span-1">
            <Card className="border-red-100 h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium flex items-center">
                  <FaHistory className="mr-2 text-red-500" /> 
                  Riwayat Kunjungan
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {selectedPatient ? (
                  <div className="animate-fadeIn">
                    <PatientHistoryTimeline 
                      history={mockVisitHistory} 
                      patientId={selectedPatient} 
                    />
                  </div>
                ) : (
                  <div className="py-12 text-center text-gray-500">
                    <FaUserMd className="h-12 w-12 text-red-200 mx-auto mb-3" />
                    <p>Pilih pasien untuk melihat riwayat kunjungan</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default RMEListPage;
