import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FaExclamationTriangle, FaClock, FaHeartbeat, FaThermometerHalf,
  FaEye, FaLungs, FaUser, FaCalendarAlt, FaStethoscope, FaEdit,
  FaSave, FaTimes, FaPlus, FaSearch, FaFilter, FaPrint
} from 'react-icons/fa';

interface TriagePatient {
  id: string;
  name: string;
  age: number;
  gender: string;
  arrivalTime: string;
  chiefComplaint: string;
  vitalSigns: {
    bloodPressure: string;
    heartRate: number;
    temperature: number;
    respiratoryRate: number;
    oxygenSaturation: number;
    painScale: number;
  };
  triageLevel: 'resuscitation' | 'emergent' | 'urgent' | 'less_urgent' | 'non_urgent';
  triageScore: number;
  assignedNurse: string;
  notes: string;
  status: 'waiting' | 'in_treatment' | 'completed' | 'transferred';
}

const UGDTriageSystem: React.FC = () => {
  const [patients, setPatients] = useState<TriagePatient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<TriagePatient | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState<string>('all');

  // Mock data for demonstration
  useEffect(() => {
    const mockPatients: TriagePatient[] = [
      {
        id: 'TRI001',
        name: 'Ahmad Santoso',
        age: 45,
        gender: 'Laki-laki',
        arrivalTime: '2024-01-15T14:30:00',
        chiefComplaint: 'Nyeri dada hebat, sesak napas',
        vitalSigns: {
          bloodPressure: '180/110',
          heartRate: 120,
          temperature: 37.2,
          respiratoryRate: 28,
          oxygenSaturation: 88,
          painScale: 9
        },
        triageLevel: 'resuscitation',
        triageScore: 1,
        assignedNurse: 'Ns. Sari Dewi',
        notes: 'Kemungkinan STEMI, perlu EKG segera',
        status: 'in_treatment'
      },
      {
        id: 'TRI002',
        name: 'Siti Rahayu',
        age: 32,
        gender: 'Perempuan',
        arrivalTime: '2024-01-15T14:45:00',
        chiefComplaint: 'Luka bakar pada tangan kanan',
        vitalSigns: {
          bloodPressure: '130/80',
          heartRate: 95,
          temperature: 36.8,
          respiratoryRate: 20,
          oxygenSaturation: 98,
          painScale: 7
        },
        triageLevel: 'urgent',
        triageScore: 3,
        assignedNurse: 'Ns. Maya Putri',
        notes: 'Luka bakar derajat 2, perlu debridement',
        status: 'waiting'
      },
      {
        id: 'TRI003',
        name: 'Budi Hartono',
        age: 28,
        gender: 'Laki-laki',
        arrivalTime: '2024-01-15T15:00:00',
        chiefComplaint: 'Demam tinggi, sakit kepala',
        vitalSigns: {
          bloodPressure: '120/70',
          heartRate: 88,
          temperature: 39.5,
          respiratoryRate: 18,
          oxygenSaturation: 97,
          painScale: 5
        },
        triageLevel: 'less_urgent',
        triageScore: 4,
        assignedNurse: 'Ns. Rina Sari',
        notes: 'Kemungkinan infeksi virus, observasi',
        status: 'waiting'
      }
    ];
    setPatients(mockPatients);
  }, []);

  const getTriageLevelInfo = (level: string) => {
    switch (level) {
      case 'resuscitation':
        return { label: 'Resusitasi', color: 'bg-red-600 text-white', priority: 'Level 1 - Segera', time: '0 menit' };
      case 'emergent':
        return { label: 'Emergensi', color: 'bg-orange-500 text-white', priority: 'Level 2 - 10 menit', time: '≤ 10 menit' };
      case 'urgent':
        return { label: 'Mendesak', color: 'bg-yellow-500 text-white', priority: 'Level 3 - 30 menit', time: '≤ 30 menit' };
      case 'less_urgent':
        return { label: 'Kurang Mendesak', color: 'bg-green-500 text-white', priority: 'Level 4 - 60 menit', time: '≤ 60 menit' };
      case 'non_urgent':
        return { label: 'Tidak Mendesak', color: 'bg-blue-500 text-white', priority: 'Level 5 - 120 menit', time: '≤ 120 menit' };
      default:
        return { label: 'Unknown', color: 'bg-gray-500 text-white', priority: 'Unknown', time: 'Unknown' };
    }
  };

  const calculateTriageScore = (vitalSigns: any, complaint: string, age: number) => {
    let score = 5; // Start with lowest priority

    // Vital signs assessment
    if (vitalSigns.heartRate > 100 || vitalSigns.heartRate < 60) score -= 1;
    if (vitalSigns.bloodPressure.includes('180') || vitalSigns.bloodPressure.includes('110')) score -= 2;
    if (vitalSigns.temperature > 38.5) score -= 1;
    if (vitalSigns.oxygenSaturation < 90) score -= 2;
    if (vitalSigns.painScale >= 8) score -= 1;

    // Chief complaint assessment
    const criticalComplaints = ['nyeri dada', 'sesak napas', 'stroke', 'trauma kepala'];
    if (criticalComplaints.some(c => complaint.toLowerCase().includes(c))) score -= 2;

    // Age factor
    if (age > 65 || age < 2) score -= 1;

    return Math.max(1, score); // Minimum score is 1 (highest priority)
  };

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.chiefComplaint.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterLevel === 'all' || patient.triageLevel === filterLevel;
    return matchesSearch && matchesFilter;
  });

  const handleSavePatient = () => {
    if (selectedPatient) {
      setPatients(patients.map(p => p.id === selectedPatient.id ? selectedPatient : p));
      setIsEditing(false);
      setSelectedPatient(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-red-700">
            <div className="flex items-center">
              <FaExclamationTriangle className="mr-2" />
              Sistem Triase UGD
            </div>
            <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600">
              <FaPlus className="mr-2 h-4 w-4" />
              Triase Baru
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            <div className="bg-red-50 p-3 rounded-lg border border-red-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {patients.filter(p => p.triageLevel === 'resuscitation').length}
                </div>
                <div className="text-sm text-red-700">Level 1 - Resusitasi</div>
                <div className="text-xs text-red-600">Segera (0 menit)</div>
              </div>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {patients.filter(p => p.triageLevel === 'emergent').length}
                </div>
                <div className="text-sm text-orange-700">Level 2 - Emergensi</div>
                <div className="text-xs text-orange-600">≤ 10 menit</div>
              </div>
            </div>
            <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {patients.filter(p => p.triageLevel === 'urgent').length}
                </div>
                <div className="text-sm text-yellow-700">Level 3 - Mendesak</div>
                <div className="text-xs text-yellow-600">≤ 30 menit</div>
              </div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {patients.filter(p => p.triageLevel === 'less_urgent').length}
                </div>
                <div className="text-sm text-green-700">Level 4 - Kurang Mendesak</div>
                <div className="text-xs text-green-600">≤ 60 menit</div>
              </div>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {patients.filter(p => p.triageLevel === 'non_urgent').length}
                </div>
                <div className="text-sm text-blue-700">Level 5 - Tidak Mendesak</div>
                <div className="text-xs text-blue-600">≤ 120 menit</div>
              </div>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Cari pasien berdasarkan nama atau keluhan..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter Level Triase" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Level</SelectItem>
                <SelectItem value="resuscitation">Level 1 - Resusitasi</SelectItem>
                <SelectItem value="emergent">Level 2 - Emergensi</SelectItem>
                <SelectItem value="urgent">Level 3 - Mendesak</SelectItem>
                <SelectItem value="less_urgent">Level 4 - Kurang Mendesak</SelectItem>
                <SelectItem value="non_urgent">Level 5 - Tidak Mendesak</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Patient List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-red-100 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center text-red-700">
              <FaUser className="mr-2" />
              Daftar Pasien Triase
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 max-h-96 overflow-y-auto">
            {filteredPatients.map((patient) => {
              const triageInfo = getTriageLevelInfo(patient.triageLevel);
              return (
                <div 
                  key={patient.id}
                  className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                    selectedPatient?.id === patient.id ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-red-200'
                  }`}
                  onClick={() => setSelectedPatient(patient)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold text-gray-900">{patient.name}</h4>
                      <p className="text-sm text-gray-600">{patient.age} tahun, {patient.gender}</p>
                    </div>
                    <Badge className={triageInfo.color}>
                      {triageInfo.label}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{patient.chiefComplaint}</p>
                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span>Kedatangan: {new Date(patient.arrivalTime).toLocaleTimeString('id-ID')}</span>
                    <span>Perawat: {patient.assignedNurse}</span>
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
                <FaStethoscope className="mr-2" />
                Detail Triase Pasien
              </div>
              {selectedPatient && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                  className="border-red-200 hover:bg-red-50"
                >
                  <FaEdit className="mr-2 h-3 w-3" />
                  {isEditing ? 'Batal' : 'Edit'}
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedPatient ? (
              <div className="space-y-4">
                {/* Patient Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Nama Pasien</label>
                    <Input 
                      value={selectedPatient.name} 
                      disabled={!isEditing}
                      onChange={(e) => setSelectedPatient({...selectedPatient, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Umur</label>
                    <Input 
                      type="number" 
                      value={selectedPatient.age} 
                      disabled={!isEditing}
                      onChange={(e) => setSelectedPatient({...selectedPatient, age: parseInt(e.target.value)})}
                    />
                  </div>
                </div>

                {/* Vital Signs */}
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-3">Tanda Vital</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Tekanan Darah</label>
                      <Input 
                        value={selectedPatient.vitalSigns.bloodPressure} 
                        disabled={!isEditing}
                        onChange={(e) => setSelectedPatient({
                          ...selectedPatient, 
                          vitalSigns: {...selectedPatient.vitalSigns, bloodPressure: e.target.value}
                        })}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Nadi (bpm)</label>
                      <Input 
                        type="number" 
                        value={selectedPatient.vitalSigns.heartRate} 
                        disabled={!isEditing}
                        onChange={(e) => setSelectedPatient({
                          ...selectedPatient, 
                          vitalSigns: {...selectedPatient.vitalSigns, heartRate: parseInt(e.target.value)}
                        })}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Suhu (°C)</label>
                      <Input 
                        type="number" 
                        step="0.1" 
                        value={selectedPatient.vitalSigns.temperature} 
                        disabled={!isEditing}
                        onChange={(e) => setSelectedPatient({
                          ...selectedPatient, 
                          vitalSigns: {...selectedPatient.vitalSigns, temperature: parseFloat(e.target.value)}
                        })}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">SpO2 (%)</label>
                      <Input 
                        type="number" 
                        value={selectedPatient.vitalSigns.oxygenSaturation} 
                        disabled={!isEditing}
                        onChange={(e) => setSelectedPatient({
                          ...selectedPatient, 
                          vitalSigns: {...selectedPatient.vitalSigns, oxygenSaturation: parseInt(e.target.value)}
                        })}
                      />
                    </div>
                  </div>
                </div>

                {/* Triage Level */}
                <div className="border-t pt-4">
                  <label className="text-sm font-medium text-gray-700">Level Triase</label>
                  <Select 
                    value={selectedPatient.triageLevel} 
                    disabled={!isEditing}
                    onValueChange={(value) => setSelectedPatient({
                      ...selectedPatient, 
                      triageLevel: value as any
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="resuscitation">Level 1 - Resusitasi</SelectItem>
                      <SelectItem value="emergent">Level 2 - Emergensi</SelectItem>
                      <SelectItem value="urgent">Level 3 - Mendesak</SelectItem>
                      <SelectItem value="less_urgent">Level 4 - Kurang Mendesak</SelectItem>
                      <SelectItem value="non_urgent">Level 5 - Tidak Mendesak</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Notes */}
                <div className="border-t pt-4">
                  <label className="text-sm font-medium text-gray-700">Catatan Triase</label>
                  <Textarea 
                    value={selectedPatient.notes} 
                    disabled={!isEditing}
                    onChange={(e) => setSelectedPatient({...selectedPatient, notes: e.target.value})}
                    placeholder="Catatan assessment dan rencana tindakan..."
                  />
                </div>

                {isEditing && (
                  <div className="flex gap-2 pt-4">
                    <Button 
                      onClick={handleSavePatient}
                      className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
                    >
                      <FaSave className="mr-2 h-4 w-4" />
                      Simpan
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setIsEditing(false)}
                    >
                      <FaTimes className="mr-2 h-4 w-4" />
                      Batal
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FaUser className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p>Pilih pasien untuk melihat detail triase</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UGDTriageSystem;
