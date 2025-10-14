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
  FaUserCheck, FaClock, FaStethoscope, FaTimes
} from 'react-icons/fa';

// Import form registrasi pasien dari klinik
import PatientRegistrationForm from '@/components/clinic/PatientRegistrationForm';

// Interface untuk data pasien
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

// Interface untuk data registrasi UGD
interface UGDRegistrationData {
  patientId?: string;
  mrNumber?: string;
  arrivalMethod: 'walk_in' | 'ambulance' | 'referral' | 'police';
  chiefComplaint: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  triagePriority: 'resuscitation' | 'emergent' | 'urgent' | 'less_urgent' | 'non_urgent';
  vitalSigns: {
    bloodPressure: string;
    heartRate: number;
    temperature: number;
    respiratoryRate: number;
    oxygenSaturation: number;
    painScale: number;
  };
  referralFrom?: string;
  referralDoctor?: string;
  referralDiagnosis?: string;
  registrationTime: string;
  estimatedWaitTime?: number;
  status?: 'waiting' | 'in_treatment' | 'discharged' | 'transferred';
}

interface UGDPatientRegistrationIntegratedProps {
  onRegistrationComplete?: (data: UGDRegistrationData & { patient: PatientData }) => void;
}

const UGDPatientRegistrationIntegrated: React.FC<UGDPatientRegistrationIntegratedProps> = ({
  onRegistrationComplete
}) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('search');
  const [loading, setLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PatientData[]>([]);
  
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

  // Search pasien existing menggunakan API klinik
  const searchPatients = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/klinik/patients?query=${encodeURIComponent(query)}`);
      const data = await response.json();
      
      if (response.ok) {
        setSearchResults(data.patients || []);
      } else {
        toast({
          title: "Error",
          description: data.error || "Gagal mencari pasien",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal terhubung ke server",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle pemilihan pasien existing
  const handlePatientSelect = (patient: PatientData) => {
    setSelectedPatient(patient);
    setRegistrationData(prev => ({
      ...prev,
      patientId: patient.id,
      mrNumber: patient.medicalRecordNumber
    }));
    setActiveTab('ugd-form');
    
    toast({
      title: "Pasien Dipilih",
      description: `${patient.name} (${patient.medicalRecordNumber}) siap untuk registrasi UGD`,
    });
  };

  // Handle registrasi pasien baru dari form klinik
  const handleNewPatientRegistered = async (patientData: any) => {
    try {
      // Simpan data pasien baru menggunakan API klinik
      const response = await fetch('/api/klinik/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(patientData),
      });

      const result = await response.json();
      
      if (response.ok) {
        const newPatient: PatientData = {
          id: result.patient.id,
          medicalRecordNumber: result.patient.medicalRecordNumber || result.patient.mrNumber,
          name: result.patient.name,
          nik: result.patient.nik,
          birthDate: result.patient.birthDate,
          gender: result.patient.gender,
          phone: result.patient.phone,
          address: result.patient.address,
          insuranceType: result.patient.insuranceType,
          insuranceNumber: result.patient.insuranceNumber
        };

        setSelectedPatient(newPatient);
        setRegistrationData(prev => ({
          ...prev,
          patientId: newPatient.id,
          mrNumber: newPatient.medicalRecordNumber
        }));
        setActiveTab('ugd-form');

        toast({
          title: "Pasien Baru Terdaftar",
          description: `${newPatient.name} berhasil didaftarkan dan siap untuk UGD`,
        });
      } else {
        toast({
          title: "Error",
          description: result.error || "Gagal mendaftarkan pasien baru",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal menyimpan data pasien",
        variant: "destructive"
      });
    }
  };

  // Handle submit registrasi UGD
  const handleUGDRegistrationSubmit = async () => {
    if (!selectedPatient) {
      toast({
        title: "Error",
        description: "Pilih pasien terlebih dahulu",
        variant: "destructive"
      });
      return;
    }

    if (!registrationData.chiefComplaint.trim()) {
      toast({
        title: "Error",
        description: "Keluhan utama harus diisi",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Simpan data registrasi UGD
      const response = await fetch('/api/ugd/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...registrationData,
          patientId: selectedPatient.id,
          mrNumber: selectedPatient.medicalRecordNumber
        }),
      });

      const result = await response.json();
      
      if (response.ok) {
        toast({
          title: "Registrasi UGD Berhasil",
          description: `${selectedPatient.name} berhasil didaftarkan ke UGD`,
        });

        // Callback dengan data lengkap
        onRegistrationComplete?.({
          ...registrationData,
          patient: selectedPatient
        });

        // Reset form
        setSelectedPatient(null);
        setRegistrationData({
          arrivalMethod: 'walk_in',
          chiefComplaint: '',
          emergencyContact: { name: '', relationship: '', phone: '' },
          triagePriority: 'less_urgent',
          vitalSigns: {
            bloodPressure: '', heartRate: 0, temperature: 0,
            respiratoryRate: 0, oxygenSaturation: 0, painScale: 0
          },
          registrationTime: new Date().toISOString(),
          status: 'waiting'
        });
        setActiveTab('search');
      } else {
        toast({
          title: "Error",
          description: result.error || "Gagal mendaftarkan ke UGD",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal menyimpan registrasi UGD",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Auto-calculate triage priority based on vital signs
  useEffect(() => {
    const { vitalSigns } = registrationData;
    if (!vitalSigns) return;

    let priority: UGDRegistrationData['triagePriority'] = 'non_urgent';

    // Critical conditions
    if (vitalSigns.heartRate > 120 || vitalSigns.heartRate < 50 ||
        vitalSigns.temperature > 39 || vitalSigns.temperature < 35 ||
        vitalSigns.oxygenSaturation < 90 || vitalSigns.painScale >= 8) {
      priority = 'resuscitation';
    }
    // Emergent conditions
    else if (vitalSigns.heartRate > 100 || vitalSigns.temperature > 38.5 ||
             vitalSigns.oxygenSaturation < 95 || vitalSigns.painScale >= 6) {
      priority = 'emergent';
    }
    // Urgent conditions
    else if (vitalSigns.heartRate > 90 || vitalSigns.temperature > 37.5 ||
             vitalSigns.painScale >= 4) {
      priority = 'urgent';
    }
    // Less urgent
    else if (vitalSigns.painScale >= 2) {
      priority = 'less_urgent';
    }

    setRegistrationData(prev => ({
      ...prev,
      triagePriority: priority
    }));
  }, [registrationData.vitalSigns]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'resuscitation': return 'bg-red-600 text-white';
      case 'emergent': return 'bg-orange-500 text-white';
      case 'urgent': return 'bg-yellow-500 text-white';
      case 'less_urgent': return 'bg-green-500 text-white';
      case 'non_urgent': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center text-red-700">
          <FaAmbulance className="mr-2" />
          Registrasi Pasien UGD - Terintegrasi dengan Sistem Klinik
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="search">
              <FaSearch className="mr-2" />
              Cari Pasien Existing
            </TabsTrigger>
            <TabsTrigger value="new-patient">
              <FaUserPlus className="mr-2" />
              Pasien Baru
            </TabsTrigger>
            <TabsTrigger value="ugd-form" disabled={!selectedPatient}>
              <FaStethoscope className="mr-2" />
              Form UGD
            </TabsTrigger>
          </TabsList>

          {/* Tab Pencarian Pasien Existing */}
          <TabsContent value="search" className="space-y-4">
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Cari berdasarkan nama, NIK, atau nomor rekam medis..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && searchPatients(searchQuery)}
                />
                <Button 
                  onClick={() => searchPatients(searchQuery)}
                  disabled={loading}
                >
                  {loading ? <FaSpinner className="animate-spin" /> : <FaSearch />}
                </Button>
              </div>

              {searchResults.length > 0 && (
                <div className="grid gap-2 max-h-96 overflow-y-auto">
                  {searchResults.map((patient) => (
                    <Card 
                      key={patient.id} 
                      className="cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => handlePatientSelect(patient)}
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <h4 className="font-semibold">{patient.name}</h4>
                            <p className="text-sm text-gray-600">
                              MR: {patient.medicalRecordNumber} | NIK: {patient.nik}
                            </p>
                            <p className="text-sm text-gray-600">
                              {patient.gender} | {new Date(patient.birthDate).toLocaleDateString('id-ID')}
                            </p>
                          </div>
                          <Button size="sm">
                            <FaUserCheck className="mr-1" />
                            Pilih
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {searchQuery && !loading && searchResults.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">Pasien tidak ditemukan</p>
                  <Button 
                    onClick={() => setActiveTab('new-patient')}
                    variant="outline"
                  >
                    <FaUserPlus className="mr-2" />
                    Daftarkan Pasien Baru
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Tab Registrasi Pasien Baru */}
          <TabsContent value="new-patient">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Registrasi Pasien Baru</h3>
                <p className="text-sm text-gray-600">
                  Data akan tersimpan di sistem klinik dan dapat digunakan untuk kunjungan selanjutnya
                </p>
              </div>
              
              {/* Embed form registrasi pasien dari klinik */}
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-gray-600 mb-4">
                  Form registrasi pasien baru akan menggunakan sistem klinik yang terintegrasi.
                </p>
                <Button 
                  onClick={() => window.open('/klinik/patients/new', '_blank')}
                  className="w-full"
                >
                  <FaUserPlus className="mr-2" />
                  Buka Form Registrasi Pasien Baru
                </Button>
                <p className="text-xs text-gray-500 mt-2">
                  Setelah registrasi selesai, kembali ke halaman ini untuk melanjutkan pendaftaran UGD
                </p>
              </div>
            </div>
          </TabsContent>

          {/* Tab Form UGD */}
          <TabsContent value="ugd-form" className="space-y-6">
            {selectedPatient && (
              <>
                {/* Info Pasien Terpilih */}
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-blue-900">{selectedPatient.name}</h4>
                        <p className="text-sm text-blue-700">
                          MR: {selectedPatient.medicalRecordNumber} | NIK: {selectedPatient.nik}
                        </p>
                        <p className="text-sm text-blue-700">
                          {selectedPatient.gender} | {new Date(selectedPatient.birthDate).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setSelectedPatient(null);
                          setActiveTab('search');
                        }}
                      >
                        <FaTimes className="mr-1" />
                        Ganti Pasien
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Form Data UGD */}
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Kolom Kiri - Data Kedatangan */}
                  <div className="space-y-4">
                    <h4 className="font-semibold flex items-center">
                      <FaAmbulance className="mr-2 text-red-600" />
                      Data Kedatangan
                    </h4>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Cara Datang</label>
                      <Select 
                        value={registrationData.arrivalMethod}
                        onValueChange={(value: any) => 
                          setRegistrationData(prev => ({ ...prev, arrivalMethod: value }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="walk_in">Jalan Kaki</SelectItem>
                          <SelectItem value="ambulance">Ambulans</SelectItem>
                          <SelectItem value="referral">Rujukan</SelectItem>
                          <SelectItem value="police">Polisi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Keluhan Utama *</label>
                      <Textarea
                        value={registrationData.chiefComplaint}
                        onChange={(e) => 
                          setRegistrationData(prev => ({ ...prev, chiefComplaint: e.target.value }))
                        }
                        placeholder="Deskripsikan keluhan utama pasien..."
                        rows={3}
                      />
                    </div>

                    {/* Kontak Darurat */}
                    <div className="space-y-3">
                      <h5 className="font-medium">Kontak Darurat</h5>
                      <Input
                        placeholder="Nama kontak darurat"
                        value={registrationData.emergencyContact.name}
                        onChange={(e) => 
                          setRegistrationData(prev => ({
                            ...prev,
                            emergencyContact: { ...prev.emergencyContact, name: e.target.value }
                          }))
                        }
                      />
                      <Input
                        placeholder="Hubungan (misal: suami, istri, anak)"
                        value={registrationData.emergencyContact.relationship}
                        onChange={(e) => 
                          setRegistrationData(prev => ({
                            ...prev,
                            emergencyContact: { ...prev.emergencyContact, relationship: e.target.value }
                          }))
                        }
                      />
                      <Input
                        placeholder="Nomor telepon"
                        value={registrationData.emergencyContact.phone}
                        onChange={(e) => 
                          setRegistrationData(prev => ({
                            ...prev,
                            emergencyContact: { ...prev.emergencyContact, phone: e.target.value }
                          }))
                        }
                      />
                    </div>
                  </div>

                  {/* Kolom Kanan - Triage & Vital Signs */}
                  <div className="space-y-4">
                    <h4 className="font-semibold flex items-center">
                      <FaHeartbeat className="mr-2 text-red-600" />
                      Triage & Vital Signs
                    </h4>

                    {/* Prioritas Triage */}
                    <div>
                      <label className="block text-sm font-medium mb-2">Prioritas Triage</label>
                      <Badge className={getPriorityColor(registrationData.triagePriority)}>
                        {registrationData.triagePriority.replace('_', ' ').toUpperCase()}
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">
                        *Otomatis dihitung berdasarkan vital signs
                      </p>
                    </div>

                    {/* Vital Signs */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium mb-1">Tekanan Darah</label>
                        <Input
                          placeholder="120/80"
                          value={registrationData.vitalSigns.bloodPressure}
                          onChange={(e) => 
                            setRegistrationData(prev => ({
                              ...prev,
                              vitalSigns: { ...prev.vitalSigns, bloodPressure: e.target.value }
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Nadi (bpm)</label>
                        <Input
                          type="number"
                          value={registrationData.vitalSigns.heartRate || ''}
                          onChange={(e) => 
                            setRegistrationData(prev => ({
                              ...prev,
                              vitalSigns: { ...prev.vitalSigns, heartRate: Number(e.target.value) }
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Suhu (°C)</label>
                        <Input
                          type="number"
                          step="0.1"
                          value={registrationData.vitalSigns.temperature || ''}
                          onChange={(e) => 
                            setRegistrationData(prev => ({
                              ...prev,
                              vitalSigns: { ...prev.vitalSigns, temperature: Number(e.target.value) }
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Pernapasan</label>
                        <Input
                          type="number"
                          value={registrationData.vitalSigns.respiratoryRate || ''}
                          onChange={(e) => 
                            setRegistrationData(prev => ({
                              ...prev,
                              vitalSigns: { ...prev.vitalSigns, respiratoryRate: Number(e.target.value) }
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">SpO2 (%)</label>
                        <Input
                          type="number"
                          value={registrationData.vitalSigns.oxygenSaturation || ''}
                          onChange={(e) => 
                            setRegistrationData(prev => ({
                              ...prev,
                              vitalSigns: { ...prev.vitalSigns, oxygenSaturation: Number(e.target.value) }
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Skala Nyeri (0-10)</label>
                        <Input
                          type="number"
                          min="0"
                          max="10"
                          value={registrationData.vitalSigns.painScale || ''}
                          onChange={(e) => 
                            setRegistrationData(prev => ({
                              ...prev,
                              vitalSigns: { ...prev.vitalSigns, painScale: Number(e.target.value) }
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-4 border-t">
                  <Button 
                    onClick={handleUGDRegistrationSubmit}
                    disabled={loading || !registrationData.chiefComplaint.trim()}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {loading ? (
                      <FaSpinner className="animate-spin mr-2" />
                    ) : (
                      <FaSave className="mr-2" />
                    )}
                    Daftarkan ke UGD
                  </Button>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default UGDPatientRegistrationIntegrated;
