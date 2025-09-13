import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

// Treatment Protocol interfaces
interface ProtocolStep {
  id: string;
  step: number;
  title: string;
  description: string;
  timeLimit?: string;
  critical: boolean;
  equipment?: string[];
  medications?: string[];
  notes?: string;
}

interface Protocol {
  id: string;
  name: string;
  category: string;
  urgencyLevel: 'critical' | 'urgent' | 'semi-urgent' | 'routine';
  timeTarget: string;
  evidenceLevel: string;
  indication: string[];
  contraindication: string[];
  steps: ProtocolStep[];
  medications: {
    name: string;
    dosage: string;
    route: string;
    frequency: string;
    indication: string;
  }[];
  equipment: {
    name: string;
    essential: boolean;
    alternative?: string;
  }[];
  staffRequired: string[];
  complications: string[];
  successCriteria: string[];
  followUp: string[];
  clinicalPearls: string[];
  commonMistakes: string[];
  references: string[];
  approvedBy: string;
  lastUpdated: string;
  version: string;
  active: boolean;
}

// Mock protocols data
const mockProtocols: Protocol[] = [
  {
    id: 'PROTO-001',
    name: 'Resusitasi Jantung Paru (CPR) - Dewasa',
    category: 'Kardiovaskular',
    urgencyLevel: 'critical',
    timeTarget: '0 menit - segera',
    evidenceLevel: 'AHA Guidelines 2020',
    indication: [
      'Henti jantung (tidak ada nadi)',
      'Tidak responsif dan tidak bernapas normal',
      'Agonal breathing'
    ],
    contraindication: [
      'DNR (Do Not Resuscitate) order',
      'Tanda kematian yang jelas',
      'Trauma fatal yang tidak dapat dipulihkan'
    ],
    steps: [
      {
        id: 'step-001',
        step: 1,
        title: 'Pastikan keamanan lingkungan',
        description: 'Periksa responsivitas pasien, panggil bantuan, aktifkan sistem emergency',
        timeLimit: '30 detik',
        critical: true,
        equipment: ['AED/Defibrilator'],
        notes: 'Jangan tunda kompresi dada'
      },
      {
        id: 'step-002',
        step: 2,
        title: 'Posisikan pasien',
        description: 'Letakkan pasien di permukaan keras, buka jalan napas',
        timeLimit: '30 detik',
        critical: true,
        equipment: ['Backboard'],
        notes: 'Head tilt-chin lift atau jaw thrust'
      },
      {
        id: 'step-003',
        step: 3,
        title: 'Mulai kompresi dada',
        description: 'Kompresi 30x dengan kedalaman 5-6 cm, rate 100-120/menit',
        timeLimit: 'Kontinyu',
        critical: true,
        equipment: ['Metronome (optional)'],
        notes: 'Minimal interupsi, rotasi setiap 2 menit'
      },
      {
        id: 'step-004',
        step: 4,
        title: 'Berikan ventilasi',
        description: 'Ventilasi 2x setelah 30 kompresi, 1 detik per napas',
        timeLimit: '10 detik',
        critical: true,
        equipment: ['BVM', 'Oksigen'],
        notes: 'Hindari hiperventilasi'
      },
      {
        id: 'step-005',
        step: 5,
        title: 'Defibrilasi jika diperlukan',
        description: 'Analisis ritme, shock jika VF/VT, lanjutkan CPR',
        timeLimit: '2 menit cycle',
        critical: true,
        equipment: ['AED/Defibrilator'],
        notes: 'Minimal interupsi untuk analisis'
      }
    ],
    medications: [
      {
        name: 'Epinefrin',
        dosage: '1 mg',
        route: 'IV/IO',
        frequency: 'Setiap 3-5 menit',
        indication: 'Semua ritme henti jantung'
      },
      {
        name: 'Amiodaron',
        dosage: '300 mg',
        route: 'IV/IO',
        frequency: 'Dosis pertama, kemudian 150 mg',
        indication: 'VF/VT refrakter'
      }
    ],
    equipment: [
      { name: 'AED/Defibrilator', essential: true },
      { name: 'BVM dengan oksigen', essential: true },
      { name: 'Akses IV/IO', essential: true },
      { name: 'Monitor EKG', essential: true },
      { name: 'Suction', essential: false, alternative: 'Manual suction' }
    ],
    staffRequired: ['Dokter', 'Perawat (minimal 2)', 'Paramedis'],
    complications: [
      'Fraktur iga',
      'Pneumothorax',
      'Hemothorax',
      'Cedera organ dalam'
    ],
    successCriteria: [
      'ROSC (Return of Spontaneous Circulation)',
      'Nadi teraba kuat',
      'Tekanan darah stabil',
      'Kesadaran membaik'
    ],
    followUp: [
      'Monitoring ketat di ICU',
      'Evaluasi neurologi',
      'Targeted temperature management',
      'Identifikasi dan terapi penyebab'
    ],
    clinicalPearls: [
      'Kualitas kompresi lebih penting dari kecepatan',
      'Minimal interupsi (<10 detik)',
      'Rotasi petugas kompresi setiap 2 menit',
      'Jangan hentikan CPR untuk intubasi'
    ],
    commonMistakes: [
      'Kompresi terlalu dangkal',
      'Interupsi terlalu lama',
      'Hiperventilasi',
      'Terlambat memberikan epinefrin'
    ],
    references: [
      'AHA Guidelines 2020',
      'ERC Guidelines 2021',
      'PERKI Consensus 2020'
    ],
    approvedBy: 'Dr. Budi Setiawan, Sp.JP',
    lastUpdated: '2024-01-15',
    version: '2.1',
    active: true
  },
  {
    id: 'PROTO-002',
    name: 'Advanced Trauma Life Support (ATLS)',
    category: 'Trauma',
    urgencyLevel: 'critical',
    timeTarget: '10 menit - Golden Period',
    evidenceLevel: 'ATLS 10th Edition',
    indication: [
      'Trauma mayor',
      'Trauma multipel',
      'Trauma dengan gangguan hemodinamik',
      'Trauma dengan gangguan neurologi'
    ],
    contraindication: [
      'Trauma ringan tanpa komplikasi',
      'Pasien dengan DNR order'
    ],
    steps: [
      {
        id: 'step-011',
        step: 1,
        title: 'Primary Survey - Airway',
        description: 'Pastikan jalan napas bebas dengan kontrol C-spine',
        timeLimit: '2 menit',
        critical: true,
        equipment: ['C-spine collar', 'Suction'],
        notes: 'Immobilisasi C-spine sepanjang waktu'
      },
      {
        id: 'step-012',
        step: 2,
        title: 'Primary Survey - Breathing',
        description: 'Evaluasi pernapasan, berikan oksigen, dekompresi jika perlu',
        timeLimit: '2 menit',
        critical: true,
        equipment: ['Oksigen', 'Chest tube set'],
        notes: 'Waspada tension pneumothorax'
      },
      {
        id: 'step-013',
        step: 3,
        title: 'Primary Survey - Circulation',
        description: 'Kontrol perdarahan, akses IV, resusitasi cairan',
        timeLimit: '3 menit',
        critical: true,
        equipment: ['IV line', 'Kristaloid', 'Tourniquet'],
        notes: 'Stop bleeding, restore volume'
      },
      {
        id: 'step-014',
        step: 4,
        title: 'Primary Survey - Disability',
        description: 'Evaluasi neurologis (GCS, pupil, motor)',
        timeLimit: '1 menit',
        critical: true,
        equipment: ['Penlight'],
        notes: 'Dokumentasi GCS baseline'
      },
      {
        id: 'step-015',
        step: 5,
        title: 'Primary Survey - Exposure',
        description: 'Buka pakaian, cegah hipotermia, log roll',
        timeLimit: '2 menit',
        critical: true,
        equipment: ['Warming blanket', 'Scissors'],
        notes: 'Maintain dignity dan temperature'
      }
    ],
    medications: [
      {
        name: 'Kristaloid (RL/NS)',
        dosage: '1-2 Liter',
        route: 'IV',
        frequency: 'Bolus cepat',
        indication: 'Syok hipovolemik'
      },
      {
        name: 'Traneksamat',
        dosage: '1 gram',
        route: 'IV',
        frequency: 'Dosis tunggal dalam 3 jam',
        indication: 'Perdarahan traumatik'
      }
    ],
    equipment: [
      { name: 'C-spine collar', essential: true },
      { name: 'Backboard', essential: true },
      { name: 'Chest tube set', essential: true },
      { name: 'IV access (14G)', essential: true },
      { name: 'Ultrasound (FAST)', essential: false }
    ],
    staffRequired: ['Dokter Trauma', 'Perawat (minimal 3)', 'Radiografer'],
    complications: [
      'Syok hipovolemik',
      'Koagulopati trauma',
      'Hipotermia',
      'Asidosis'
    ],
    successCriteria: [
      'Hemodinamik stabil',
      'Jalan napas aman',
      'Perdarahan terkontrol',
      'GCS stabil/membaik'
    ],
    followUp: [
      'Secondary survey lengkap',
      'Imaging sesuai indikasi',
      'Konsultasi spesialis',
      'Monitoring ketat'
    ],
    clinicalPearls: [
      'ABCDE harus sistematis',
      'Life before limb',
      'Golden hour concept',
      'Prevent secondary injury'
    ],
    commonMistakes: [
      'Melupakan C-spine protection',
      'Terlambat kontrol perdarahan',
      'Over-resusitasi cairan',
      'Tidak sistematis'
    ],
    references: [
      'ATLS 10th Edition',
      'WHO Trauma Guidelines',
      'INAEM Trauma Protocol'
    ],
    approvedBy: 'Dr. Maya Sari, Sp.B',
    lastUpdated: '2024-01-15',
    version: '1.8',
    active: true
  },
  {
    id: 'PROTO-003',
    name: 'Protokol Stroke Akut',
    category: 'Neurologi',
    urgencyLevel: 'urgent',
    timeTarget: '60 menit - Door-to-needle',
    evidenceLevel: 'AHA/ASA Guidelines 2019',
    indication: [
      'Stroke iskemik akut <4.5 jam',
      'Defisit neurologis fokal',
      'NIHSS >4',
      'Onset waktu jelas'
    ],
    contraindication: [
      'Stroke >4.5 jam tanpa imaging',
      'Perdarahan intrakranial',
      'Trauma kepala berat',
      'Operasi mayor <14 hari'
    ],
    steps: [
      {
        id: 'step-021',
        step: 1,
        title: 'FAST Assessment',
        description: 'Face, Arm, Speech, Time - evaluasi cepat stroke',
        timeLimit: '5 menit',
        critical: true,
        equipment: ['NIHSS scale'],
        notes: 'Dokumentasi waktu onset'
      },
      {
        id: 'step-022',
        step: 2,
        title: 'Stabilisasi ABC',
        description: 'Airway, breathing, circulation - vital signs',
        timeLimit: '10 menit',
        critical: true,
        equipment: ['Monitor', 'Oksigen'],
        notes: 'Hindari hipotensi dan hipoksia'
      },
      {
        id: 'step-023',
        step: 3,
        title: 'Pemeriksaan neurologis',
        description: 'NIHSS score, GCS, pupil, motor function',
        timeLimit: '15 menit',
        critical: true,
        equipment: ['NIHSS form'],
        notes: 'Baseline neurologis penting'
      },
      {
        id: 'step-024',
        step: 4,
        title: 'CT scan kepala',
        description: 'Rule out perdarahan, evaluasi early signs',
        timeLimit: '25 menit',
        critical: true,
        equipment: ['CT scan'],
        notes: 'Door-to-CT <25 menit'
      },
      {
        id: 'step-025',
        step: 5,
        title: 'Terapi reperfusi',
        description: 'IV tPA atau mechanical thrombectomy',
        timeLimit: '60 menit',
        critical: true,
        equipment: ['tPA', 'Infusion pump'],
        notes: 'Door-to-needle <60 menit'
      }
    ],
    medications: [
      {
        name: 'Alteplase (tPA)',
        dosage: '0.9 mg/kg (max 90mg)',
        route: 'IV',
        frequency: '10% bolus, 90% infus 1 jam',
        indication: 'Stroke iskemik <4.5 jam'
      },
      {
        name: 'Aspirin',
        dosage: '300 mg',
        route: 'PO/NGT',
        frequency: 'Dosis tunggal',
        indication: 'Jika tidak tPA'
      }
    ],
    equipment: [
      { name: 'CT scan', essential: true },
      { name: 'Infusion pump', essential: true },
      { name: 'NIHSS scale', essential: true },
      { name: 'Blood pressure monitor', essential: true }
    ],
    staffRequired: ['Dokter Neurologi', 'Perawat Stroke', 'Radiografer'],
    complications: [
      'Perdarahan intrakranial',
      'Edema serebri',
      'Transformasi hemoragik',
      'Komplikasi sistemik'
    ],
    successCriteria: [
      'Perbaikan NIHSS ≥4 poin',
      'Tidak ada perdarahan',
      'Rekanalisasi pembuluh',
      'Functional independence'
    ],
    followUp: [
      'Monitoring neurologis ketat',
      'CT control 24 jam',
      'Rehabilitasi dini',
      'Pencegahan sekunder'
    ],
    clinicalPearls: [
      'Time is brain',
      'Door-to-needle <60 menit',
      'Blood pressure management',
      'Early mobilization'
    ],
    commonMistakes: [
      'Terlambat aktivasi stroke team',
      'Delay imaging',
      'Kontraindikasi tidak tepat',
      'Monitoring tidak adekuat'
    ],
    references: [
      'AHA/ASA Guidelines 2019',
      'ESO Guidelines 2021',
      'PERDOSSI Consensus'
    ],
    approvedBy: 'Dr. Neurologi Consultant',
    lastUpdated: '2024-01-15',
    version: '1.5',
    active: true
  }
];

// Validation function for protocol data
const validateProtocolData = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!data.name || typeof data.name !== 'string' || data.name.trim().length < 5) {
    errors.push('Nama protokol harus diisi minimal 5 karakter');
  }
  
  if (!data.category || typeof data.category !== 'string') {
    errors.push('Kategori protokol harus diisi');
  }
  
  if (!data.urgencyLevel || !['critical', 'urgent', 'semi-urgent', 'routine'].includes(data.urgencyLevel)) {
    errors.push('Level urgensi harus critical, urgent, semi-urgent, atau routine');
  }
  
  if (!data.indication || !Array.isArray(data.indication) || data.indication.length === 0) {
    errors.push('Indikasi harus berupa array dan tidak boleh kosong');
  }
  
  if (!data.steps || !Array.isArray(data.steps) || data.steps.length === 0) {
    errors.push('Langkah protokol harus berupa array dan tidak boleh kosong');
  }
  
  return { isValid: errors.length === 0, errors };
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized access' 
      });
    }

    // Check role-based access for UGD protocols
    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'DOCTOR', 'NURSE'];
    if (!allowedRoles.includes(session.user?.role || '')) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Medical staff only.' 
      });
    }

    switch (req.method) {
      case 'GET':
        const { category, urgencyLevel, active = 'true', search } = req.query;
        const categoryStr = category as string;
        const urgencyStr = urgencyLevel as string;
        const activeStr = active as string;
        const searchStr = search as string;
        
        let filteredProtocols = [...mockProtocols];
        
        // Filter by active status
        if (activeStr === 'true') {
          filteredProtocols = filteredProtocols.filter(p => p.active);
        } else if (activeStr === 'false') {
          filteredProtocols = filteredProtocols.filter(p => !p.active);
        }
        
        // Filter by category
        if (categoryStr && categoryStr !== 'all') {
          filteredProtocols = filteredProtocols.filter(p => 
            p.category.toLowerCase() === categoryStr.toLowerCase()
          );
        }
        
        // Filter by urgency level
        if (urgencyStr && urgencyStr !== 'all') {
          filteredProtocols = filteredProtocols.filter(p => p.urgencyLevel === urgencyStr);
        }
        
        // Search in name and indication
        if (searchStr) {
          filteredProtocols = filteredProtocols.filter(p => 
            p.name.toLowerCase().includes(searchStr.toLowerCase()) ||
            p.indication.some(ind => ind.toLowerCase().includes(searchStr.toLowerCase()))
          );
        }
        
        // Sort by urgency level and name
        filteredProtocols.sort((a, b) => {
          const urgencyOrder = { critical: 1, urgent: 2, 'semi-urgent': 3, routine: 4 };
          if (urgencyOrder[a.urgencyLevel] !== urgencyOrder[b.urgencyLevel]) {
            return urgencyOrder[a.urgencyLevel] - urgencyOrder[b.urgencyLevel];
          }
          return a.name.localeCompare(b.name);
        });
        
        return res.status(200).json({
          success: true,
          data: filteredProtocols,
          total: filteredProtocols.length,
          message: 'Treatment protocols retrieved successfully'
        });

      case 'POST':
        // Create new protocol
        const newProtocol = req.body;
        
        // Comprehensive validation
        const validation = validateProtocolData(newProtocol);
        if (!validation.isValid) {
          return res.status(400).json({
            success: false,
            message: 'Data validasi gagal',
            errors: validation.errors
          });
        }
        
        const protocolId = `PROTO-${String(mockProtocols.length + 1).padStart(3, '0')}`;
        const protocol: Protocol = {
          id: protocolId,
          name: newProtocol.name.trim(),
          category: newProtocol.category,
          urgencyLevel: newProtocol.urgencyLevel,
          timeTarget: newProtocol.timeTarget || '',
          evidenceLevel: newProtocol.evidenceLevel || '',
          indication: newProtocol.indication || [],
          contraindication: newProtocol.contraindication || [],
          steps: newProtocol.steps || [],
          medications: newProtocol.medications || [],
          equipment: newProtocol.equipment || [],
          staffRequired: newProtocol.staffRequired || [],
          complications: newProtocol.complications || [],
          successCriteria: newProtocol.successCriteria || [],
          followUp: newProtocol.followUp || [],
          clinicalPearls: newProtocol.clinicalPearls || [],
          commonMistakes: newProtocol.commonMistakes || [],
          references: newProtocol.references || [],
          approvedBy: session.user?.name || 'Unknown',
          lastUpdated: new Date().toISOString().split('T')[0],
          version: '1.0',
          active: true
        };
        
        mockProtocols.push(protocol);
        
        console.log(`New protocol created: ${protocol.name} (${protocol.id})`);
        
        return res.status(201).json({
          success: true,
          data: protocol,
          message: 'Protokol berhasil dibuat'
        });

      case 'PUT':
        // Update protocol
        const { id } = req.query;
        const updates = req.body;
        
        const protocolIndex = mockProtocols.findIndex(p => p.id === id);
        if (protocolIndex === -1) {
          return res.status(404).json({
            success: false,
            message: 'Protocol not found'
          });
        }
        
        // Validate updates if provided
        if (Object.keys(updates).length > 0) {
          const updateValidation = validateProtocolData({ ...mockProtocols[protocolIndex], ...updates });
          if (!updateValidation.isValid) {
            return res.status(400).json({
              success: false,
              message: 'Data validasi gagal',
              errors: updateValidation.errors
            });
          }
        }
        
        mockProtocols[protocolIndex] = {
          ...mockProtocols[protocolIndex],
          ...updates,
          lastUpdated: new Date().toISOString().split('T')[0]
        };
        
        return res.status(200).json({
          success: true,
          data: mockProtocols[protocolIndex],
          message: 'Protocol updated successfully'
        });

      case 'DELETE':
        // Deactivate protocol (soft delete)
        const { protocolId: deleteProtocolId } = req.query;
        
        const index = mockProtocols.findIndex(p => p.id === deleteProtocolId);
        if (index === -1) {
          return res.status(404).json({
            success: false,
            message: 'Protocol not found'
          });
        }
        
        mockProtocols[index].active = false;
        mockProtocols[index].lastUpdated = new Date().toISOString().split('T')[0];
        
        return res.status(200).json({
          success: true,
          message: 'Protocol deactivated successfully'
        });

      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          message: `Method ${req.method} not allowed`
        });
    }
  } catch (error) {
    console.error('UGD Protocols API Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    });
  }
}
