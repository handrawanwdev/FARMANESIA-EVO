import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FaHeartbeat, FaAmbulance, FaSyringe, FaXRay, FaStethoscope,
  FaExclamationTriangle, FaClock, FaUserMd, FaClipboardList,
  FaDownload, FaPrint, FaEye, FaSearch, FaPlus, FaEdit, FaSave,
  FaTimes, FaTrash, FaFilter, FaBookOpen, FaVideo, FaFileAlt,
  FaInfoCircle, FaCheckCircle, FaTimesCircle,
  FaPlay, FaPause, FaStop
} from 'react-icons/fa';

interface Medication {
  name: string;
  genericName: string;
  dosage: string;
  route: string;
  frequency: string;
  indication: string;
  bpjsStatus: 'BPJS' | 'Non-BPJS' | 'Both';
  bpomRegistration: string;
  contraindications: string[];
  sideEffects: string[];
  monitoring: string[];
  maxDose: string;
  pediatricDose?: string;
  pregnancyCategory: string;
  cost: {
    bpjs?: number;
    nonBpjs: number;
  };
}

interface Protocol {
  id: string;
  title: string;
  category: string;
  urgency: 'critical' | 'urgent' | 'routine';
  timeLimit: string;
  description: string;
  steps: string[];
  medications: Medication[];
  contraindications: string[];
  complications: string[];
  equipment: string[];
  staffRequired: string[];
  lastUpdated: string;
  version: string;
  status: 'active' | 'draft' | 'archived';
  createdBy: string;
  regulatoryCompliance: {
    kemenkesGuideline: string;
    bpomApproval: string;
    whoStandard: string;
    lastReview: string;
  };
}

interface ProtocolExecution {
  id: string;
  protocolId: string;
  patientId: string;
  patientName: string;
  executedBy: string;
  startTime: string;
  endTime?: string;
  status: 'in_progress' | 'completed' | 'aborted';
  completedSteps: number[];
  notes: string;
  complications?: string[];
}

const UGDTreatmentProtocols: React.FC = () => {
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [executions, setExecutions] = useState<ProtocolExecution[]>([]);
  const [selectedProtocol, setSelectedProtocol] = useState<Protocol | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterUrgency, setFilterUrgency] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('protocols');
  const [editingProtocol, setEditingProtocol] = useState<Partial<Protocol>>({});
  const [selectedProtocolId, setSelectedProtocolId] = useState<string>('PROT001');

  // Mock data initialization
  useEffect(() => {
    const mockProtocols: Protocol[] = [
      {
        id: 'PROT001',
        title: 'Resusitasi Jantung Paru (CPR)',
        category: 'Life Support',
        urgency: 'critical',
        timeLimit: '0 menit',
        description: 'Protokol standar untuk resusitasi jantung paru pada pasien henti jantung',
        steps: [
          'Pastikan keamanan lingkungan dan responsivitas pasien',
          'Panggil bantuan dan minta defibrilator (AED)',
          'Posisikan pasien terlentang di permukaan keras',
          'Buka jalan napas dengan head tilt-chin lift',
          'Periksa napas selama 10 detik',
          'Mulai kompresi dada 30x dengan kedalaman 5-6 cm',
          'Berikan 2x napas buatan',
          'Lanjutkan siklus 30:2 hingga bantuan tiba',
          'Pasang AED jika tersedia dan ikuti instruksi'
        ],
        medications: [
          {
            name: 'Epinefrin (Adrenalin)',
            genericName: 'Epinephrine',
            dosage: '1mg (1:10.000)',
            route: 'IV/IO',
            frequency: 'Setiap 3-5 menit',
            indication: 'Henti jantung, asistol, PEA',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL9918003817A1',
            contraindications: ['Hipertensi berat', 'Aritmia ventrikel'],
            sideEffects: ['Takikardia', 'Hipertensi', 'Aritmia'],
            monitoring: ['Tekanan darah', 'EKG', 'Nadi'],
            maxDose: '10mg total',
            pediatricDose: '0.01mg/kg IV/IO',
            pregnancyCategory: 'C',
            cost: { bpjs: 15000, nonBpjs: 25000 }
          },
          {
            name: 'Amiodaron',
            genericName: 'Amiodarone HCl',
            dosage: '300mg IV bolus',
            route: 'IV',
            frequency: 'Dosis tunggal, dapat diulang 150mg',
            indication: 'VF/VT refrakter',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL0332804210A1',
            contraindications: ['Bradikardia', 'Blok AV', 'Hipotiroid'],
            sideEffects: ['Hipotensi', 'Bradikardia', 'Flebitis'],
            monitoring: ['EKG', 'Tekanan darah', 'Fungsi tiroid'],
            maxDose: '450mg dalam 24 jam',
            pediatricDose: '5mg/kg IV',
            pregnancyCategory: 'D',
            cost: { bpjs: 45000, nonBpjs: 75000 }
          },
          {
            name: 'Atropin Sulfat',
            genericName: 'Atropine Sulfate',
            dosage: '0.5-1mg IV',
            route: 'IV/IM',
            frequency: 'Setiap 3-5 menit',
            indication: 'Bradikardia simtomatik, asistol',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL8918003617A1',
            contraindications: ['Glaukoma sudut tertutup', 'Obstruksi GI'],
            sideEffects: ['Takikardia', 'Mulut kering', 'Midriasis'],
            monitoring: ['Nadi', 'EKG', 'Tekanan darah'],
            maxDose: '3mg total',
            pediatricDose: '0.02mg/kg IV (min 0.1mg)',
            pregnancyCategory: 'C',
            cost: { bpjs: 8000, nonBpjs: 15000 }
          },
          {
            name: 'Lidokain',
            genericName: 'Lidocaine HCl',
            dosage: '1-1.5mg/kg IV bolus',
            route: 'IV',
            frequency: 'Bolus diikuti infus 1-4mg/menit',
            indication: 'VT/VF, aritmia ventrikel',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL9618003817A1',
            contraindications: ['Blok AV derajat tinggi', 'Hipersensitif'],
            sideEffects: ['Pusing', 'Parestesia', 'Kejang'],
            monitoring: ['EKG', 'Neurologi', 'Kadar serum'],
            maxDose: '3mg/kg loading dose',
            pediatricDose: '1mg/kg IV bolus',
            pregnancyCategory: 'B',
            cost: { bpjs: 12000, nonBpjs: 20000 }
          },
          {
            name: 'Magnesium Sulfat',
            genericName: 'Magnesium Sulfate',
            dosage: '1-2g IV dalam 5-20 menit',
            route: 'IV',
            frequency: 'Dosis tunggal atau infus',
            indication: 'Torsades de pointes, hipomagnesemia',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL0918004317A1',
            contraindications: ['Gagal ginjal berat', 'Blok AV'],
            sideEffects: ['Flushing', 'Hipotensi', 'Depresi napas'],
            monitoring: ['Refleks tendon', 'Respirasi', 'Magnesium serum'],
            maxDose: '8g dalam 24 jam',
            pediatricDose: '25-50mg/kg IV',
            pregnancyCategory: 'A',
            cost: { bpjs: 5000, nonBpjs: 10000 }
          }
        ],
        contraindications: ['Rigor mortis', 'Lividity', 'Cedera kepala berat dengan herniasi'],
        complications: ['Fraktur iga', 'Pneumotoraks', 'Hemotoraks', 'Cedera organ dalam'],
        equipment: ['Defibrilator/AED', 'Bag Valve Mask', 'Oksigen', 'Monitor EKG', 'Akses IV'],
        staffRequired: ['Dokter UGD', 'Perawat UGD', 'Perawat Anestesi'],
        lastUpdated: '2024-01-15T10:00:00',
        version: '2.1',
        status: 'active',
        createdBy: 'Dr. Ahmad Setiawan, Sp.JP',
        regulatoryCompliance: {
          kemenkesGuideline: 'PMK No. 44 Tahun 2019 - Pedoman Nasional Pelayanan Kedokteran Tata Laksana Henti Jantung',
          bpomApproval: 'Sesuai Formularium Nasional 2022',
          whoStandard: 'WHO Emergency Care Guidelines 2020',
          lastReview: '2024-01-15'
        }
      },
      {
        id: 'PROT002',
        title: 'Advanced Trauma Life Support (ATLS)',
        category: 'Trauma',
        urgency: 'critical',
        timeLimit: '10 menit',
        description: 'Protokol penanganan trauma mayor sesuai standar ATLS',
        steps: [
          'Primary Survey (ABCDE)',
          'A - Airway dengan kontrol servikal',
          'B - Breathing dan ventilasi',
          'C - Circulation dengan kontrol perdarahan',
          'D - Disability (status neurologis)',
          'E - Exposure dengan pencegahan hipotermia',
          'Resusitasi sesuai temuan',
          'Secondary Survey (head to toe)',
          'Monitoring kontinyu dan re-evaluasi'
        ],
        medications: [
          {
            name: 'Ringer Laktat',
            genericName: 'Lactated Ringer Solution',
            dosage: '20ml/kg bolus, dapat diulang',
            route: 'IV',
            frequency: 'Sesuai kebutuhan resusitasi',
            indication: 'Syok hipovolemik, dehidrasi berat',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL7918004417A1',
            contraindications: ['Hiperkalemia', 'Gagal ginjal anuria'],
            sideEffects: ['Edema', 'Hipervolemia', 'Elektrolit imbalance'],
            monitoring: ['CVP', 'Urin output', 'Elektrolit'],
            maxDose: 'Sesuai kebutuhan klinis',
            pediatricDose: '20ml/kg bolus',
            pregnancyCategory: 'A',
            cost: { bpjs: 15000, nonBpjs: 25000 }
          },
          {
            name: 'Traneksamat (Transamin)',
            genericName: 'Tranexamic Acid',
            dosage: '1g IV dalam 10 menit',
            route: 'IV',
            frequency: 'Dilanjutkan 1g infus 8 jam',
            indication: 'Perdarahan traumatik, DIC',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL9918005217A1',
            contraindications: ['Trombosis aktif', 'Riwayat kejang'],
            sideEffects: ['Mual', 'Diare', 'Trombosis'],
            monitoring: ['Koagulasi', 'Fungsi ginjal', 'Tanda trombosis'],
            maxDose: '4g dalam 24 jam',
            pediatricDose: '15mg/kg IV',
            pregnancyCategory: 'B',
            cost: { bpjs: 85000, nonBpjs: 150000 }
          },
          {
            name: 'Morfin Sulfat',
            genericName: 'Morphine Sulfate',
            dosage: '2-5mg IV titrasi',
            route: 'IV/IM/SC',
            frequency: 'Setiap 5-15 menit PRN',
            indication: 'Nyeri berat, analgesia',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL8918003917A1',
            contraindications: ['Depresi napas', 'Ileus paralitik'],
            sideEffects: ['Sedasi', 'Konstipasi', 'Depresi napas'],
            monitoring: ['Respirasi', 'Sedasi', 'Nyeri score'],
            maxDose: '10mg/jam IV',
            pediatricDose: '0.1mg/kg IV',
            pregnancyCategory: 'C',
            cost: { bpjs: 25000, nonBpjs: 45000 }
          },
          {
            name: 'Fentanil',
            genericName: 'Fentanyl Citrate',
            dosage: '1-2mcg/kg IV',
            route: 'IV',
            frequency: 'Sesuai kebutuhan',
            indication: 'Analgesia kuat, sedasi prosedur',
            bpjsStatus: 'Non-BPJS',
            bpomRegistration: 'DKL0918005317A1',
            contraindications: ['Depresi napas berat', 'Hipersensitif'],
            sideEffects: ['Depresi napas', 'Bradikardia', 'Rigiditas otot'],
            monitoring: ['Respirasi', 'Saturasi O2', 'Tekanan darah'],
            maxDose: '5mcg/kg',
            pediatricDose: '1mcg/kg IV',
            pregnancyCategory: 'C',
            cost: { nonBpjs: 125000 }
          },
          {
            name: 'Norepinefrin',
            genericName: 'Norepinephrine Bitartrate',
            dosage: '0.1-2mcg/kg/menit',
            route: 'IV infus',
            frequency: 'Kontinyu, titrasi',
            indication: 'Syok distributif, hipotensi',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL1018005417A1',
            contraindications: ['Hipovolemia tidak terkoreksi'],
            sideEffects: ['Hipertensi', 'Aritmia', 'Nekrosis jaringan'],
            monitoring: ['Tekanan darah', 'EKG', 'Perfusi perifer'],
            maxDose: '3mcg/kg/menit',
            pediatricDose: '0.1-2mcg/kg/menit',
            pregnancyCategory: 'C',
            cost: { bpjs: 95000, nonBpjs: 165000 }
          }
        ],
        contraindications: ['Tidak ada kontraindikasi absolut'],
        complications: ['Syok hipovolemik', 'Cedera organ multipel', 'Koagulopati'],
        equipment: ['C-spine collar', 'Backboard', 'Oksigen', 'IV line', 'Monitor'],
        staffRequired: ['Dokter Trauma', 'Perawat UGD', 'Radiografer'],
        lastUpdated: '2024-01-15T10:30:00',
        version: '1.8',
        status: 'active',
        createdBy: 'Dr. Budi Santoso, Sp.B',
        regulatoryCompliance: {
          kemenkesGuideline: 'PMK No. 47 Tahun 2018 - Pedoman Nasional Pelayanan Kedokteran Tata Laksana Trauma',
          bpomApproval: 'Sesuai Formularium Nasional 2022',
          whoStandard: 'WHO Trauma Care Guidelines 2020',
          lastReview: '2024-01-15'
        }
      },
      {
        id: 'PROT003',
        title: 'Protokol Stroke Akut',
        category: 'Neurologi',
        urgency: 'urgent',
        timeLimit: '60 menit',
        description: 'Protokol penanganan stroke akut dengan golden period 4.5 jam',
        steps: [
          'Stabilisasi ABC',
          'Penilaian cepat dengan FAST/NIHSS',
          'Periksa gula darah dan tanda vital',
          'CT scan kepala tanpa kontras',
          'Konsultasi neurologi',
          'Pertimbangkan trombolisis (window 4.5 jam)',
          'Monitoring ketat di stroke unit',
          'Pencegahan komplikasi sekunder'
        ],
        medications: [
          {
            name: 'Aspirin',
            genericName: 'Acetylsalicylic Acid',
            dosage: '325mg',
            route: 'PO/NGT',
            frequency: 'Dosis tunggal',
            indication: 'Stroke iskemik akut, antiplatelet',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL7918001817A1',
            contraindications: ['Perdarahan aktif', 'Alergi aspirin', 'Ulkus peptikum aktif'],
            sideEffects: ['Dispepsia', 'Perdarahan GI', 'Tinnitus'],
            monitoring: ['Tanda perdarahan', 'Fungsi ginjal', 'Hemoglobin'],
            maxDose: '325mg/hari',
            pediatricDose: 'Tidak direkomendasikan <16 tahun',
            pregnancyCategory: 'D',
            cost: { bpjs: 500, nonBpjs: 1500 }
          },
          {
            name: 'Alteplase (rtPA)',
            genericName: 'Recombinant Tissue Plasminogen Activator',
            dosage: '0.9mg/kg (max 90mg)',
            route: 'IV',
            frequency: '10% bolus, 90% infus 60 menit',
            indication: 'Stroke iskemik akut <4.5 jam',
            bpjsStatus: 'Non-BPJS',
            bpomRegistration: 'DKL2018006817A1',
            contraindications: ['Perdarahan intrakranial', 'Operasi mayor <14 hari', 'Stroke <3 bulan'],
            sideEffects: ['Perdarahan sistemik', 'Angioedema', 'Reaksi alergi'],
            monitoring: ['Neurologi ketat', 'Tanda perdarahan', 'CT scan kontrol'],
            maxDose: '90mg total',
            pediatricDose: 'Belum disetujui pediatrik',
            pregnancyCategory: 'C',
            cost: { nonBpjs: 25000000 }
          },
          {
            name: 'Nikardipin',
            genericName: 'Nicardipine HCl',
            dosage: '5-15mg/jam IV',
            route: 'IV infus',
            frequency: 'Kontinyu, titrasi setiap 15 menit',
            indication: 'Hipertensi berat (TD >220/120)',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL1118005917A1',
            contraindications: ['Syok kardiogenik', 'Stenosis aorta berat'],
            sideEffects: ['Hipotensi', 'Takikardia', 'Flushing'],
            monitoring: ['Tekanan darah kontinyu', 'EKG', 'Neurologi'],
            maxDose: '15mg/jam',
            pediatricDose: '0.5-3mcg/kg/menit',
            pregnancyCategory: 'C',
            cost: { bpjs: 185000, nonBpjs: 285000 }
          },
          {
            name: 'Manitol 20%',
            genericName: 'Mannitol',
            dosage: '0.25-1g/kg IV',
            route: 'IV bolus',
            frequency: 'Setiap 6-8 jam PRN',
            indication: 'Edema serebri, peningkatan TIK',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL8918004717A1',
            contraindications: ['Gagal jantung', 'Edema paru', 'Dehidrasi berat'],
            sideEffects: ['Diuresis', 'Hiponatremia', 'Gagal ginjal'],
            monitoring: ['Osmolalitas serum', 'Elektrolit', 'Fungsi ginjal'],
            maxDose: '2g/kg/hari',
            pediatricDose: '0.25-1g/kg IV',
            pregnancyCategory: 'C',
            cost: { bpjs: 45000, nonBpjs: 75000 }
          },
          {
            name: 'Citicoline',
            genericName: 'Citicoline Sodium',
            dosage: '1000mg IV',
            route: 'IV/PO',
            frequency: '2x sehari',
            indication: 'Neuroprotektan stroke akut',
            bpjsStatus: 'Both',
            bpomRegistration: 'DKL0318006217A1',
            contraindications: ['Hipersensitif'],
            sideEffects: ['Mual', 'Pusing', 'Hipotensi ringan'],
            monitoring: ['Fungsi neurologis', 'Tekanan darah'],
            maxDose: '2000mg/hari',
            pediatricDose: 'Belum ada data pediatrik',
            pregnancyCategory: 'B',
            cost: { bpjs: 125000, nonBpjs: 185000 }
          }
        ],
        contraindications: ['Perdarahan aktif', 'Riwayat stroke <3 bulan', 'Operasi besar <14 hari'],
        complications: ['Perdarahan intrakranial', 'Edema serebri', 'Transformasi hemoragik'],
        equipment: ['CT Scanner', 'Monitor EKG', 'Oksigen', 'IV line', 'Syringe pump'],
        staffRequired: ['Dokter Neurologi', 'Perawat UGD', 'Radiografer'],
        lastUpdated: '2024-01-15T11:00:00',
        version: '1.5',
        status: 'active',
        createdBy: 'Dr. Sari Neurologi, Sp.S',
        regulatoryCompliance: {
          kemenkesGuideline: 'PMK No. 48 Tahun 2019 - Pedoman Nasional Pelayanan Kedokteran Tata Laksana Stroke',
          bpomApproval: 'Sesuai Formularium Nasional 2022',
          whoStandard: 'WHO Stroke Guidelines 2019',
          lastReview: '2024-01-15'
        }
      },
      {
        id: 'PROT004',
        title: 'Penanganan Keracunan',
        category: 'Toksikologi',
        urgency: 'urgent',
        timeLimit: '30 menit',
        description: 'Protokol penanganan keracunan akut dengan identifikasi dan antidot',
        steps: [
          'Identifikasi zat racun dan waktu paparan',
          'Stabilisasi ABC',
          'Dekontaminasi (jika indikasi)',
          'Pemberian antidot spesifik',
          'Eliminasi enhanced (dialisis, hemoperfusi)',
          'Supportive care',
          'Monitoring komplikasi',
          'Konsultasi pusat informasi keracunan'
        ],
        medications: [
          {
            name: 'Nalokson (Narcan)',
            genericName: 'Naloxone HCl',
            dosage: '0.4-2mg IV/IM/SC',
            route: 'IV/IM/SC/Intranasal',
            frequency: 'Dapat diulang setiap 2-3 menit',
            indication: 'Keracunan opioid, overdosis narkotika',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL9918006117A1',
            contraindications: ['Hipersensitif nalokson'],
            sideEffects: ['Withdrawal syndrome', 'Hipertensi', 'Aritmia'],
            monitoring: ['Respirasi', 'Kesadaran', 'Tanda vital'],
            maxDose: '10mg total',
            pediatricDose: '0.01mg/kg IV',
            pregnancyCategory: 'B',
            cost: { bpjs: 45000, nonBpjs: 75000 }
          },
          {
            name: 'Flumazenil (Anexate)',
            genericName: 'Flumazenil',
            dosage: '0.2mg IV, dapat diulang 0.3mg',
            route: 'IV',
            frequency: 'Setiap 1 menit hingga 3mg total',
            indication: 'Keracunan benzodiazepine',
            bpjsStatus: 'Non-BPJS',
            bpomRegistration: 'DKL1018006217A1',
            contraindications: ['Epilepsi', 'Ketergantungan benzodiazepin kronik'],
            sideEffects: ['Kejang', 'Agitasi', 'Withdrawal'],
            monitoring: ['Kesadaran', 'Kejang', 'Respirasi'],
            maxDose: '3mg dalam 1 jam',
            pediatricDose: '0.01mg/kg IV',
            pregnancyCategory: 'C',
            cost: { nonBpjs: 285000 }
          },
          {
            name: 'N-Asetilsistein (NAC)',
            genericName: 'N-Acetylcysteine',
            dosage: '150mg/kg IV loading dose',
            route: 'IV/PO',
            frequency: 'Loading, maintenance, final dose',
            indication: 'Keracunan parasetamol',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL0918006317A1',
            contraindications: ['Hipersensitif'],
            sideEffects: ['Reaksi anafilaktoid', 'Mual', 'Muntah'],
            monitoring: ['Fungsi hati', 'Reaksi alergi', 'Elektrolit'],
            maxDose: 'Sesuai protokol 21 jam',
            pediatricDose: 'Sama dengan dewasa mg/kg',
            pregnancyCategory: 'B',
            cost: { bpjs: 125000, nonBpjs: 185000 }
          },
          {
            name: 'Atropin Sulfat',
            genericName: 'Atropine Sulfate',
            dosage: '1-2mg IV/IM',
            route: 'IV/IM',
            frequency: 'Setiap 15-30 menit PRN',
            indication: 'Keracunan organofosfat, kolinesterase',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL8918003617A1',
            contraindications: ['Glaukoma sudut tertutup'],
            sideEffects: ['Takikardia', 'Mulut kering', 'Midriasis'],
            monitoring: ['Pupil', 'Sekresi', 'Nadi'],
            maxDose: 'Hingga atropinisasi tercapai',
            pediatricDose: '0.05mg/kg IV/IM',
            pregnancyCategory: 'C',
            cost: { bpjs: 8000, nonBpjs: 15000 }
          },
          {
            name: 'Arang Aktif',
            genericName: 'Activated Charcoal',
            dosage: '1g/kg PO (50g dewasa)',
            route: 'PO/NGT',
            frequency: 'Dosis tunggal atau multipel',
            indication: 'Keracunan oral (dalam 1 jam)',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL7918006417A1',
            contraindications: ['Penurunan kesadaran', 'Perforasi GI', 'Obstruksi'],
            sideEffects: ['Konstipasi', 'Muntah', 'Aspirasi'],
            monitoring: ['Bising usus', 'Muntah', 'Aspirasi'],
            maxDose: '1g/kg setiap 4 jam',
            pediatricDose: '1g/kg PO',
            pregnancyCategory: 'C',
            cost: { bpjs: 15000, nonBpjs: 25000 }
          },
          {
            name: 'Pralidoksim (2-PAM)',
            genericName: 'Pralidoxime Chloride',
            dosage: '1-2g IV dalam 30 menit',
            route: 'IV infus',
            frequency: 'Dapat diulang setiap 8-12 jam',
            indication: 'Keracunan organofosfat berat',
            bpjsStatus: 'Non-BPJS',
            bpomRegistration: 'DKL1118006517A1',
            contraindications: ['Keracunan karbamat'],
            sideEffects: ['Hipertensi', 'Takikardia', 'Pusing'],
            monitoring: ['Kolinesterase', 'Tanda vital', 'Neurologis'],
            maxDose: '12g dalam 24 jam',
            pediatricDose: '25-50mg/kg IV',
            pregnancyCategory: 'C',
            cost: { nonBpjs: 485000 }
          }
        ],
        contraindications: ['Penurunan kesadaran (untuk arang aktif)', 'Perforasi GI'],
        complications: ['Gagal napas', 'Aritmia', 'Kejang', 'Gagal ginjal akut'],
        equipment: ['Lavage lambung', 'Arang aktif', 'Monitor', 'Ventilator', 'Dialisis'],
        staffRequired: ['Dokter UGD', 'Perawat UGD', 'Apoteker'],
        lastUpdated: '2024-01-15T11:30:00',
        version: '1.3',
        status: 'active',
        createdBy: 'Dr. Toksikologi UGD',
        regulatoryCompliance: {
          kemenkesGuideline: 'PMK No. 45 Tahun 2019 - Pedoman Nasional Pelayanan Kedokteran Tata Laksana Keracunan',
          bpomApproval: 'Sesuai Formularium Nasional 2022',
          whoStandard: 'WHO Poison Control Guidelines 2020',
          lastReview: '2024-01-15'
        }
      },
      {
        id: 'PROT005',
        title: 'Penanganan Syok',
        category: 'Critical Care',
        urgency: 'critical',
        timeLimit: '15 menit',
        description: 'Protokol penanganan syok dengan resusitasi cairan dan vasopresor',
        steps: [
          'Identifikasi jenis syok',
          'Akses vaskular (2 IV line besar)',
          'Resusitasi cairan (30ml/kg kristaloid)',
          'Monitoring hemodinamik',
          'Koreksi penyebab underlying',
          'Vasopresor jika perlu',
          'Monitoring perfusi organ',
          'Transfer ke ICU'
        ],
        medications: [
          {
            name: 'NaCl 0.9%',
            genericName: 'Normal Saline',
            dosage: '20ml/kg bolus',
            route: 'IV',
            frequency: 'Dapat diulang hingga 60ml/kg',
            indication: 'Syok hipovolemik, dehidrasi',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL7918004317A1',
            contraindications: ['Edema paru', 'Gagal jantung'],
            sideEffects: ['Hipernatremia', 'Asidosis hiperkloremik'],
            monitoring: ['CVP', 'Urin output', 'Elektrolit'],
            maxDose: 'Sesuai kebutuhan klinis',
            pediatricDose: '20ml/kg bolus',
            pregnancyCategory: 'A',
            cost: { bpjs: 12000, nonBpjs: 20000 }
          },
          {
            name: 'Norepinefrin',
            genericName: 'Norepinephrine Bitartrate',
            dosage: '0.1-2mcg/kg/menit',
            route: 'IV infus sentral',
            frequency: 'Kontinyu, titrasi setiap 5 menit',
            indication: 'Syok distributif, sepsis',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL1018005417A1',
            contraindications: ['Hipovolemia tidak terkoreksi'],
            sideEffects: ['Hipertensi', 'Aritmia', 'Nekrosis'],
            monitoring: ['MAP >65mmHg', 'Perfusi perifer', 'Laktat'],
            maxDose: '3mcg/kg/menit',
            pediatricDose: '0.1-2mcg/kg/menit',
            pregnancyCategory: 'C',
            cost: { bpjs: 95000, nonBpjs: 165000 }
          },
          {
            name: 'Dopamin',
            genericName: 'Dopamine HCl',
            dosage: '5-20mcg/kg/menit',
            route: 'IV infus sentral',
            frequency: 'Kontinyu, titrasi bertahap',
            indication: 'Syok kardiogenik, inotropik',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL9918005517A1',
            contraindications: ['Feokromositoma', 'Aritmia ventrikel'],
            sideEffects: ['Takikardia', 'Aritmia', 'Nekrosis'],
            monitoring: ['EKG', 'Tekanan darah', 'Urin output'],
            maxDose: '20mcg/kg/menit',
            pediatricDose: '5-20mcg/kg/menit',
            pregnancyCategory: 'C',
            cost: { bpjs: 65000, nonBpjs: 95000 }
          },
          {
            name: 'Dobutamin',
            genericName: 'Dobutamine HCl',
            dosage: '2.5-15mcg/kg/menit',
            route: 'IV infus',
            frequency: 'Kontinyu, titrasi sesuai respons',
            indication: 'Syok kardiogenik, gagal jantung',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL8918005617A1',
            contraindications: ['Stenosis aorta', 'Kardiomiopati hipertrofik'],
            sideEffects: ['Takikardia', 'Hipotensi', 'Aritmia'],
            monitoring: ['EKG', 'Cardiac output', 'Tekanan darah'],
            maxDose: '20mcg/kg/menit',
            pediatricDose: '2.5-15mcg/kg/menit',
            pregnancyCategory: 'B',
            cost: { bpjs: 85000, nonBpjs: 125000 }
          },
          {
            name: 'Vasopressin',
            genericName: 'Arginine Vasopressin',
            dosage: '0.01-0.04 unit/menit',
            route: 'IV infus',
            frequency: 'Kontinyu, tidak boleh dititrasi cepat',
            indication: 'Syok distributif refrakter',
            bpjsStatus: 'Non-BPJS',
            bpomRegistration: 'DKL1218005717A1',
            contraindications: ['Penyakit koroner berat'],
            sideEffects: ['Iskemia perifer', 'Hiponatremia'],
            monitoring: ['Perfusi perifer', 'Natrium serum', 'EKG'],
            maxDose: '0.04 unit/menit',
            pediatricDose: '0.0003-0.002 unit/kg/menit',
            pregnancyCategory: 'C',
            cost: { nonBpjs: 385000 }
          },
          {
            name: 'Epinefrin',
            genericName: 'Epinephrine HCl',
            dosage: '0.1-1mcg/kg/menit',
            route: 'IV infus',
            frequency: 'Kontinyu, titrasi hati-hati',
            indication: 'Syok anafilaktik, cardiac arrest',
            bpjsStatus: 'BPJS',
            bpomRegistration: 'DKL7918005817A1',
            contraindications: ['Relatif tidak ada dalam emergency'],
            sideEffects: ['Hipertensi', 'Aritmia', 'Iskemia'],
            monitoring: ['EKG', 'Tekanan darah', 'Gula darah'],
            maxDose: '1mcg/kg/menit',
            pediatricDose: '0.1-1mcg/kg/menit',
            pregnancyCategory: 'C',
            cost: { bpjs: 25000, nonBpjs: 45000 }
          }
        ],
        contraindications: ['Edema paru (syok kardiogenik)', 'Overload cairan'],
        complications: ['MODS', 'AKI', 'ARDS', 'DIC'],
        equipment: ['Monitor invasif', 'Syringe pump', 'Ventilator', 'ECMO', 'Dialisis'],
        staffRequired: ['Dokter Intensivis', 'Perawat ICU', 'Perfusionis'],
        lastUpdated: '2024-01-15T12:00:00',
        version: '2.0',
        status: 'active',
        createdBy: 'Dr. Critical Care',
        regulatoryCompliance: {
          kemenkesGuideline: 'PMK No. 46 Tahun 2019 - Pedoman Nasional Pelayanan Kedokteran Tata Laksana Syok',
          bpomApproval: 'Sesuai Formularium Nasional 2022',
          whoStandard: 'WHO Shock Management Guidelines 2020',
          lastReview: '2024-01-15'
        }
      }
    ];

    setProtocols(mockProtocols);

    // Mock executions
    const mockExecutions: ProtocolExecution[] = [
      {
        id: 'EXEC001',
        protocolId: 'PROT001',
        patientId: 'PAT001',
        patientName: 'Ahmad Santoso',
        executedBy: 'Dr. Budi Setiawan',
        startTime: '2024-01-15T14:30:00',
        endTime: '2024-01-15T14:45:00',
        status: 'completed',
        completedSteps: [0, 1, 2, 3, 4, 5, 6, 7, 8],
        notes: 'CPR berhasil, pasien kembali spontan setelah 12 menit'
      }
    ];

    setExecutions(mockExecutions);
  }, []);

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-600 text-white';
      case 'emergent': return 'bg-orange-500 text-white';
      case 'urgent': return 'bg-yellow-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-red-700">
            <div className="flex items-center">
              <FaClipboardList className="mr-2" />
              Protokol dan SOP Penanganan UGD
            </div>
            <Button variant="outline" size="sm" className="border-red-200 hover:bg-red-50">
              <FaDownload className="mr-2 h-3 w-3" />
              Download SOP
            </Button>
          </CardTitle>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Protocol List */}
        <Card className="border-red-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-red-700">Daftar Protokol</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {protocols.map((protocol) => (
              <div
                key={protocol.id}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedProtocolId === protocol.id ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-red-200'
                }`}
                onClick={() => setSelectedProtocolId(protocol.id)}
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{protocol.title}</h4>
                  <Badge className={getUrgencyColor(protocol.urgency)}>
                    {protocol.urgency}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">{protocol.category}</p>
                <div className="flex items-center mt-2 text-xs text-gray-500">
                  <FaClock className="mr-1" />
                  Target: {protocol.timeLimit}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Protocol Detail */}
        <div className="lg:col-span-2">
          <Card className="border-red-100 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-red-700">
                <div>
                  {protocols.find(p => p.id === selectedProtocolId)?.title || 'Pilih Protokol'}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <FaPrint className="mr-2 h-3 w-3" />
                    Cetak
                  </Button>
                  <Button variant="outline" size="sm">
                    <FaEye className="mr-2 h-3 w-3" />
                    Lihat Detail
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="steps" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="steps">Langkah</TabsTrigger>
                  <TabsTrigger value="medications">Obat</TabsTrigger>
                  <TabsTrigger value="contraindications">Kontraindikasi</TabsTrigger>
                  <TabsTrigger value="complications">Komplikasi</TabsTrigger>
                </TabsList>

                <TabsContent value="steps" className="mt-4">
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900">Langkah Penanganan:</h4>
                    <ol className="space-y-2">
                      {protocols.find(p => p.id === selectedProtocolId)?.steps?.map((step, index) => (
                        <li key={index} className="flex items-start">
                          <span className="bg-red-100 text-red-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
                            {index + 1}
                          </span>
                          <span className="text-gray-700">{step}</span>
                        </li>
                      )) || <p className="text-gray-500">Tidak ada langkah tersedia</p>}
                    </ol>
                  </div>
                </TabsContent>

                <TabsContent value="medications" className="mt-4">
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900">Obat-obatan:</h4>
                    <div className="grid gap-4">
                      {protocols.find(p => p.id === selectedProtocolId)?.medications?.map((med, index) => (
                        <div key={index} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center">
                              <FaSyringe className="text-blue-600 mr-2 mt-1" />
                              <div>
                                <h5 className="font-semibold text-gray-900">{med.name}</h5>
                                <p className="text-sm text-gray-600">{med.genericName}</p>
                              </div>
                            </div>
                            <Badge className={med.bpjsStatus === 'BPJS' ? 'bg-green-100 text-green-800' : 
                                           med.bpjsStatus === 'Non-BPJS' ? 'bg-red-100 text-red-800' : 
                                           'bg-blue-100 text-blue-800'}>
                              {med.bpjsStatus}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div><span className="font-medium">Dosis:</span> {med.dosage}</div>
                            <div><span className="font-medium">Rute:</span> {med.route}</div>
                            <div><span className="font-medium">Frekuensi:</span> {med.frequency}</div>
                            <div><span className="font-medium">Indikasi:</span> {med.indication}</div>
                          </div>
                          {med.cost && (
                            <div className="mt-2 text-sm">
                              <span className="font-medium">Biaya:</span> 
                              {med.cost.bpjs && <span className="ml-1">BPJS: Rp {med.cost.bpjs.toLocaleString()}</span>}
                              {med.cost.nonBpjs && <span className="ml-2">Non-BPJS: Rp {med.cost.nonBpjs.toLocaleString()}</span>}
                            </div>
                          )}
                        </div>
                      )) || <p className="text-gray-500">Tidak ada obat tersedia</p>}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="contraindications" className="mt-4">
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900">Kontraindikasi:</h4>
                    <div className="grid gap-2">
                      {protocols.find(p => p.id === selectedProtocolId)?.contraindications?.map((contra, index) => (
                        <div key={index} className="flex items-center p-2 bg-yellow-50 rounded border border-yellow-200">
                          <FaExclamationTriangle className="text-yellow-600 mr-2" />
                          <span className="text-gray-700">{contra}</span>
                        </div>
                      )) || <p className="text-gray-500">Tidak ada kontraindikasi tersedia</p>}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="complications" className="mt-4">
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900">Komplikasi yang Mungkin Terjadi:</h4>
                    <div className="grid gap-2">
                      {protocols.find(p => p.id === selectedProtocolId)?.complications?.map((comp, index) => (
                        <div key={index} className="flex items-center p-2 bg-red-50 rounded border border-red-200">
                          <FaExclamationTriangle className="text-red-600 mr-2" />
                          <span className="text-gray-700">{comp}</span>
                        </div>
                      )) || <p className="text-gray-500">Tidak ada komplikasi tersedia</p>}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default UGDTreatmentProtocols;
