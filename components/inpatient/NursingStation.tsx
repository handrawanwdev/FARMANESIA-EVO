import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Stethoscope, 
  Heart, 
  Thermometer, 
  Activity,
  Clock,
  AlertTriangle,
  CheckCircle,
  User,
  Bell,
  Clipboard,
  Plus,
  Eye,
  Users,
  Phone
} from 'lucide-react';

interface VitalSigns {
  temperature: number;
  bloodPressure: string;
  heartRate: number;
  respiratoryRate: number;
  oxygenSaturation: number;
  timestamp: string;
}

interface NursingNote {
  id: number;
  patientId: string;
  patientName: string;
  timestamp: string;
  type: 'assessment' | 'medication' | 'procedure' | 'observation';
  note: string;
  nurse: string;
  priority: 'low' | 'medium' | 'high';
}

interface PatientAlert {
  id: number;
  patientId: string;
  patientName: string;
  bedNumber: string;
  type: 'vital' | 'medication' | 'procedure' | 'emergency';
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  acknowledged: boolean;
}

const NursingStation = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'vitals' | 'notes' | 'alerts' | 'staff'>('dashboard');
  const [selectedPatient, setSelectedPatient] = useState('P001');

  // Mock data
  const patients = [
    { id: 'P001', name: 'Ahmad Santoso', bed: 'A-15', condition: 'stable' },
    { id: 'P002', name: 'Siti Nurhaliza', bed: 'A-12', condition: 'monitoring' },
    { id: 'P003', name: 'Budi Prasetyo', bed: 'B-8', condition: 'stable' },
    { id: 'P004', name: 'Dewi Sartika', bed: 'ICU-3', condition: 'critical' }
  ];

  // Nursing staff schedule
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
        patients: 8,
        shift: '07:00 - 15:00'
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
        patients: 6,
        shift: '07:00 - 15:00'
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
        patients: 5,
        shift: '07:00 - 15:00'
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
        patients: 4,
        shift: '07:00 - 15:00'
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
        patients: 3,
        shift: '07:00 - 15:00'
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
        patients: 2,
        shift: '07:00 - 15:00'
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
        patients: 8,
        shift: '15:00 - 23:00'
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
        patients: 6,
        shift: '15:00 - 23:00'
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
        patients: 5,
        shift: '15:00 - 23:00'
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
        patients: 4,
        shift: '15:00 - 23:00'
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
        patients: 6,
        shift: '23:00 - 07:00'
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
        patients: 4,
        shift: '23:00 - 07:00'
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
        patients: 3,
        shift: '23:00 - 07:00'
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

  const alerts: PatientAlert[] = [
    {
      id: 1,
      patientId: 'P002',
      patientName: 'Siti Nurhaliza',
      bedNumber: 'A-12',
      type: 'vital',
      message: 'Tekanan darah tinggi: 180/100 mmHg',
      priority: 'high',
      timestamp: '2025-01-15 14:30',
      acknowledged: false
    },
    {
      id: 2,
      patientId: 'P004',
      patientName: 'Dewi Sartika',
      bedNumber: 'ICU-3',
      type: 'emergency',
      message: 'Saturasi oksigen turun: 88%',
      priority: 'critical',
      timestamp: '2025-01-15 14:25',
      acknowledged: false
    },
    {
      id: 3,
      patientId: 'P001',
      patientName: 'Ahmad Santoso',
      bedNumber: 'A-15',
      type: 'medication',
      message: 'Waktu pemberian antibiotik',
      priority: 'medium',
      timestamp: '2025-01-15 14:00',
      acknowledged: true
    }
  ];

  const nursingNotes: NursingNote[] = [
    {
      id: 1,
      patientId: 'P001',
      patientName: 'Ahmad Santoso',
      timestamp: '2025-01-15 13:00',
      type: 'assessment',
      note: 'Pasien tampak nyaman, tidak ada keluhan sesak napas. Batuk berkurang.',
      nurse: 'Ns. Maya',
      priority: 'low'
    },
    {
      id: 2,
      patientId: 'P002',
      patientName: 'Siti Nurhaliza',
      timestamp: '2025-01-15 12:30',
      type: 'medication',
      note: 'Pemberian insulin 10 unit subkutan. Gula darah sebelum: 250 mg/dL',
      nurse: 'Ns. Rina',
      priority: 'medium'
    },
    {
      id: 3,
      patientId: 'P004',
      patientName: 'Dewi Sartika',
      timestamp: '2025-01-15 11:45',
      type: 'observation',
      note: 'Pasien gelisah, saturasi oksigen fluktuatif 88-92%. Posisi semifowler.',
      nurse: 'Ns. Fitri',
      priority: 'high'
    }
  ];

  const recentVitals: VitalSigns[] = [
    {
      temperature: 37.2,
      bloodPressure: '120/80',
      heartRate: 82,
      respiratoryRate: 18,
      oxygenSaturation: 98,
      timestamp: '2025-01-15 14:00'
    },
    {
      temperature: 38.1,
      bloodPressure: '180/100',
      heartRate: 95,
      respiratoryRate: 22,
      oxygenSaturation: 95,
      timestamp: '2025-01-15 14:00'
    }
  ];

  const getAlertColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'monitoring': return 'bg-yellow-100 text-yellow-800';
      case 'stable': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Pasien</p>
                <p className="text-2xl font-bold text-blue-600">{patients.length}</p>
              </div>
              <User className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Alert Aktif</p>
                <p className="text-2xl font-bold text-red-600">
                  {alerts.filter(a => !a.acknowledged).length}
                </p>
              </div>
              <Bell className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Kondisi Kritis</p>
                <p className="text-2xl font-bold text-orange-600">
                  {patients.filter(p => p.condition === 'critical').length}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Catatan Hari Ini</p>
                <p className="text-2xl font-bold text-green-600">{nursingNotes.length}</p>
              </div>
              <Clipboard className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="w-5 h-5 mr-2" />
            Alert Aktif
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {alerts.filter(a => !a.acknowledged).map((alert) => (
              <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg bg-white">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className={`w-5 h-5 ${
                    alert.priority === 'critical' ? 'text-red-600' :
                    alert.priority === 'high' ? 'text-orange-600' :
                    alert.priority === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                  }`} />
                  <div>
                    <p className="font-medium">{alert.patientName} - {alert.bedNumber}</p>
                    <p className="text-sm text-gray-600">{alert.message}</p>
                    <p className="text-xs text-gray-500">{alert.timestamp}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getAlertColor(alert.priority)}>
                    {alert.priority.toUpperCase()}
                  </Badge>
                  <Button size="sm" variant="outline">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Acknowledge
                  </Button>
                </div>
              </div>
            ))}
            {alerts.filter(a => !a.acknowledged).length === 0 && (
              <p className="text-center text-gray-500 py-4">Tidak ada alert aktif</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Patient Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="w-5 h-5 mr-2" />
            Daftar Pasien
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {patients.map((patient) => (
              <div key={patient.id} className="p-4 border rounded-lg bg-white">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">{patient.name}</h4>
                  <Badge className={getConditionColor(patient.condition)}>
                    {patient.condition}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 mb-3">Bed: {patient.bed}</p>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Stethoscope className="w-3 h-3 mr-1" />
                    Vital Signs
                  </Button>
                  <Button size="sm" variant="outline">
                    <Clipboard className="w-3 h-3 mr-1" />
                    Notes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderVitals = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Monitoring Vital Signs</h3>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Input Vital Signs
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {patients.map((patient, index) => (
          <Card key={patient.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{patient.name} - {patient.bed}</span>
                <Badge className={getConditionColor(patient.condition)}>
                  {patient.condition}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentVitals[index] ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <Thermometer className="w-4 h-4 text-red-500" />
                      <div>
                        <p className="text-sm text-gray-600">Suhu</p>
                        <p className="font-medium">{recentVitals[index].temperature}°C</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Heart className="w-4 h-4 text-red-500" />
                      <div>
                        <p className="text-sm text-gray-600">Nadi</p>
                        <p className="font-medium">{recentVitals[index].heartRate} bpm</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Activity className="w-4 h-4 text-blue-500" />
                      <div>
                        <p className="text-sm text-gray-600">Tekanan Darah</p>
                        <p className="font-medium">{recentVitals[index].bloodPressure} mmHg</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Activity className="w-4 h-4 text-green-500" />
                      <div>
                        <p className="text-sm text-gray-600">SpO2</p>
                        <p className="font-medium">{recentVitals[index].oxygenSaturation}%</p>
                      </div>
                    </div>
                  </div>
                  <div className="pt-3 border-t">
                    <p className="text-xs text-gray-500">
                      Terakhir diukur: {recentVitals[index].timestamp}
                    </p>
                  </div>
                  <Button size="sm" className="w-full">
                    <Eye className="w-4 h-4 mr-2" />
                    Lihat Grafik
                  </Button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-500 mb-3">Belum ada data vital signs</p>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Input Sekarang
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderNotes = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Catatan Keperawatan</h3>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Tambah Catatan
        </Button>
      </div>

      <div className="space-y-4">
        {nursingNotes.map((note) => (
          <Card key={note.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-medium">{note.patientName}</h4>
                  <p className="text-sm text-gray-600">{note.timestamp}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={`${
                    note.type === 'assessment' ? 'bg-blue-100 text-blue-800' :
                    note.type === 'medication' ? 'bg-green-100 text-green-800' :
                    note.type === 'procedure' ? 'bg-purple-100 text-purple-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {note.type}
                  </Badge>
                  <Badge className={getAlertColor(note.priority)}>
                    {note.priority}
                  </Badge>
                </div>
              </div>
              <p className="text-gray-700 mb-3">{note.note}</p>
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>Perawat: {note.nurse}</span>
                <Button size="sm" variant="outline">
                  Edit
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderAlerts = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">Manajemen Alert</h3>
      
      <div className="space-y-4">
        {alerts.map((alert) => (
          <Card key={alert.id} className={alert.acknowledged ? 'opacity-60' : ''}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className={`w-5 h-5 mt-1 ${
                    alert.priority === 'critical' ? 'text-red-600' :
                    alert.priority === 'high' ? 'text-orange-600' :
                    alert.priority === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                  }`} />
                  <div>
                    <h4 className="font-medium">{alert.patientName} - {alert.bedNumber}</h4>
                    <p className="text-gray-700">{alert.message}</p>
                    <p className="text-sm text-gray-500 mt-1">{alert.timestamp}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getAlertColor(alert.priority)}>
                    {alert.priority.toUpperCase()}
                  </Badge>
                  {alert.acknowledged ? (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Acknowledged
                    </Badge>
                  ) : (
                    <Button size="sm" variant="outline">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Acknowledge
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderStaff = () => (
    <div className="space-y-6">
      {/* Current Shift Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Shift Saat Ini: {getShiftText(currentShift)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{currentNursingStaff.length}</p>
              <p className="text-sm text-gray-600">Total Perawat</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                {currentNursingStaff.filter(n => n.position.includes('Kepala')).length}
              </p>
              <p className="text-sm text-gray-600">Kepala Shift</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {currentNursingStaff.reduce((total, nurse) => total + nurse.patients, 0)}
              </p>
              <p className="text-sm text-gray-600">Total Pasien</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {Math.round(currentNursingStaff.reduce((total, nurse) => total + nurse.patients, 0) / currentNursingStaff.length)}
              </p>
              <p className="text-sm text-gray-600">Rata-rata Pasien/Perawat</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Staff List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Daftar Perawat Bertugas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentNursingStaff.map((nurse) => (
              <div key={nurse.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className={`p-3 rounded-full mr-3 ${
                      nurse.position.includes('Kepala') ? 'bg-purple-100' :
                      nurse.position.includes('Senior') ? 'bg-blue-100' :
                      'bg-green-100'
                    }`}>
                      <User className={`w-5 h-5 ${
                        nurse.position.includes('Kepala') ? 'text-purple-600' :
                        nurse.position.includes('Senior') ? 'text-blue-600' :
                        'text-green-600'
                      }`} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{nurse.name}</h4>
                      <p className="text-sm text-gray-600">{nurse.position}</p>
                      <p className="text-xs text-gray-500">{nurse.shift}</p>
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
                
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600 font-medium">Bangsal:</p>
                      <p className="text-gray-900">{nurse.ward}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 font-medium">Spesialisasi:</p>
                      <p className="text-gray-900">{nurse.specialization}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 font-medium">Pengalaman:</p>
                      <p className="text-gray-900">{nurse.experience}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 font-medium">Pasien:</p>
                      <p className="text-blue-600 font-semibold">{nurse.patients} pasien</p>
                    </div>
                  </div>
                  
                  <div className="pt-3 border-t">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="w-4 h-4 mr-1" />
                        {nurse.phone}
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline" className="text-xs">
                          <Phone className="w-3 h-3 mr-1" />
                          Hubungi
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs">
                          <Eye className="w-3 h-3 mr-1" />
                          Detail
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* All Shifts Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Jadwal Semua Shift
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(nursingStaff).map(([shiftKey, staff]) => (
              <div key={shiftKey} className={`p-4 rounded-lg border-2 ${
                shiftKey === currentShift ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">
                    {getShiftText(shiftKey)}
                  </h4>
                  {shiftKey === currentShift && (
                    <Badge className="bg-blue-100 text-blue-800">Aktif</Badge>
                  )}
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Perawat:</span>
                    <span className="font-medium">{staff.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Kepala Shift:</span>
                    <span className="font-medium">{staff.filter(n => n.position.includes('Kepala')).length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Pasien:</span>
                    <span className="font-medium">{staff.reduce((total, nurse) => total + nurse.patients, 0)}</span>
                  </div>
                </div>
                
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs text-gray-600 mb-2">Perawat:</p>
                  <div className="space-y-1">
                    {staff.slice(0, 3).map((nurse) => (
                      <p key={nurse.id} className="text-xs text-gray-700">
                        • {nurse.name.split(',')[0]} ({nurse.ward})
                      </p>
                    ))}
                    {staff.length > 3 && (
                      <p className="text-xs text-gray-500">+ {staff.length - 3} lainnya</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex space-x-8">
          {[
            { id: 'dashboard', name: 'Dashboard', icon: Activity },
            { id: 'vitals', name: 'Vital Signs', icon: Heart },
            { id: 'notes', name: 'Catatan', icon: Clipboard },
            { id: 'alerts', name: 'Alerts', icon: Bell },
            { id: 'staff', name: 'Perawat Bertugas', icon: Users }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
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
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'vitals' && renderVitals()}
      {activeTab === 'notes' && renderNotes()}
      {activeTab === 'alerts' && renderAlerts()}
      {activeTab === 'staff' && renderStaff()}
    </div>
  );
};

export default NursingStation;
