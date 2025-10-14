import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { 
  FaUserPlus, FaSearch, FaAmbulance, FaExclamationTriangle, 
  FaHeartbeat, FaIdCard, FaPhone, FaSave, FaSpinner,
  FaUserCheck, FaClock, FaStethoscope
} from 'react-icons/fa';

// Import komponen dan service dari sistem pendaftaran klinik
import PatientRegistrationForm from '@/components/clinic/PatientRegistrationForm';

// Interface untuk data pasien dari sistem klinik
interface PatientData {
  id: string;
  medicalRecordNumber: string;
  name: string;
  nik: string;
  birthDate: string;
  gender: string;
  phone?: string;
  address?: string;
  insuranceType?: string;
  insuranceNumber?: string;
}

interface UGDRegistrationData {
  // Data pasien dari sistem klinik
  patientId?: string;
  mrNumber?: string;
  
  // Data khusus UGD
  arrivalMethod: 'walk_in' | 'ambulance' | 'referral' | 'police';
  chiefComplaint: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  
  // Triage awal
  triagePriority: 'resuscitation' | 'emergent' | 'urgent' | 'less_urgent' | 'non_urgent';
  vitalSigns: {
    bloodPressure: string;
    heartRate: number;
    temperature: number;
    respiratoryRate: number;
    oxygenSaturation: number;
    painScale: number;
  };
  
  // Informasi rujukan (jika ada)
  referralFrom?: string;
  referralDoctor?: string;
  referralDiagnosis?: string;
  
  // Status dan waktu
  registrationTime: string;
  estimatedWaitTime?: number;
  status?: 'waiting' | 'in_treatment' | 'discharged' | 'transferred';
}

interface UGDPatientRegistrationProps {
  onRegistrationComplete?: (data: UGDRegistrationData) => void;
  onPatientSelected?: (patient: PatientData) => void;
}

const UGDPatientRegistration: React.FC<UGDPatientRegistrationProps> = ({
  onRegistrationComplete,
  onPatientSelected
}) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('search');
  const [loading, setLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientData | null>(null);
  
  // Form data untuk registrasi UGD
  const [registrationData, setRegistrationData] = useState<UGDRegistrationData>({
    arrivalMethod: 'walk_in',
    chiefComplaint: '',
    emergencyContact: {
      name: '',
      relationship: '',
      phone: ''
    },
    triagePriority: 'less_urgent',
    vitalSigns: {
      bloodPressure: '',
      heartRate: 0,
      temperature: 0,
      respiratoryRate: 0,
      oxygenSaturation: 0,
      painScale: 0
    },
    registrationTime: new Date().toISOString(),
    status: 'waiting'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  // Handle pemilihan pasien dari sistem klinik
  const handlePatientSelect = (patient: PatientData) => {
    setSelectedPatient(patient);
    setRegistrationData(prev => ({
      ...prev,
      patientId: patient.id,
      mrNumber: patient.medicalRecordNumber
    }));
    setActiveTab('registration');
    onPatientSelected?.(patient);
    
    toast({
      title: "Pasien Dipilih",
      description: `${patient.name} (${patient.medicalRecordNumber}) siap untuk registrasi UGD`,
    });
  };

  // Handle registrasi pasien baru langsung dari UGD
  const handleNewPatientRegistration = () => {
    setActiveTab('new-patient');
  };

  // Handle update form data
  const updateRegistrationData = (field: string, value: any) => {
    setRegistrationData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle update vital signs
  const updateVitalSigns = (field: string, value: any) => {
    setRegistrationData(prev => ({
      ...prev,
      vitalSigns: {
        ...prev.vitalSigns!,
        [field]: value
      }
    }));
  };

  // Handle update emergency contact
  const updateEmergencyContact = (field: string, value: string) => {
    setRegistrationData(prev => ({
      ...prev,
      emergencyContact: {
        ...prev.emergencyContact!,
        [field]: value
      }
    }));
  };

  // Auto-calculate triage priority based on vital signs
  useEffect(() => {
    const { vitalSigns } = registrationData;
    if (vitalSigns) {
      let priority: UGDRegistrationData['triagePriority'] = 'non_urgent';
      
      // Kriteria triage berdasarkan vital signs
      if (vitalSigns.heartRate > 120 || vitalSigns.heartRate < 50 ||
          vitalSigns.temperature > 39 || vitalSigns.temperature < 35 ||
          vitalSigns.oxygenSaturation < 90 || vitalSigns.painScale >= 8) {
        priority = 'emergent';
      } else if (vitalSigns.heartRate > 100 || vitalSigns.heartRate < 60 ||
                 vitalSigns.temperature > 38.5 || vitalSigns.temperature < 35.5 ||
                 vitalSigns.oxygenSaturation < 95 || vitalSigns.painScale >= 6) {
        priority = 'urgent';
      } else if (vitalSigns.painScale >= 4) {
        priority = 'less_urgent';
      }
      
      if (registrationData.triagePriority !== priority) {
        updateRegistrationData('triagePriority', priority);
      }
    }
  }, [registrationData.vitalSigns]);

  // Handle submit registrasi UGD
  const handleSubmitRegistration = async () => {
    if (!selectedPatient) {
      toast({
        title: "Error",
        description: "Silakan pilih pasien terlebih dahulu",
        variant: "destructive"
      });
      return;
    }

    if (!registrationData.chiefComplaint) {
      toast({
        title: "Error", 
        description: "Keluhan utama harus diisi",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    
    try {
      // Simulasi API call untuk registrasi UGD
      const ugdRegistration: UGDRegistrationData = {
        ...registrationData as UGDRegistrationData,
        patientId: selectedPatient.id,
        mrNumber: selectedPatient.medicalRecordNumber,
        registrationTime: new Date()
      };

      // Estimasi waktu tunggu berdasarkan prioritas triage
      const waitTimes = {
        resuscitation: 0,
        emergent: 5,
        urgent: 15,
        less_urgent: 30,
        non_urgent: 60
      };
      
      ugdRegistration.estimatedWaitTime = waitTimes[ugdRegistration.triagePriority];

      // Simulasi delay API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      onRegistrationComplete?.(ugdRegistration);
      
      toast({
        title: "Registrasi Berhasil",
        description: `Pasien ${selectedPatient.name} berhasil didaftarkan ke UGD dengan prioritas ${ugdRegistration.triagePriority}`,
      });

      // Reset form
      setSelectedPatient(null);
      setActiveTab('search');
      setRegistrationData({
        arrivalMethod: 'walk_in',
        triagePriority: 'non_urgent',
        vitalSigns: {
          bloodPressure: '',
          heartRate: 0,
          temperature: 36.5,
          respiratoryRate: 20,
          oxygenSaturation: 98,
          painScale: 0
        },
        emergencyContact: {
          name: '',
          relationship: '',
          phone: ''
        },
        registrationTime: new Date()
      });

    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal melakukan registrasi UGD",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'resuscitation': return 'bg-red-600 text-white';
      case 'emergent': return 'bg-red-500 text-white';
      case 'urgent': return 'bg-orange-500 text-white';
      case 'less_urgent': return 'bg-yellow-500 text-white';
      case 'non_urgent': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'resuscitation': return 'Level 1 - Resusitasi';
      case 'emergent': return 'Level 2 - Emergency';
      case 'urgent': return 'Level 3 - Urgent';
      case 'less_urgent': return 'Level 4 - Less Urgent';
      case 'non_urgent': return 'Level 5 - Non Urgent';
      default: return 'Unknown';
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-red-100">
        <CardHeader>
          <CardTitle className="flex items-center text-red-700">
            <FaUserPlus className="mr-2" />
            Registrasi Pasien UGD
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="search">
                <FaSearch className="mr-2" />
                Cari Pasien
              </TabsTrigger>
              <TabsTrigger value="registration" disabled={!selectedPatient}>
                <FaAmbulance className="mr-2" />
                Registrasi UGD
              </TabsTrigger>
              <TabsTrigger value="new-patient">
                <FaUserPlus className="mr-2" />
                Pasien Baru
              </TabsTrigger>
            </TabsList>

            {/* Tab Pencarian Pasien */}
            <TabsContent value="search" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Cari Pasien Terdaftar</h3>
                <Button 
                  variant="outline" 
                  onClick={handleNewPatientRegistration}
                  className="border-red-200 text-red-700 hover:bg-red-50"
                >
                  <FaUserPlus className="mr-2" />
                  Daftar Pasien Baru
                </Button>
              </div>
              
              <PatientHistorySearch 
                onPatientSelect={handlePatientSelect}
                showRegistrationButton={false}
              />
              
              {selectedPatient && (
                <Card className="border-green-200 bg-green-50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-green-800">{selectedPatient.name}</p>
                        <p className="text-sm text-green-600">
                          RM: {selectedPatient.medicalRecordNumber} | NIK: {selectedPatient.identityNumber}
                        </p>
                      </div>
                      <Button 
                        onClick={() => setActiveTab('registration')}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Lanjut Registrasi UGD
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Tab Registrasi UGD */}
            <TabsContent value="registration" className="space-y-6">
              {selectedPatient && (
                <>
                  {/* Info Pasien */}
                  <Card className="border-blue-200 bg-blue-50">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-blue-800">{selectedPatient.name}</h4>
                          <p className="text-sm text-blue-600">
                            RM: {selectedPatient.medicalRecordNumber} | 
                            Umur: {new Date().getFullYear() - selectedPatient.birthDate.getFullYear()} tahun |
                            {selectedPatient.gender}
                          </p>
                        </div>
                        <Badge className={getPriorityColor(registrationData.triagePriority!)}>
                          {getPriorityLabel(registrationData.triagePriority!)}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Form Registrasi UGD */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Informasi Kedatangan */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center">
                          <FaAmbulance className="mr-2 text-red-600" />
                          Informasi Kedatangan
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Cara Datang</label>
                          <Select 
                            value={registrationData.arrivalMethod} 
                            onValueChange={(value) => updateRegistrationData('arrivalMethod', value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="walk_in">Datang Sendiri</SelectItem>
                              <SelectItem value="ambulance">Ambulans</SelectItem>
                              <SelectItem value="referral">Rujukan</SelectItem>
                              <SelectItem value="police">Polisi</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2">Keluhan Utama *</label>
                          <Textarea
                            value={registrationData.chiefComplaint || ''}
                            onChange={(e) => updateRegistrationData('chiefComplaint', e.target.value)}
                            placeholder="Jelaskan keluhan utama pasien..."
                            className="min-h-[80px]"
                          />
                        </div>

                        {registrationData.arrivalMethod === 'referral' && (
                          <>
                            <div>
                              <label className="block text-sm font-medium mb-2">Rujukan Dari</label>
                              <Input
                                value={registrationData.referralFrom || ''}
                                onChange={(e) => updateRegistrationData('referralFrom', e.target.value)}
                                placeholder="Nama faskes perujuk"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">Dokter Perujuk</label>
                              <Input
                                value={registrationData.referralDoctor || ''}
                                onChange={(e) => updateRegistrationData('referralDoctor', e.target.value)}
                                placeholder="Nama dokter perujuk"
                              />
                            </div>
                          </>
                        )}
                      </CardContent>
                    </Card>

                    {/* Vital Signs & Triage */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center">
                          <FaHeartbeat className="mr-2 text-red-600" />
                          Vital Signs & Triage
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-2">Tekanan Darah</label>
                            <Input
                              value={registrationData.vitalSigns?.bloodPressure || ''}
                              onChange={(e) => updateVitalSigns('bloodPressure', e.target.value)}
                              placeholder="120/80"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Nadi (bpm)</label>
                            <Input
                              type="number"
                              value={registrationData.vitalSigns?.heartRate || ''}
                              onChange={(e) => updateVitalSigns('heartRate', parseInt(e.target.value) || 0)}
                              placeholder="80"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Suhu (°C)</label>
                            <Input
                              type="number"
                              step="0.1"
                              value={registrationData.vitalSigns?.temperature || ''}
                              onChange={(e) => updateVitalSigns('temperature', parseFloat(e.target.value) || 36.5)}
                              placeholder="36.5"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Respirasi (/min)</label>
                            <Input
                              type="number"
                              value={registrationData.vitalSigns?.respiratoryRate || ''}
                              onChange={(e) => updateVitalSigns('respiratoryRate', parseInt(e.target.value) || 20)}
                              placeholder="20"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">SpO2 (%)</label>
                            <Input
                              type="number"
                              value={registrationData.vitalSigns?.oxygenSaturation || ''}
                              onChange={(e) => updateVitalSigns('oxygenSaturation', parseInt(e.target.value) || 98)}
                              placeholder="98"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Skala Nyeri (0-10)</label>
                            <Input
                              type="number"
                              min="0"
                              max="10"
                              value={registrationData.vitalSigns?.painScale || ''}
                              onChange={(e) => updateVitalSigns('painScale', parseInt(e.target.value) || 0)}
                              placeholder="0"
                            />
                          </div>
                        </div>

                        <div className="p-4 bg-gray-50 rounded-lg">
                          <p className="text-sm font-medium mb-2">Prioritas Triage (Otomatis)</p>
                          <Badge className={getPriorityColor(registrationData.triagePriority!)}>
                            {getPriorityLabel(registrationData.triagePriority!)}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Kontak Darurat */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center">
                        <FaPhone className="mr-2 text-red-600" />
                        Kontak Darurat
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Nama Kontak Darurat</label>
                          <Input
                            value={registrationData.emergencyContact?.name || ''}
                            onChange={(e) => updateEmergencyContact('name', e.target.value)}
                            placeholder="Nama lengkap"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Hubungan</label>
                          <Select 
                            value={registrationData.emergencyContact?.relationship || ''} 
                            onValueChange={(value) => updateEmergencyContact('relationship', value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih hubungan" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="spouse">Suami/Istri</SelectItem>
                              <SelectItem value="parent">Orang Tua</SelectItem>
                              <SelectItem value="child">Anak</SelectItem>
                              <SelectItem value="sibling">Saudara</SelectItem>
                              <SelectItem value="friend">Teman</SelectItem>
                              <SelectItem value="other">Lainnya</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Nomor Telepon</label>
                          <Input
                            value={registrationData.emergencyContact?.phone || ''}
                            onChange={(e) => updateEmergencyContact('phone', e.target.value)}
                            placeholder="08xxxxxxxxxx"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Submit Button */}
                  <div className="flex justify-end space-x-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setActiveTab('search')}
                    >
                      Kembali
                    </Button>
                    <Button 
                      onClick={handleSubmitRegistration}
                      disabled={loading || !registrationData.chiefComplaint}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      {loading ? (
                        <>
                          <FaSpinner className="mr-2 animate-spin" />
                          Memproses...
                        </>
                      ) : (
                        <>
                          <FaSave className="mr-2" />
                          Daftar ke UGD
                        </>
                      )}
                    </Button>
                  </div>
                </>
              )}
            </TabsContent>

            {/* Tab Pasien Baru */}
            <TabsContent value="new-patient" className="space-y-4">
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <FaExclamationTriangle className="text-orange-600 mr-3" />
                    <div>
                      <p className="font-semibold text-orange-800">Registrasi Pasien Baru</p>
                      <p className="text-sm text-orange-600">
                        Untuk pasien baru, silakan lakukan registrasi lengkap di sistem pendaftaran klinik terlebih dahulu.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex space-x-4">
                    <Button 
                      onClick={() => window.open('/klinik/pendaftaran', '_blank')}
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      <FaUserPlus className="mr-2" />
                      Buka Pendaftaran Klinik
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setActiveTab('search')}
                    >
                      Kembali ke Pencarian
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default UGDPatientRegistration;
