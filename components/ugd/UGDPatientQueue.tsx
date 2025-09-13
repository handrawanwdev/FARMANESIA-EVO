import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FaClock, FaUser, FaBed, FaUserMd, FaAmbulance, FaHeartbeat,
  FaExclamationTriangle, FaCheckCircle, FaTimesCircle, FaArrowRight,
  FaSearch, FaFilter, FaPrint, FaEye, FaEdit, FaPhone
} from 'react-icons/fa';

interface QueuePatient {
  id: string;
  registrationNumber: string;
  name: string;
  age: number;
  gender: string;
  arrivalTime: string;
  triageLevel: 'resuscitation' | 'emergent' | 'urgent' | 'less_urgent' | 'non_urgent';
  chiefComplaint: string;
  assignedDoctor: string;
  assignedNurse: string;
  bedNumber: string;
  estimatedWaitTime: number;
  actualWaitTime: number;
  status: 'waiting' | 'called' | 'in_treatment' | 'completed' | 'transferred' | 'left';
  contactNumber: string;
  emergencyContact: string;
  insurance: string;
  notes: string;
}

const UGDPatientQueue: React.FC = () => {
  const [patients, setPatients] = useState<QueuePatient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<QueuePatient | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterTriage, setFilterTriage] = useState<string>('all');

  // Mock data for demonstration
  useEffect(() => {
    const mockPatients: QueuePatient[] = [
      {
        id: 'UGD001',
        registrationNumber: 'REG-2024-001',
        name: 'Ahmad Santoso',
        age: 45,
        gender: 'Laki-laki',
        arrivalTime: '2024-01-15T14:30:00',
        triageLevel: 'resuscitation',
        chiefComplaint: 'Nyeri dada hebat, sesak napas',
        assignedDoctor: 'Dr. Budi Setiawan, Sp.JP',
        assignedNurse: 'Ns. Sari Dewi',
        bedNumber: 'UGD-01',
        estimatedWaitTime: 0,
        actualWaitTime: 5,
        status: 'in_treatment',
        contactNumber: '081234567890',
        emergencyContact: 'Siti Santoso (Istri) - 081234567891',
        insurance: 'BPJS Kesehatan',
        notes: 'Riwayat hipertensi, kemungkinan STEMI'
      },
      {
        id: 'UGD002',
        registrationNumber: 'REG-2024-002',
        name: 'Siti Rahayu',
        age: 32,
        gender: 'Perempuan',
        arrivalTime: '2024-01-15T14:45:00',
        triageLevel: 'urgent',
        chiefComplaint: 'Luka bakar pada tangan kanan',
        assignedDoctor: 'Dr. Maya Sari, Sp.B',
        assignedNurse: 'Ns. Maya Putri',
        bedNumber: 'UGD-03',
        estimatedWaitTime: 30,
        actualWaitTime: 25,
        status: 'waiting',
        contactNumber: '081234567892',
        emergencyContact: 'Budi Rahayu (Suami) - 081234567893',
        insurance: 'Asuransi Swasta',
        notes: 'Luka bakar derajat 2, perlu debridement'
      },
      {
        id: 'UGD003',
        registrationNumber: 'REG-2024-003',
        name: 'Budi Hartono',
        age: 28,
        gender: 'Laki-laki',
        arrivalTime: '2024-01-15T15:00:00',
        triageLevel: 'less_urgent',
        chiefComplaint: 'Demam tinggi, sakit kepala',
        assignedDoctor: 'Dr. Rina Sari, Sp.PD',
        assignedNurse: 'Ns. Rina Sari',
        bedNumber: 'UGD-05',
        estimatedWaitTime: 60,
        actualWaitTime: 45,
        status: 'called',
        contactNumber: '081234567894',
        emergencyContact: 'Maya Hartono (Istri) - 081234567895',
        insurance: 'BPJS Kesehatan',
        notes: 'Kemungkinan infeksi virus, observasi'
      },
      {
        id: 'UGD004',
        registrationNumber: 'REG-2024-004',
        name: 'Dewi Lestari',
        age: 65,
        gender: 'Perempuan',
        arrivalTime: '2024-01-15T15:15:00',
        triageLevel: 'emergent',
        chiefComplaint: 'Pusing berputar, mual muntah',
        assignedDoctor: 'Dr. Agus Wijaya, Sp.S',
        assignedNurse: 'Ns. Dewi Sari',
        bedNumber: 'UGD-02',
        estimatedWaitTime: 10,
        actualWaitTime: 8,
        status: 'in_treatment',
        contactNumber: '081234567896',
        emergencyContact: 'Andi Lestari (Anak) - 081234567897',
        insurance: 'BPJS Kesehatan',
        notes: 'Kemungkinan stroke, perlu CT scan'
      }
    ];
    setPatients(mockPatients);
  }, []);

  const getTriageLevelInfo = (level: string) => {
    switch (level) {
      case 'resuscitation':
        return { label: 'Resusitasi', color: 'bg-red-600 text-white', priority: 1 };
      case 'emergent':
        return { label: 'Emergensi', color: 'bg-orange-500 text-white', priority: 2 };
      case 'urgent':
        return { label: 'Mendesak', color: 'bg-yellow-500 text-white', priority: 3 };
      case 'less_urgent':
        return { label: 'Kurang Mendesak', color: 'bg-green-500 text-white', priority: 4 };
      case 'non_urgent':
        return { label: 'Tidak Mendesak', color: 'bg-blue-500 text-white', priority: 5 };
      default:
        return { label: 'Unknown', color: 'bg-gray-500 text-white', priority: 6 };
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'waiting':
        return { label: 'Menunggu', color: 'bg-yellow-100 text-yellow-800', icon: FaClock };
      case 'called':
        return { label: 'Dipanggil', color: 'bg-blue-100 text-blue-800', icon: FaPhone };
      case 'in_treatment':
        return { label: 'Dalam Perawatan', color: 'bg-green-100 text-green-800', icon: FaUserMd };
      case 'completed':
        return { label: 'Selesai', color: 'bg-gray-100 text-gray-800', icon: FaCheckCircle };
      case 'transferred':
        return { label: 'Dirujuk', color: 'bg-purple-100 text-purple-800', icon: FaAmbulance };
      case 'left':
        return { label: 'Pulang Paksa', color: 'bg-red-100 text-red-800', icon: FaTimesCircle };
      default:
        return { label: 'Unknown', color: 'bg-gray-100 text-gray-800', icon: FaClock };
    }
  };

  const filteredPatients = patients
    .filter(patient => {
      const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           patient.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           patient.chiefComplaint.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || patient.status === filterStatus;
      const matchesTriage = filterTriage === 'all' || patient.triageLevel === filterTriage;
      return matchesSearch && matchesStatus && matchesTriage;
    })
    .sort((a, b) => {
      // Sort by triage priority first, then by arrival time
      const aPriority = getTriageLevelInfo(a.triageLevel).priority;
      const bPriority = getTriageLevelInfo(b.triageLevel).priority;
      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }
      return new Date(a.arrivalTime).getTime() - new Date(b.arrivalTime).getTime();
    });

  const updatePatientStatus = (patientId: string, newStatus: string) => {
    setPatients(patients.map(p => 
      p.id === patientId ? { ...p, status: newStatus as any } : p
    ));
  };

  const calculateWaitTime = (arrivalTime: string) => {
    const arrival = new Date(arrivalTime);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - arrival.getTime()) / (1000 * 60));
    return diffInMinutes;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-red-700">
            <div className="flex items-center">
              <FaClock className="mr-2" />
              Antrian Pasien UGD
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="border-red-200 hover:bg-red-50">
                <FaPrint className="mr-2 h-3 w-3" />
                Cetak Antrian
              </Button>
              <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600">
                <FaUser className="mr-2 h-4 w-4" />
                Registrasi Baru
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Queue Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {patients.filter(p => p.status === 'waiting').length}
                </div>
                <div className="text-sm text-blue-700">Menunggu</div>
              </div>
            </div>
            <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {patients.filter(p => p.status === 'called').length}
                </div>
                <div className="text-sm text-yellow-700">Dipanggil</div>
              </div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {patients.filter(p => p.status === 'in_treatment').length}
                </div>
                <div className="text-sm text-green-700">Dalam Perawatan</div>
              </div>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {patients.filter(p => p.status === 'transferred').length}
                </div>
                <div className="text-sm text-purple-700">Dirujuk</div>
              </div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600">
                  {patients.filter(p => p.status === 'completed').length}
                </div>
                <div className="text-sm text-gray-700">Selesai</div>
              </div>
            </div>
            <div className="bg-red-50 p-3 rounded-lg border border-red-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {Math.round(patients.reduce((acc, p) => acc + calculateWaitTime(p.arrivalTime), 0) / patients.length)}
                </div>
                <div className="text-sm text-red-700">Rata-rata Tunggu (menit)</div>
              </div>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Cari berdasarkan nama, nomor registrasi, atau keluhan..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="waiting">Menunggu</SelectItem>
                <SelectItem value="called">Dipanggil</SelectItem>
                <SelectItem value="in_treatment">Dalam Perawatan</SelectItem>
                <SelectItem value="completed">Selesai</SelectItem>
                <SelectItem value="transferred">Dirujuk</SelectItem>
                <SelectItem value="left">Pulang Paksa</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterTriage} onValueChange={setFilterTriage}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter Triase" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Level</SelectItem>
                <SelectItem value="resuscitation">Resusitasi</SelectItem>
                <SelectItem value="emergent">Emergensi</SelectItem>
                <SelectItem value="urgent">Mendesak</SelectItem>
                <SelectItem value="less_urgent">Kurang Mendesak</SelectItem>
                <SelectItem value="non_urgent">Tidak Mendesak</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Patient Queue List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-red-100 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center text-red-700">
              <FaUser className="mr-2" />
              Daftar Antrian ({filteredPatients.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-96 overflow-y-auto">
            {filteredPatients.map((patient, index) => {
              const triageInfo = getTriageLevelInfo(patient.triageLevel);
              const statusInfo = getStatusInfo(patient.status);
              const StatusIcon = statusInfo.icon;
              const waitTime = calculateWaitTime(patient.arrivalTime);
              
              return (
                <div 
                  key={patient.id}
                  className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                    selectedPatient?.id === patient.id ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-red-200'
                  }`}
                  onClick={() => setSelectedPatient(patient)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="bg-red-100 text-red-600 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{patient.name}</h4>
                        <p className="text-sm text-gray-600">{patient.registrationNumber}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge className={triageInfo.color}>
                        {triageInfo.label}
                      </Badge>
                      <Badge className={statusInfo.color}>
                        <StatusIcon className="mr-1 h-3 w-3" />
                        {statusInfo.label}
                      </Badge>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-700 mb-2">{patient.chiefComplaint}</p>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                    <div>
                      <FaClock className="inline mr-1" />
                      Tunggu: {waitTime} menit
                    </div>
                    <div>
                      <FaBed className="inline mr-1" />
                      {patient.bedNumber}
                    </div>
                    <div>
                      <FaUserMd className="inline mr-1" />
                      {patient.assignedDoctor}
                    </div>
                    <div>
                      <FaHeartbeat className="inline mr-1" />
                      {patient.assignedNurse}
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mt-3">
                    {patient.status === 'waiting' && (
                      <Button 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          updatePatientStatus(patient.id, 'called');
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Panggil
                      </Button>
                    )}
                    {patient.status === 'called' && (
                      <Button 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          updatePatientStatus(patient.id, 'in_treatment');
                        }}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        Mulai Perawatan
                      </Button>
                    )}
                    {patient.status === 'in_treatment' && (
                      <Button 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          updatePatientStatus(patient.id, 'completed');
                        }}
                        className="bg-gray-600 hover:bg-gray-700 text-white"
                      >
                        Selesai
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Patient Detail */}
        <Card className="border-red-100 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-red-700">
              <div className="flex items-center">
                <FaEye className="mr-2" />
                Detail Pasien
              </div>
              {selectedPatient && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="border-red-200 hover:bg-red-50">
                    <FaEdit className="mr-2 h-3 w-3" />
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" className="border-red-200 hover:bg-red-50">
                    <FaPrint className="mr-2 h-3 w-3" />
                    Cetak
                  </Button>
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedPatient ? (
              <div className="space-y-4">
                {/* Patient Basic Info */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Nama Lengkap</label>
                    <p className="text-gray-900">{selectedPatient.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">No. Registrasi</label>
                    <p className="text-gray-900">{selectedPatient.registrationNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Umur / Jenis Kelamin</label>
                    <p className="text-gray-900">{selectedPatient.age} tahun / {selectedPatient.gender}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Waktu Kedatangan</label>
                    <p className="text-gray-900">{new Date(selectedPatient.arrivalTime).toLocaleString('id-ID')}</p>
                  </div>
                </div>

                {/* Triage and Status */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Level Triase</label>
                    <Badge className={`${getTriageLevelInfo(selectedPatient.triageLevel).color} mt-1`}>
                      {getTriageLevelInfo(selectedPatient.triageLevel).label}
                    </Badge>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Status Saat Ini</label>
                    <Badge className={`${getStatusInfo(selectedPatient.status).color} mt-1`}>
                      {getStatusInfo(selectedPatient.status).label}
                    </Badge>
                  </div>
                </div>

                {/* Medical Info */}
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Keluhan Utama</label>
                    <p className="text-gray-900 p-2 bg-gray-50 rounded">{selectedPatient.chiefComplaint}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Catatan</label>
                    <p className="text-gray-900 p-2 bg-gray-50 rounded">{selectedPatient.notes}</p>
                  </div>
                </div>

                {/* Assignment Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Dokter Penanggung Jawab</label>
                    <p className="text-gray-900">{selectedPatient.assignedDoctor}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Perawat</label>
                    <p className="text-gray-900">{selectedPatient.assignedNurse}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Tempat Tidur</label>
                    <p className="text-gray-900">{selectedPatient.bedNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Asuransi</label>
                    <p className="text-gray-900">{selectedPatient.insurance}</p>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-3">Informasi Kontak</h4>
                  <div className="space-y-2">
                    <div>
                      <label className="text-sm font-medium text-gray-700">No. Telepon</label>
                      <p className="text-gray-900">{selectedPatient.contactNumber}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Kontak Darurat</label>
                      <p className="text-gray-900">{selectedPatient.emergencyContact}</p>
                    </div>
                  </div>
                </div>

                {/* Wait Time Info */}
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-3">Informasi Waktu</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Estimasi Tunggu</label>
                      <p className="text-gray-900">{selectedPatient.estimatedWaitTime} menit</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Waktu Tunggu Aktual</label>
                      <p className="text-gray-900">{calculateWaitTime(selectedPatient.arrivalTime)} menit</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FaUser className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p>Pilih pasien dari antrian untuk melihat detail</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UGDPatientQueue;
