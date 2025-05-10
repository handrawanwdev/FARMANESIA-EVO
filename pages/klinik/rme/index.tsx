import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/components/ui/use-toast';
import {
  FaSearch, FaUserMd, FaNotesMedical, FaArrowRight, FaCalendarAlt, FaHospital,
  FaFileMedical, FaChartBar, FaFilter, FaMale, FaFemale, FaClock, FaStethoscope, 
  FaPrescriptionBottleAlt, FaIdCard, FaHeartbeat, FaProcedures, FaEye, FaHistory,
  FaUserPlus, FaSyncAlt
} from 'react-icons/fa';

// Komponen dan service
import PatientHistoryTimeline from '@/components/clinic/rme/PatientHistoryTimeline';
import { patientService } from '@/services/clinic/patientService';
import { Patient, PatientVisit } from '@/services/clinic/patientService';

// Import custom klinik layout menggunakan dynamic import yang sudah ada
// Gunakan dynamic import untuk hindari masalah SSR
const KlinikLayout = dynamic(
  () => import('@/components/clinic/layout/KlinikLayout'),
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

// Definisi tipe untuk statistik RME
interface StatItem {
  title: string;
  value: string;
  icon: React.ReactNode;
  change?: string;
  trend?: 'up' | 'down';
  subvalue?: string;
}

// Statistik ringkasan RME untuk dashboard
const defaultRmeStats: StatItem[] = [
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

  // Fetch data pasien menggunakan patientService
  useEffect(() => {
    const fetchPatients = async () => {
      setLoading(true);
      try {
        // Menggunakan service untuk mendapatkan data pasien
        const patientsResponse = await patientService.getAllPatients({
          search: search || undefined
        });
        
        if (patientsResponse.success) {
          setRecords(patientsResponse.data);
          setFromMockData(prev => ({ ...prev, patients: patientsResponse.isFromMock }));
          
          if (patientsResponse.isFromMock) {
            console.log('Using mock patient data');
          }
          
          setError(null);
        } else {
          setRecords([]);
          setError('Gagal memuat data rekam medis');
        }
      } catch (error) {
        console.error('Error fetching patients:', error);
        setError('Gagal memuat data rekam medis');
      } finally {
        setLoading(false);
      }
    };
    
    fetchPatients();
  }, [search]);

  // State untuk menyimpan riwayat kunjungan pasien dari API
  const [patientHistory, setPatientHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(false);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState<boolean>(false);
  const [fromMockData, setFromMockData] = useState<{
    patients: boolean;
    history: boolean;
    stats: boolean;
  }>({ patients: false, history: false, stats: false });

  // Fetch dashboard stats dari API
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoadingStats(true);
        // Menggunakan patientService untuk mendapatkan statistik
        const statsResponse = await patientService.getPatientStatistics();
        
        if (statsResponse.success) {
          setDashboardStats(statsResponse);
          setFromMockData(prev => ({ ...prev, stats: statsResponse.isFromMock }));
          
          if (statsResponse.isFromMock) {
            console.log('Using mock dashboard statistics data');
          }
        } else {
          console.error('Error fetching dashboard data');
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Fetch riwayat pasien menggunakan patientService ketika pasien dipilih
  useEffect(() => {
    const fetchPatientHistory = async () => {
      if (!selectedPatient) {
        setPatientHistory([]);
        return;
      }

      try {
        setLoadingHistory(true);
        // Menggunakan service untuk mendapatkan riwayat kunjungan pasien
        const historyResponse = await patientService.getPatientVisits(selectedPatient);
        
        if (historyResponse.success) {
          setPatientHistory(historyResponse.data);
          setFromMockData(prev => ({ ...prev, history: historyResponse.isFromMock }));
          
          if (historyResponse.isFromMock) {
            console.log('Using mock patient history data');
          }
        } else {
          console.error('Error fetching patient history');
          setPatientHistory([]);
        }
      } catch (error) {
        console.error('Failed to fetch patient history:', error);
        setPatientHistory([]);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchPatientHistory();
  }, [selectedPatient]);
  
  // Fungsi untuk mendaftarkan pasien ke poli
  const registerPatientVisit = async (patientId: string) => {
    try {
      // Navigasi ke halaman pendaftaran dengan ID pasien
      router.push(`/klinik/pendaftaran?patientId=${patientId}`);
    } catch (error) {
      console.error('Error navigating to registration page:', error);
      toast({
        title: "Gagal menuju halaman pendaftaran",
        description: "Terjadi kesalahan saat mencoba menuju halaman pendaftaran.",
        variant: "destructive"
      });
    }
  };

  // Filter patients based on active tab
  const filteredRecords = records.filter(patient => {
    if (activeTab === 'semua') return true;
    if (activeTab === 'pria') return patient.gender === 'Pria';
    if (activeTab === 'wanita') return patient.gender === 'Wanita';
    return true;
  });

  // Update rmeStats dari dashboardStats jika ada
  const rmeStats: StatItem[] = dashboardStats ? [
    { 
      title: 'Total Pasien',
      value: dashboardStats?.totalPatients?.toLocaleString() || '0', 
      icon: <FaUserMd className="h-8 w-8 text-red-500" />,
      change: dashboardStats?.recentVisits?.changePercentage ? `+${dashboardStats.recentVisits.changePercentage}%` : '+5%',
      trend: 'up'
    },
    { 
      title: 'Kunjungan Bulan Ini',
      value: dashboardStats?.visitsTotalCurrentMonth?.toLocaleString() || '0', 
      icon: <FaCalendarAlt className="h-8 w-8 text-orange-500" />,
      change: '+8%',
      trend: 'up'
    },
    { 
      title: 'Poli Terbanyak',
      value: dashboardStats?.polyclinicDistribution?.[0]?.name || 'Umum', 
      icon: <FaHospital className="h-8 w-8 text-red-500" />,
      subvalue: dashboardStats?.polyclinicDistribution?.[0]?.percentage ? `${dashboardStats.polyclinicDistribution[0].percentage}% kunjungan` : '45% kunjungan'
    },
    { 
      title: 'Diagnosa Tersering',
      value: dashboardStats?.topDiagnoses?.[0]?.name || 'ISPA', 
      icon: <FaStethoscope className="h-8 w-8 text-orange-500" />,
      subvalue: dashboardStats?.topDiagnoses?.[0]?.count && dashboardStats?.visitsTotalCurrentMonth ? `${Math.round((dashboardStats.topDiagnoses[0].count / dashboardStats.visitsTotalCurrentMonth) * 100)}% kasus` : '23% kasus'
    }
  ] : defaultRmeStats;

  return (
    <KlinikLayout>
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
          {rmeStats.map((stat: StatItem, index: number) => (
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
                  loadingHistory ? (
                    <div className="py-12 text-center text-gray-500">
                      <div className="animate-spin h-8 w-8 border-4 border-t-transparent border-red-500 rounded-full mx-auto mb-4"></div>
                      <p>Memuat riwayat pasien...</p>
                    </div>
                  ) : patientHistory.length === 0 ? (
                    <div className="py-12 text-center text-gray-500">
                      <FaUserMd className="h-12 w-12 text-red-200 mx-auto mb-3" />
                      <p>Tidak ada riwayat kunjungan</p>
                    </div>
                  ) : (
                    <div className="animate-fadeIn">
                      <PatientHistoryTimeline 
                        history={patientHistory} 
                        patientId={selectedPatient} 
                      />
                    </div>
                  )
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
    </KlinikLayout>
  );
};

export default RMEListPage;
