import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import KlinikLayout from '@/components/clinic/layout/KlinikLayout';
import WardManagement from '@/components/inpatient/WardManagement';
import AdmissionForm from '@/components/inpatient/AdmissionForm';
import DischargeForm from '@/components/inpatient/DischargeForm';
import NursingStation from '@/components/inpatient/NursingStation';
import WardInventory from '@/components/inpatient/WardInventory';
import BedManagement from '@/components/inpatient/BedManagement';
import PatientMonitoring from '@/components/inpatient/PatientMonitoring';
import MedicationAdministration from '@/components/inpatient/MedicationAdministration';
import InpatientReports from '@/components/inpatient/InpatientReports';
import { 
  Bed, 
  Users, 
  UserPlus, 
  UserMinus, 
  Activity,
  Stethoscope,
  Pill,
  FileText,
  TrendingUp,
  Calendar,
  Clock,
  Package,
  Bell,
  CheckCircle,
  AlertCircle,
  X,
  Phone,
  MapPin,
  Heart,
  Thermometer,
  Eye,
  Clipboard
} from 'lucide-react';

const InpatientDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedReferral, setSelectedReferral] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Mock data
  const wardStats = {
    totalBeds: 120,
    occupiedBeds: 95,
    availableBeds: 25,
    admissionsToday: 8,
    dischargesToday: 5,
    criticalPatients: 3
  };

  const wards = [
    { 
      id: 1, 
      name: 'Bangsal Penyakit Dalam', 
      totalBeds: 30, 
      occupied: 22, 
      available: 8,
      criticalPatients: 1,
      nurseInCharge: 'Ns. Sari Dewi'
    },
    { 
      id: 2, 
      name: 'Bangsal Bedah', 
      totalBeds: 25, 
      occupied: 22, 
      available: 3,
      criticalPatients: 2,
      nurseInCharge: 'Ns. Budi Santoso'
    },
    { 
      id: 3, 
      name: 'Bangsal Anak', 
      totalBeds: 20, 
      occupied: 15, 
      available: 5,
      criticalPatients: 0,
      nurseInCharge: 'Ns. Maya Putri'
    },
    { 
      id: 4, 
      name: 'Bangsal Kebidanan', 
      totalBeds: 18, 
      occupied: 14, 
      available: 4,
      criticalPatients: 0,
      nurseInCharge: 'Ns. Rina Wati'
    },
    { 
      id: 5, 
      name: 'ICU', 
      totalBeds: 12, 
      occupied: 11, 
      available: 1,
      criticalPatients: 11,
      nurseInCharge: 'Ns. Ahmad Fauzi'
    },
    { 
      id: 6, 
      name: 'ICCU', 
      totalBeds: 8, 
      occupied: 8, 
      available: 0,
      criticalPatients: 8,
      nurseInCharge: 'Ns. Dian Sari'
    }
  ];

  const recentAdmissions = [
    { id: 1, name: 'Ahmad Santoso', ward: 'Penyakit Dalam', bed: 'A-15', time: '14:30', diagnosis: 'Pneumonia' },
    { id: 2, name: 'Siti Nurhaliza', ward: 'ICU', bed: 'ICU-3', time: '13:45', diagnosis: 'Respiratory Failure' },
    { id: 3, name: 'Budi Prasetyo', ward: 'Bedah', bed: 'B-8', time: '12:20', diagnosis: 'Post Op Appendectomy' }
  ];

  // Mock data for referral/transfer requests
  const referralRequests = [
    {
      id: 1,
      patientName: 'Maria Sari',
      patientId: 'P2025001',
      age: 45,
      gender: 'P',
      source: 'UGD',
      referringDoctor: 'Dr. Eko Prasetyo, Sp.Em',
      requestTime: '2025-01-15 15:30',
      diagnosis: 'Acute Myocardial Infarction',
      urgency: 'critical',
      requestedWard: 'ICCU',
      status: 'pending',
      notes: 'Pasien memerlukan monitoring intensif, sudah diberikan trombolisis',
      // Extended details
      contactInfo: {
        phone: '081234567890',
        emergencyContact: 'Suami - Budi Sari (081987654321)',
        address: 'Jl. Merdeka No. 123, Jakarta Pusat'
      },
      medicalHistory: {
        allergies: 'Aspirin, Penicillin',
        chronicConditions: 'Hipertensi, Diabetes Mellitus Tipe 2',
        previousSurgeries: 'Tidak ada',
        currentMedications: 'Amlodipine 10mg, Metformin 500mg'
      },
      vitalSigns: {
        bloodPressure: '180/110 mmHg',
        heartRate: '110 bpm',
        temperature: '37.2°C',
        respiratoryRate: '24/min',
        oxygenSaturation: '92%',
        consciousness: 'Compos Mentis'
      },
      clinicalFindings: {
        chiefComplaint: 'Nyeri dada hebat sejak 2 jam yang lalu',
        physicalExam: 'Tampak sesak, diaphoresis, nyeri dada substernal',
        labResults: 'Troponin I: 15.2 ng/mL (N: <0.04), CK-MB: 45 U/L',
        imaging: 'EKG: ST elevasi di lead II, III, aVF (Inferior STEMI)'
      },
      treatmentGiven: [
        'Oksigen 4L/menit via nasal kanul',
        'ISDN 5mg sublingual',
        'Aspirin 160mg chewed',
        'Clopidogrel 600mg loading dose',
        'Morfin 2mg IV untuk nyeri'
      ],
      insurance: {
        type: 'BPJS Kesehatan',
        number: '0001234567890',
        class: 'Kelas I'
      }
    },
    {
      id: 2,
      patientName: 'Budi Santoso',
      patientId: 'P2025002',
      age: 32,
      gender: 'L',
      source: 'Poli Bedah',
      referringDoctor: 'Dr. Dedi Kurnia, Sp.B',
      requestTime: '2025-01-15 14:45',
      diagnosis: 'Appendicitis Perforata',
      urgency: 'urgent',
      requestedWard: 'Bangsal Bedah',
      status: 'approved',
      notes: 'Post operasi appendectomy, memerlukan observasi 24 jam',
      contactInfo: {
        phone: '081234567891',
        emergencyContact: 'Istri - Sari Santoso (081987654322)',
        address: 'Jl. Sudirman No. 45, Jakarta Selatan'
      },
      medicalHistory: {
        allergies: 'Tidak ada',
        chronicConditions: 'Tidak ada',
        previousSurgeries: 'Tidak ada',
        currentMedications: 'Tidak ada'
      },
      vitalSigns: {
        bloodPressure: '120/80 mmHg',
        heartRate: '88 bpm',
        temperature: '36.8°C',
        respiratoryRate: '18/min',
        oxygenSaturation: '98%',
        consciousness: 'Compos Mentis'
      },
      clinicalFindings: {
        chiefComplaint: 'Nyeri perut kanan bawah sejak 1 hari',
        physicalExam: 'Post operasi appendectomy, luka operasi baik',
        labResults: 'Leukosit: 12.000/μL, Hb: 12.5 g/dL',
        imaging: 'USG: Appendix perforata, CT Scan: Post appendectomy'
      },
      treatmentGiven: [
        'Appendectomy laparoskopi',
        'Antibiotik Ceftriaxone 1g IV',
        'Analgetik Ketorolac 30mg IV',
        'Infus RL 20 tpm'
      ],
      insurance: {
        type: 'Asuransi Swasta',
        number: 'AS001234567',
        class: 'Platinum'
      }
    },
    {
      id: 3,
      patientName: 'Dewi Lestari',
      patientId: 'P2025003',
      age: 28,
      gender: 'P',
      source: 'Poli Anak',
      referringDoctor: 'Dr. Fitri Handayani, Sp.A',
      requestTime: '2025-01-15 13:20',
      diagnosis: 'Pneumonia Berat',
      urgency: 'urgent',
      requestedWard: 'Bangsal Anak',
      status: 'pending',
      notes: 'Anak 5 tahun dengan sesak napas, saturasi oksigen 88%'
    },
    {
      id: 4,
      patientName: 'Ahmad Fauzi',
      patientId: 'P2025004',
      age: 55,
      gender: 'L',
      source: 'Poli Jantung',
      referringDoctor: 'Dr. Ahmad Santoso, Sp.JP',
      requestTime: '2025-01-15 12:15',
      diagnosis: 'Heart Failure NYHA III',
      urgency: 'moderate',
      requestedWard: 'Bangsal Penyakit Dalam',
      status: 'approved',
      notes: 'Dekompensasi jantung, memerlukan titrasi diuretik'
    },
    {
      id: 5,
      patientName: 'Siti Nurhaliza',
      patientId: 'P2025005',
      age: 38,
      gender: 'P',
      source: 'UGD',
      referringDoctor: 'Dr. Sari Dewi, Sp.Em',
      requestTime: '2025-01-15 11:30',
      diagnosis: 'Stroke Iskemik Akut',
      urgency: 'critical',
      requestedWard: 'ICU',
      status: 'in_process',
      notes: 'Onset 2 jam, sudah diberikan trombolisis, GCS 12'
    },
    {
      id: 6,
      patientName: 'Rina Wati',
      patientId: 'P2025006',
      age: 42,
      gender: 'P',
      source: 'Poli Umum',
      referringDoctor: 'Dr. Maya Sari, Sp.PD',
      requestTime: '2025-01-15 10:45',
      diagnosis: 'Diabetes Mellitus dengan Komplikasi',
      urgency: 'moderate',
      requestedWard: 'Bangsal Penyakit Dalam',
      status: 'pending',
      notes: 'Gula darah tidak terkontrol, HbA1c 12%, ada tanda nefropati'
    }
  ];

  // Mock data for nursing staff schedule
  const getCurrentShift = () => {
    const hour = new Date().getHours();
    if (hour >= 7 && hour < 15) return 'pagi';
    if (hour >= 15 && hour < 23) return 'sore';
    return 'malam';
  };

  const nursingStaff = {
    pagi: [
      {
        id: 1,
        name: 'Ns. Sari Dewi, S.Kep',
        position: 'Kepala Shift',
        ward: 'Bangsal Penyakit Dalam',
        experience: '8 tahun',
        specialization: 'Critical Care',
        phone: '081234567890',
        status: 'active',
        patients: 8
      },
      {
        id: 2,
        name: 'Ns. Budi Santoso, S.Kep',
        position: 'Perawat Senior',
        ward: 'Bangsal Bedah',
        experience: '6 tahun',
        specialization: 'Surgical Care',
        phone: '081234567891',
        status: 'active',
        patients: 6
      },
      {
        id: 3,
        name: 'Ns. Maya Putri, S.Kep',
        position: 'Perawat',
        ward: 'Bangsal Anak',
        experience: '4 tahun',
        specialization: 'Pediatric Care',
        phone: '081234567892',
        status: 'active',
        patients: 5
      },
      {
        id: 4,
        name: 'Ns. Rina Wati, S.Kep',
        position: 'Perawat',
        ward: 'Bangsal Kebidanan',
        experience: '5 tahun',
        specialization: 'Maternity Care',
        phone: '081234567893',
        status: 'active',
        patients: 4
      },
      {
        id: 5,
        name: 'Ns. Ahmad Fauzi, S.Kep',
        position: 'Perawat ICU',
        ward: 'ICU',
        experience: '7 tahun',
        specialization: 'Intensive Care',
        phone: '081234567894',
        status: 'active',
        patients: 3
      },
      {
        id: 6,
        name: 'Ns. Dian Sari, S.Kep',
        position: 'Perawat ICCU',
        ward: 'ICCU',
        experience: '6 tahun',
        specialization: 'Cardiac Care',
        phone: '081234567895',
        status: 'active',
        patients: 2
      }
    ],
    sore: [
      {
        id: 7,
        name: 'Ns. Indra Wijaya, S.Kep',
        position: 'Kepala Shift',
        ward: 'Bangsal Penyakit Dalam',
        experience: '7 tahun',
        specialization: 'Internal Medicine',
        phone: '081234567896',
        status: 'active',
        patients: 8
      },
      {
        id: 8,
        name: 'Ns. Lestari Sari, S.Kep',
        position: 'Perawat Senior',
        ward: 'Bangsal Bedah',
        experience: '5 tahun',
        specialization: 'Post-Op Care',
        phone: '081234567897',
        status: 'active',
        patients: 6
      },
      {
        id: 9,
        name: 'Ns. Dewi Anggraini, S.Kep',
        position: 'Perawat',
        ward: 'Bangsal Anak',
        experience: '3 tahun',
        specialization: 'Pediatric Care',
        phone: '081234567898',
        status: 'active',
        patients: 5
      },
      {
        id: 10,
        name: 'Ns. Fitri Handayani, S.Kep',
        position: 'Perawat',
        ward: 'Bangsal Kebidanan',
        experience: '4 tahun',
        specialization: 'Maternity Care',
        phone: '081234567899',
        status: 'active',
        patients: 4
      }
    ],
    malam: [
      {
        id: 11,
        name: 'Ns. Agus Setiawan, S.Kep',
        position: 'Kepala Shift',
        ward: 'Bangsal Penyakit Dalam',
        experience: '9 tahun',
        specialization: 'Night Care',
        phone: '081234567800',
        status: 'active',
        patients: 6
      },
      {
        id: 12,
        name: 'Ns. Putri Maharani, S.Kep',
        position: 'Perawat Senior',
        ward: 'ICU',
        experience: '6 tahun',
        specialization: 'Critical Care',
        phone: '081234567801',
        status: 'active',
        patients: 4
      },
      {
        id: 13,
        name: 'Ns. Rudi Hartono, S.Kep',
        position: 'Perawat',
        ward: 'ICCU',
        experience: '5 tahun',
        specialization: 'Cardiac Care',
        phone: '081234567802',
        status: 'active',
        patients: 3
      }
    ]
  };

  const currentShift = getCurrentShift();
  const currentNursingStaff = nursingStaff[currentShift];

  const getShiftText = (shift: string) => {
    switch (shift) {
      case 'pagi': return 'Pagi (07:00 - 15:00)';
      case 'sore': return 'Sore (15:00 - 23:00)';
      case 'malam': return 'Malam (23:00 - 07:00)';
      default: return shift;
    }
  };

  const getOccupancyColor = (occupied: number, total: number) => {
    const percentage = (occupied / total) * 100;
    if (percentage >= 90) return 'bg-red-100 text-red-800 border-red-200';
    if (percentage >= 75) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-green-100 text-green-800 border-green-200';
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'urgent': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'in_process': return 'bg-blue-100 text-blue-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Menunggu';
      case 'approved': return 'Disetujui';
      case 'in_process': return 'Proses';
      case 'rejected': return 'Ditolak';
      default: return status;
    }
  };

  const getUrgencyText = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'Kritis';
      case 'urgent': return 'Mendesak';
      case 'moderate': return 'Sedang';
      default: return urgency;
    }
  };

  const handleShowDetail = (referral: any) => {
    setSelectedReferral(referral);
    setShowDetailModal(true);
  };

  const handleCloseDetail = () => {
    setSelectedReferral(null);
    setShowDetailModal(false);
  };

  return (
    <KlinikLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-blue-100 p-3 rounded-full mr-4">
              <Bed className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manajemen Rawat Inap & Bangsal</h1>
              <p className="text-gray-600">Sistem pengelolaan pasien rawat inap terintegrasi</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', name: 'Overview', icon: Activity },
              { id: 'wards', name: 'Bangsal', icon: Bed },
              { id: 'admissions', name: 'Admisi', icon: UserPlus },
              { id: 'discharges', name: 'Pulang', icon: UserMinus },
              { id: 'nursing', name: 'Keperawatan', icon: Stethoscope },
              { id: 'inventory', name: 'Inventory', icon: Package },
              { id: 'reports', name: 'Laporan', icon: FileText }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4 mr-2" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600">Total Bed</p>
                      <p className="text-2xl font-bold text-blue-700">{wardStats.totalBeds}</p>
                    </div>
                    <Bed className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-600">Terisi</p>
                      <p className="text-2xl font-bold text-red-700">{wardStats.occupiedBeds}</p>
                    </div>
                    <Users className="w-8 h-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600">Tersedia</p>
                      <p className="text-2xl font-bold text-green-700">{wardStats.availableBeds}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-purple-200 bg-purple-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-600">Masuk Hari Ini</p>
                      <p className="text-2xl font-bold text-purple-700">{wardStats.admissionsToday}</p>
                    </div>
                    <UserPlus className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-orange-600">Pulang Hari Ini</p>
                      <p className="text-2xl font-bold text-orange-700">{wardStats.dischargesToday}</p>
                    </div>
                    <UserMinus className="w-8 h-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-yellow-200 bg-yellow-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-600">Pasien Kritis</p>
                      <p className="text-2xl font-bold text-yellow-700">{wardStats.criticalPatients}</p>
                    </div>
                    <AlertCircle className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Ward Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Status Bangsal</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {wards.map((ward) => (
                    <div key={ward.id} className="p-4 border rounded-lg bg-white">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-800">{ward.name}</h4>
                        <Badge className={getOccupancyColor(ward.occupied, ward.totalBeds)}>
                          {Math.round((ward.occupied / ward.totalBeds) * 100)}%
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Terisi:</span>
                          <span className="font-medium">{ward.occupied}/{ward.totalBeds}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Tersedia:</span>
                          <span className="font-medium text-green-600">{ward.available}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Kritis:</span>
                          <span className="font-medium text-red-600">{ward.criticalPatients}</span>
                        </div>
                        <div className="pt-2 border-t">
                          <p className="text-xs text-gray-500">Penanggung Jawab:</p>
                          <p className="text-sm font-medium">{ward.nurseInCharge}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Admissions */}
            <Card>
              <CardHeader>
                <CardTitle>Admisi Terbaru</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentAdmissions.map((admission) => (
                    <div key={admission.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 p-2 rounded-full">
                          <UserPlus className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{admission.name}</p>
                          <p className="text-sm text-gray-600">{admission.ward} - Bed {admission.bed}</p>
                          <p className="text-xs text-gray-500">{admission.diagnosis}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{admission.time}</p>
                        <Badge className="bg-green-100 text-green-800">Aktif</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Referral/Transfer Requests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Daftar Rujukan & Transfer ke Rawat Inap
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-gray-50">
                        <th className="text-left p-3 font-medium text-gray-700">Pasien</th>
                        <th className="text-left p-3 font-medium text-gray-700">Sumber</th>
                        <th className="text-left p-3 font-medium text-gray-700">Dokter Perujuk</th>
                        <th className="text-left p-3 font-medium text-gray-700">Diagnosis</th>
                        <th className="text-left p-3 font-medium text-gray-700">Tingkat Urgensi</th>
                        <th className="text-left p-3 font-medium text-gray-700">Bangsal Tujuan</th>
                        <th className="text-left p-3 font-medium text-gray-700">Status</th>
                        <th className="text-left p-3 font-medium text-gray-700">Waktu</th>
                        <th className="text-left p-3 font-medium text-gray-700">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {referralRequests.map((request) => (
                        <tr key={request.id} className="border-b hover:bg-gray-50">
                          <td className="p-3">
                            <div>
                              <p className="font-medium text-gray-900">{request.patientName}</p>
                              <p className="text-xs text-gray-500">{request.patientId} • {request.gender} • {request.age} thn</p>
                            </div>
                          </td>
                          <td className="p-3">
                            <Badge className={`${
                              request.source === 'UGD' ? 'bg-red-100 text-red-800' : 
                              request.source.includes('Poli') ? 'bg-blue-100 text-blue-800' : 
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {request.source}
                            </Badge>
                          </td>
                          <td className="p-3">
                            <p className="text-sm text-gray-900">{request.referringDoctor}</p>
                          </td>
                          <td className="p-3">
                            <p className="text-sm text-gray-900">{request.diagnosis}</p>
                          </td>
                          <td className="p-3">
                            <Badge className={getUrgencyColor(request.urgency)}>
                              {getUrgencyText(request.urgency)}
                            </Badge>
                          </td>
                          <td className="p-3">
                            <p className="text-sm text-gray-900">{request.requestedWard}</p>
                          </td>
                          <td className="p-3">
                            <Badge className={getStatusColor(request.status)}>
                              {getStatusText(request.status)}
                            </Badge>
                          </td>
                          <td className="p-3">
                            <p className="text-xs text-gray-600">
                              {new Date(request.requestTime).toLocaleDateString('id-ID', {
                                day: '2-digit',
                                month: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </td>
                          <td className="p-3">
                            <div className="flex space-x-1">
                              {request.status === 'pending' && (
                                <>
                                  <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 text-xs">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Setujui
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="px-2 py-1 text-xs"
                                    onClick={() => handleShowDetail(request)}
                                  >
                                    Detail
                                  </Button>
                                </>
                              )}
                              {request.status === 'approved' && (
                                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 text-xs">
                                  <UserPlus className="w-3 h-3 mr-1" />
                                  Admisi
                                </Button>
                              )}
                              {request.status === 'in_process' && (
                                <Button size="sm" variant="outline" className="px-2 py-1 text-xs">
                                  <Clock className="w-3 h-3 mr-1" />
                                  Monitor
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Summary Stats */}
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-yellow-600">
                        {referralRequests.filter(r => r.status === 'pending').length}
                      </p>
                      <p className="text-xs text-gray-600">Menunggu Persetujuan</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">
                        {referralRequests.filter(r => r.urgency === 'critical').length}
                      </p>
                      <p className="text-xs text-gray-600">Kasus Kritis</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">
                        {referralRequests.filter(r => r.source === 'UGD').length}
                      </p>
                      <p className="text-xs text-gray-600">Dari UGD</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">
                        {referralRequests.filter(r => r.source.includes('Poli')).length}
                      </p>
                      <p className="text-xs text-gray-600">Dari Poli</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Nursing Staff Schedule */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Stethoscope className="w-5 h-5 mr-2" />
                  Perawat Bertugas - Shift {getShiftText(currentShift)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {currentNursingStaff.map((nurse) => (
                    <div key={nurse.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center">
                          <div className="bg-blue-100 p-2 rounded-full mr-3">
                            <Users className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{nurse.name}</h4>
                            <p className="text-sm text-gray-600">{nurse.position}</p>
                          </div>
                        </div>
                        <Badge className={`${
                          nurse.position.includes('Kepala') ? 'bg-purple-100 text-purple-800' :
                          nurse.position.includes('Senior') ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {nurse.status === 'active' ? 'Aktif' : 'Off'}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Bangsal:</span>
                          <span className="font-medium">{nurse.ward}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Spesialisasi:</span>
                          <span className="font-medium">{nurse.specialization}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Pengalaman:</span>
                          <span className="font-medium">{nurse.experience}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Pasien:</span>
                          <span className="font-medium text-blue-600">{nurse.patients} pasien</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Kontak:</span>
                          <span className="font-medium text-green-600">{nurse.phone}</span>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t">
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" className="flex-1 text-xs">
                            <Phone className="w-3 h-3 mr-1" />
                            Hubungi
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1 text-xs">
                            <Eye className="w-3 h-3 mr-1" />
                            Detail
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Shift Summary */}
                <div className="mt-6 pt-4 border-t">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">{currentNursingStaff.length}</p>
                      <p className="text-xs text-gray-600">Total Perawat</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-purple-600">
                        {currentNursingStaff.filter(n => n.position.includes('Kepala')).length}
                      </p>
                      <p className="text-xs text-gray-600">Kepala Shift</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">
                        {currentNursingStaff.reduce((total, nurse) => total + nurse.patients, 0)}
                      </p>
                      <p className="text-xs text-gray-600">Total Pasien</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-orange-600">
                        {Math.round(currentNursingStaff.reduce((total, nurse) => total + nurse.patients, 0) / currentNursingStaff.length)}
                      </p>
                      <p className="text-xs text-gray-600">Rata-rata Pasien/Perawat</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Wards Tab */}
        {activeTab === 'wards' && (
          <WardManagement />
        )}

        {/* Admissions Tab */}
        {activeTab === 'admissions' && (
          <AdmissionForm />
        )}

        {/* Discharges Tab */}
        {activeTab === 'discharges' && (
          <DischargeForm />
        )}

        {/* Nursing Tab */}
        {activeTab === 'nursing' && (
          <NursingStation />
        )}

        {/* Inventory Tab */}
        {activeTab === 'inventory' && (
          <WardInventory />
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <InpatientReports />
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedReferral && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <div className="flex items-center">
                <FileText className="w-6 h-6 text-blue-600 mr-3" />
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Detail Rujukan Pasien</h2>
                  <p className="text-sm text-gray-600">{selectedReferral.patientName} - {selectedReferral.patientId}</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleCloseDetail}
                className="p-2"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Patient Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Users className="w-5 h-5 mr-2" />
                    Informasi Pasien
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Nama Lengkap</p>
                        <p className="text-base text-gray-900">{selectedReferral.patientName}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">ID Pasien</p>
                        <p className="text-base text-gray-900">{selectedReferral.patientId}</p>
                      </div>
                      <div className="flex space-x-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Umur</p>
                          <p className="text-base text-gray-900">{selectedReferral.age} tahun</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Jenis Kelamin</p>
                          <p className="text-base text-gray-900">{selectedReferral.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 text-gray-500 mr-2" />
                        <div>
                          <p className="text-sm font-medium text-gray-700">Telepon</p>
                          <p className="text-base text-gray-900">{selectedReferral.contactInfo?.phone}</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <MapPin className="w-4 h-4 text-gray-500 mr-2 mt-1" />
                        <div>
                          <p className="text-sm font-medium text-gray-700">Alamat</p>
                          <p className="text-base text-gray-900">{selectedReferral.contactInfo?.address}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Kontak Darurat</p>
                        <p className="text-base text-gray-900">{selectedReferral.contactInfo?.emergencyContact}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Referral Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Informasi Rujukan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Sumber Rujukan</p>
                        <Badge className={`${
                          selectedReferral.source === 'UGD' ? 'bg-red-100 text-red-800' : 
                          selectedReferral.source.includes('Poli') ? 'bg-blue-100 text-blue-800' : 
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {selectedReferral.source}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Dokter Perujuk</p>
                        <p className="text-base text-gray-900">{selectedReferral.referringDoctor}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Waktu Rujukan</p>
                        <p className="text-base text-gray-900">
                          {new Date(selectedReferral.requestTime).toLocaleString('id-ID')}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Tingkat Urgensi</p>
                        <Badge className={getUrgencyColor(selectedReferral.urgency)}>
                          {getUrgencyText(selectedReferral.urgency)}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Bangsal Tujuan</p>
                        <p className="text-base text-gray-900">{selectedReferral.requestedWard}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Status</p>
                        <Badge className={getStatusColor(selectedReferral.status)}>
                          {getStatusText(selectedReferral.status)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Clinical Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Stethoscope className="w-5 h-5 mr-2" />
                    Informasi Klinis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Diagnosis</p>
                      <p className="text-base text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedReferral.diagnosis}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Keluhan Utama</p>
                      <p className="text-base text-gray-900">{selectedReferral.clinicalFindings?.chiefComplaint}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Pemeriksaan Fisik</p>
                      <p className="text-base text-gray-900">{selectedReferral.clinicalFindings?.physicalExam}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Catatan Rujukan</p>
                      <p className="text-base text-gray-900 bg-blue-50 p-3 rounded-lg">{selectedReferral.notes}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Vital Signs */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Heart className="w-5 h-5 mr-2" />
                    Tanda Vital
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-gray-700">Tekanan Darah</p>
                      <p className="text-lg font-bold text-gray-900">{selectedReferral.vitalSigns?.bloodPressure}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-gray-700">Nadi</p>
                      <p className="text-lg font-bold text-gray-900">{selectedReferral.vitalSigns?.heartRate}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-gray-700">Suhu</p>
                      <p className="text-lg font-bold text-gray-900">{selectedReferral.vitalSigns?.temperature}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-gray-700">Pernapasan</p>
                      <p className="text-lg font-bold text-gray-900">{selectedReferral.vitalSigns?.respiratoryRate}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-gray-700">Saturasi O₂</p>
                      <p className="text-lg font-bold text-gray-900">{selectedReferral.vitalSigns?.oxygenSaturation}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-gray-700">Kesadaran</p>
                      <p className="text-lg font-bold text-gray-900">{selectedReferral.vitalSigns?.consciousness}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Medical History */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Clipboard className="w-5 h-5 mr-2" />
                    Riwayat Medis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Alergi</p>
                        <p className="text-base text-gray-900">{selectedReferral.medicalHistory?.allergies}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Penyakit Kronis</p>
                        <p className="text-base text-gray-900">{selectedReferral.medicalHistory?.chronicConditions}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Riwayat Operasi</p>
                        <p className="text-base text-gray-900">{selectedReferral.medicalHistory?.previousSurgeries}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Obat Saat Ini</p>
                        <p className="text-base text-gray-900">{selectedReferral.medicalHistory?.currentMedications}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Lab Results & Imaging */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Eye className="w-5 h-5 mr-2" />
                    Hasil Pemeriksaan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Hasil Laboratorium</p>
                      <p className="text-base text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedReferral.clinicalFindings?.labResults}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Hasil Imaging</p>
                      <p className="text-base text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedReferral.clinicalFindings?.imaging}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Treatment Given */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Pill className="w-5 h-5 mr-2" />
                    Tindakan yang Telah Diberikan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {selectedReferral.treatmentGiven?.map((treatment: string, index: number) => (
                      <div key={index} className="flex items-center p-2 bg-green-50 rounded-lg">
                        <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                        <p className="text-sm text-gray-900">{treatment}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Insurance Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <FileText className="w-5 h-5 mr-2" />
                    Informasi Asuransi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Jenis Asuransi</p>
                      <p className="text-base text-gray-900">{selectedReferral.insurance?.type}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Nomor Asuransi</p>
                      <p className="text-base text-gray-900">{selectedReferral.insurance?.number}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Kelas</p>
                      <p className="text-base text-gray-900">{selectedReferral.insurance?.class}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-between items-center p-6 border-t bg-gray-50">
              <div className="flex space-x-2">
                {selectedReferral.status === 'pending' && (
                  <Button className="bg-green-600 hover:bg-green-700 text-white">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Setujui Rujukan
                  </Button>
                )}
                {selectedReferral.status === 'approved' && (
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Proses Admisi
                  </Button>
                )}
                <Button variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Cetak Detail
                </Button>
              </div>
              <Button variant="outline" onClick={handleCloseDetail}>
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}
    </KlinikLayout>
  );
};

export default InpatientDashboard;
