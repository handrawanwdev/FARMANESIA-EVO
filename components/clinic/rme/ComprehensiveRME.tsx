import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, DialogContent, DialogDescription, DialogHeader, 
  DialogTitle, DialogFooter 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  FaPlus, FaEdit, FaTrash, FaSave, FaTimes, FaCalendarAlt, 
  FaUserMd, FaStethoscope, FaPills, FaSyringe, FaScalpel,
  FaBandAid, FaHeartbeat, FaEye, FaXRay, FaFlask, FaClipboardList,
  FaAllergies, FaExclamationTriangle, FaHistory, FaFileAlt
} from 'react-icons/fa';
import { toast } from '@/components/ui/use-toast';

// Comprehensive RME data structures according to Indonesian Ministry of Health standards
export interface PatientIdentity {
  id: string;
  mrNumber: string;
  nik: string; // Nomor Induk Kependudukan
  name: string;
  birthDate: string;
  birthPlace: string;
  gender: 'male' | 'female';
  address: {
    street: string;
    village: string;
    district: string;
    city: string;
    province: string;
    postalCode: string;
  };
  phone: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  insurance: {
    type: 'bpjs' | 'private' | 'self_pay' | 'company';
    number?: string;
    provider?: string;
    validUntil?: string;
  };
  occupation: string;
  education: string;
  maritalStatus: 'single' | 'married' | 'divorced' | 'widowed';
  religion: string;
  bloodType?: string;
}

export interface Anamnesis {
  id: string;
  visitId: string;
  chiefComplaint: string; // Keluhan Utama
  historyOfPresentIllness: string; // Riwayat Penyakit Sekarang
  reviewOfSystems: {
    general: string;
    cardiovascular: string;
    respiratory: string;
    gastrointestinal: string;
    genitourinary: string;
    neurological: string;
    musculoskeletal: string;
    integumentary: string;
    endocrine: string;
    psychiatric: string;
  };
  pastMedicalHistory: {
    previousIllnesses: string[];
    surgeries: string[];
    hospitalizations: string[];
    chronicDiseases: string[];
  };
  medicationHistory: {
    currentMedications: string[];
    allergies: {
      drug: string[];
      food: string[];
      environmental: string[];
    };
    adverseReactions: string[];
  };
  familyHistory: {
    father: string;
    mother: string;
    siblings: string;
    children: string;
    hereditaryDiseases: string[];
  };
  socialHistory: {
    smoking: {
      status: 'never' | 'former' | 'current';
      packsPerDay?: number;
      yearsSmoked?: number;
    };
    alcohol: {
      status: 'never' | 'occasional' | 'regular' | 'heavy';
      frequency?: string;
    };
    drugs: {
      status: 'never' | 'former' | 'current';
      substances?: string[];
    };
    occupation: string;
    livingCondition: string;
    exercise: string;
    diet: string;
  };
  reproductiveHistory?: {
    menstrualHistory?: string;
    pregnancyHistory?: string;
    contraceptiveUse?: string;
  };
  createdAt: string;
  updatedAt: string;
  recordedBy: string;
}

export interface PhysicalExamination {
  id: string;
  visitId: string;
  generalAppearance: {
    consciousness: 'alert' | 'drowsy' | 'stupor' | 'coma';
    orientation: {
      person: boolean;
      place: boolean;
      time: boolean;
    };
    cooperation: 'cooperative' | 'uncooperative' | 'agitated';
    appearance: string;
    nutritionalStatus: 'well_nourished' | 'malnourished' | 'obese';
    hydrationStatus: 'well_hydrated' | 'dehydrated' | 'overhydrated';
  };
  vitalSigns: {
    bloodPressure: {
      systolic: number;
      diastolic: number;
      position: 'sitting' | 'lying' | 'standing';
    };
    heartRate: number;
    respiratoryRate: number;
    temperature: number;
    oxygenSaturation: number;
    pain: {
      scale: number; // 0-10
      location?: string;
      character?: string;
    };
  };
  anthropometry: {
    height: number; // cm
    weight: number; // kg
    bmi: number;
    headCircumference?: number; // for pediatric
    armCircumference?: number;
  };
  systemicExamination: {
    head: {
      inspection: string;
      palpation: string;
      findings: string;
    };
    neck: {
      inspection: string;
      palpation: string;
      findings: string;
    };
    thorax: {
      inspection: string;
      palpation: string;
      percussion: string;
      auscultation: string;
      findings: string;
    };
    cardiovascular: {
      inspection: string;
      palpation: string;
      percussion: string;
      auscultation: string;
      findings: string;
    };
    abdomen: {
      inspection: string;
      palpation: string;
      percussion: string;
      auscultation: string;
      findings: string;
    };
    extremities: {
      upperLimbs: string;
      lowerLimbs: string;
      findings: string;
    };
    neurological: {
      cranialNerves: string;
      motorSystem: string;
      sensorySystem: string;
      reflexes: string;
      coordination: string;
      findings: string;
    };
    psychiatric: {
      mentalStatus: string;
      cognitiveFunction: string;
      mood: string;
      affect: string;
      findings: string;
    };
  };
  createdAt: string;
  updatedAt: string;
  examinedBy: string;
}

export interface DiagnosticTest {
  id: string;
  visitId: string;
  category: 'laboratory' | 'radiology' | 'pathology' | 'cardiology' | 'endoscopy' | 'other';
  testName: string;
  indication: string;
  specimen?: string;
  method?: string;
  results: {
    value?: string;
    unit?: string;
    referenceRange?: string;
    interpretation: string;
    abnormalFlag?: 'high' | 'low' | 'critical';
  };
  images?: {
    url: string;
    description: string;
  }[];
  conclusion: string;
  recommendations: string;
  performedAt: string;
  reportedAt: string;
  performedBy: string;
  verifiedBy: string;
  status: 'ordered' | 'in_progress' | 'completed' | 'cancelled';
}

export interface Diagnosis {
  id: string;
  visitId: string;
  type: 'primary' | 'secondary' | 'differential' | 'rule_out';
  icdCode: string; // ICD-10 code
  description: string;
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
  certainty: 'definite' | 'probable' | 'possible' | 'suspected';
  onset: string;
  course: 'acute' | 'chronic' | 'subacute' | 'recurrent';
  complications?: string[];
  prognosis: 'excellent' | 'good' | 'fair' | 'poor' | 'grave';
  createdAt: string;
  diagnosedBy: string;
}

export interface TreatmentPlan {
  id: string;
  visitId: string;
  goals: string[];
  pharmacological: {
    medications: {
      name: string;
      genericName: string;
      dosage: string;
      route: string;
      frequency: string;
      duration: string;
      indication: string;
      instructions: string;
    }[];
  };
  nonPharmacological: {
    procedures: string[];
    therapy: string[];
    lifestyle: string[];
    diet: string[];
    exercise: string[];
  };
  monitoring: {
    parameters: string[];
    frequency: string;
    duration: string;
  };
  followUp: {
    schedule: string;
    instructions: string;
    warningSigns: string[];
  };
  referrals?: {
    specialty: string;
    reason: string;
    urgency: 'routine' | 'urgent' | 'emergency';
  }[];
  createdAt: string;
  prescribedBy: string;
}

export interface ProgressNote {
  id: string;
  visitId: string;
  date: string;
  time: string;
  subjective: string; // Patient's complaints
  objective: string; // Physical findings
  assessment: string; // Clinical impression
  plan: string; // Treatment plan
  response: string; // Patient response to treatment
  complications?: string;
  nextSteps: string;
  recordedBy: string;
}

interface ComprehensiveRMEProps {
  patientId: string;
  visitId: string;
  readOnly?: boolean;
}

const ComprehensiveRME: React.FC<ComprehensiveRMEProps> = ({
  patientId,
  visitId,
  readOnly = false
}) => {
  const [activeTab, setActiveTab] = useState('anamnesis');
  const [patientData, setPatientData] = useState<PatientIdentity | null>(null);
  const [anamnesis, setAnamnesis] = useState<Anamnesis | null>(null);
  const [physicalExam, setPhysicalExam] = useState<PhysicalExamination | null>(null);
  const [diagnosticTests, setDiagnosticTests] = useState<DiagnosticTest[]>([]);
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [treatmentPlan, setTreatmentPlan] = useState<TreatmentPlan | null>(null);
  const [progressNotes, setProgressNotes] = useState<ProgressNote[]>([]);

  // Mock data initialization
  useEffect(() => {
    // Initialize with mock data for demonstration
    setPatientData({
      id: patientId,
      mrNumber: 'MR-2024-001',
      nik: '3201234567890123',
      name: 'Ahmad Suryadi',
      birthDate: '1985-03-15',
      birthPlace: 'Jakarta',
      gender: 'male',
      address: {
        street: 'Jl. Merdeka No. 123',
        village: 'Kemang',
        district: 'Mampang Prapatan',
        city: 'Jakarta Selatan',
        province: 'DKI Jakarta',
        postalCode: '12560'
      },
      phone: '081234567890',
      emergencyContact: {
        name: 'Siti Suryadi',
        relationship: 'Istri',
        phone: '081234567891'
      },
      insurance: {
        type: 'bpjs',
        number: '0001234567890',
        provider: 'BPJS Kesehatan',
        validUntil: '2025-12-31'
      },
      occupation: 'Pegawai Swasta',
      education: 'S1',
      maritalStatus: 'married',
      religion: 'Islam',
      bloodType: 'O+'
    });
  }, [patientId]);

  return (
    <div className="space-y-6">
      {/* Patient Identity Header */}
      {patientData && (
        <Card className="border-red-100">
          <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl font-bold text-red-800">
                  {patientData.name}
                </CardTitle>
                <CardDescription className="text-lg">
                  MR: {patientData.mrNumber} | NIK: {patientData.nik}
                </CardDescription>
              </div>
              <div className="text-right">
                <Badge className="bg-red-600 text-white mb-2">
                  {patientData.gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                </Badge>
                <p className="text-sm text-gray-600">
                  {new Date().getFullYear() - new Date(patientData.birthDate).getFullYear()} tahun
                </p>
                <p className="text-sm text-gray-600">{patientData.insurance.type.toUpperCase()}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p><strong>Tempat/Tgl Lahir:</strong> {patientData.birthPlace}, {new Date(patientData.birthDate).toLocaleDateString('id-ID')}</p>
                <p><strong>Alamat:</strong> {patientData.address.street}, {patientData.address.city}</p>
                <p><strong>Telepon:</strong> {patientData.phone}</p>
              </div>
              <div>
                <p><strong>Pekerjaan:</strong> {patientData.occupation}</p>
                <p><strong>Pendidikan:</strong> {patientData.education}</p>
                <p><strong>Status Pernikahan:</strong> {patientData.maritalStatus}</p>
              </div>
              <div>
                <p><strong>Agama:</strong> {patientData.religion}</p>
                <p><strong>Golongan Darah:</strong> {patientData.bloodType}</p>
                <p><strong>Kontak Darurat:</strong> {patientData.emergencyContact.name} ({patientData.emergencyContact.relationship})</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main RME Tabs */}
      <Card className="border-red-100">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Rekam Medis Elektronik</CardTitle>
          <CardDescription>
            Dokumentasi medis lengkap sesuai standar Kementerian Kesehatan RI
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-7">
              <TabsTrigger value="anamnesis">Anamnesis</TabsTrigger>
              <TabsTrigger value="physical">Pemeriksaan Fisik</TabsTrigger>
              <TabsTrigger value="diagnostic">Pemeriksaan Penunjang</TabsTrigger>
              <TabsTrigger value="diagnosis">Diagnosis</TabsTrigger>
              <TabsTrigger value="treatment">Rencana Terapi</TabsTrigger>
              <TabsTrigger value="progress">Catatan Perkembangan</TabsTrigger>
              <TabsTrigger value="summary">Ringkasan</TabsTrigger>
            </TabsList>

            {/* Anamnesis Tab */}
            <TabsContent value="anamnesis" className="mt-6">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FaClipboardList className="text-red-600" />
                      Anamnesis
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-base font-semibold">Keluhan Utama</Label>
                      <Textarea 
                        placeholder="Keluhan utama pasien..."
                        className="mt-2"
                        rows={2}
                      />
                    </div>
                    
                    <div>
                      <Label className="text-base font-semibold">Riwayat Penyakit Sekarang</Label>
                      <Textarea 
                        placeholder="Riwayat penyakit sekarang secara detail..."
                        className="mt-2"
                        rows={4}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-base font-semibold">Riwayat Penyakit Dahulu</Label>
                        <Textarea 
                          placeholder="Riwayat penyakit, operasi, rawat inap sebelumnya..."
                          className="mt-2"
                          rows={3}
                        />
                      </div>
                      
                      <div>
                        <Label className="text-base font-semibold">Riwayat Penyakit Keluarga</Label>
                        <Textarea 
                          placeholder="Riwayat penyakit dalam keluarga..."
                          className="mt-2"
                          rows={3}
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-base font-semibold">Riwayat Alergi & Obat</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                        <div>
                          <Label className="text-sm">Alergi Obat</Label>
                          <Input placeholder="Nama obat yang menyebabkan alergi" />
                        </div>
                        <div>
                          <Label className="text-sm">Alergi Makanan</Label>
                          <Input placeholder="Makanan yang menyebabkan alergi" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label className="text-base font-semibold">Riwayat Sosial</Label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                        <div>
                          <Label className="text-sm">Merokok</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Status merokok" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="never">Tidak Pernah</SelectItem>
                              <SelectItem value="former">Mantan Perokok</SelectItem>
                              <SelectItem value="current">Perokok Aktif</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-sm">Alkohol</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Konsumsi alkohol" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="never">Tidak Pernah</SelectItem>
                              <SelectItem value="occasional">Kadang-kadang</SelectItem>
                              <SelectItem value="regular">Teratur</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-sm">Olahraga</Label>
                          <Input placeholder="Frekuensi olahraga" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Physical Examination Tab */}
            <TabsContent value="physical" className="mt-6">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FaStethoscope className="text-red-600" />
                      Pemeriksaan Fisik
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Vital Signs */}
                    <div>
                      <Label className="text-base font-semibold mb-4 block">Tanda Vital</Label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <Label className="text-sm">Tekanan Darah</Label>
                          <div className="flex gap-2">
                            <Input placeholder="Sistol" type="number" />
                            <span className="self-center">/</span>
                            <Input placeholder="Diastol" type="number" />
                          </div>
                        </div>
                        <div>
                          <Label className="text-sm">Nadi (x/menit)</Label>
                          <Input type="number" placeholder="80" />
                        </div>
                        <div>
                          <Label className="text-sm">Suhu (°C)</Label>
                          <Input type="number" step="0.1" placeholder="36.5" />
                        </div>
                        <div>
                          <Label className="text-sm">Respirasi (x/menit)</Label>
                          <Input type="number" placeholder="20" />
                        </div>
                      </div>
                    </div>

                    {/* Anthropometry */}
                    <div>
                      <Label className="text-base font-semibold mb-4 block">Antropometri</Label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <Label className="text-sm">Tinggi Badan (cm)</Label>
                          <Input type="number" placeholder="170" />
                        </div>
                        <div>
                          <Label className="text-sm">Berat Badan (kg)</Label>
                          <Input type="number" placeholder="70" />
                        </div>
                        <div>
                          <Label className="text-sm">BMI</Label>
                          <Input placeholder="24.2" readOnly />
                        </div>
                        <div>
                          <Label className="text-sm">SpO2 (%)</Label>
                          <Input type="number" placeholder="98" />
                        </div>
                      </div>
                    </div>

                    {/* Systemic Examination */}
                    <div className="space-y-4">
                      <Label className="text-base font-semibold">Pemeriksaan Sistemik</Label>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div>
                            <Label className="text-sm font-medium">Kepala</Label>
                            <Textarea placeholder="Inspeksi, palpasi kepala..." rows={2} />
                          </div>
                          
                          <div>
                            <Label className="text-sm font-medium">Leher</Label>
                            <Textarea placeholder="Pemeriksaan leher, kelenjar getah bening..." rows={2} />
                          </div>
                          
                          <div>
                            <Label className="text-sm font-medium">Thoraks</Label>
                            <Textarea placeholder="Inspeksi, palpasi, perkusi, auskultasi thoraks..." rows={3} />
                          </div>
                          
                          <div>
                            <Label className="text-sm font-medium">Jantung</Label>
                            <Textarea placeholder="Pemeriksaan kardiovaskular..." rows={3} />
                          </div>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <Label className="text-sm font-medium">Abdomen</Label>
                            <Textarea placeholder="Inspeksi, auskultasi, palpasi, perkusi abdomen..." rows={3} />
                          </div>
                          
                          <div>
                            <Label className="text-sm font-medium">Ekstremitas</Label>
                            <Textarea placeholder="Pemeriksaan ekstremitas atas dan bawah..." rows={2} />
                          </div>
                          
                          <div>
                            <Label className="text-sm font-medium">Neurologis</Label>
                            <Textarea placeholder="Pemeriksaan neurologis, refleks..." rows={2} />
                          </div>
                          
                          <div>
                            <Label className="text-sm font-medium">Status Mental</Label>
                            <Textarea placeholder="Pemeriksaan status mental..." rows={2} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Other tabs would be implemented similarly */}
            <TabsContent value="diagnostic" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FaFlask className="text-red-600" />
                    Pemeriksaan Penunjang
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Pemeriksaan laboratorium, radiologi, dan penunjang lainnya akan ditampilkan di sini.</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="diagnosis" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FaFileAlt className="text-red-600" />
                    Diagnosis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Diagnosis primer, sekunder, dan diferensial akan ditampilkan di sini.</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="treatment" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FaPills className="text-red-600" />
                    Rencana Terapi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Rencana pengobatan dan tindakan akan ditampilkan di sini.</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="progress" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FaHistory className="text-red-600" />
                    Catatan Perkembangan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Catatan perkembangan pasien (SOAP) akan ditampilkan di sini.</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="summary" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FaClipboardList className="text-red-600" />
                    Ringkasan Medis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Ringkasan lengkap rekam medis akan ditampilkan di sini.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComprehensiveRME;
