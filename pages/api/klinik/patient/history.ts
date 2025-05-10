import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from "next-auth/next";
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Tipe data untuk riwayat kunjungan pasien
export interface PatientVisitHistory {
  id: string;
  date: string;
  doctor: string;
  diagnosis: string;
  diagnosisCode?: string;
  medications?: Array<{
    name: string;
    dose?: string;
  }>;
  labResults?: Array<{
    name: string;
    result: string;
    normalRange?: string;
    isAbnormal?: boolean;
  }>;
  vitalSigns?: {
    bloodPressure?: string;
    heartRate?: string;
    temperature?: string;
  };
  notes?: string;
}

// Mock data untuk riwayat kunjungan
const mockPatientHistory: Record<string, PatientVisitHistory[]> = {
  '2': [
    {
      id: '125',
      date: '2025-02-15',
      doctor: 'dr. Anisa Wijaya, Sp.PD',
      diagnosis: 'Faringitis akut',
      diagnosisCode: 'J02.9',
      medications: [
        { name: 'Paracetamol 500mg', dose: '3x1 tab' },
        { name: 'Amoxicillin 500mg', dose: '3x1 cap' }
      ],
      labResults: [
        { name: 'Darah Lengkap', result: 'Leukosit meningkat', isAbnormal: true }
      ],
      vitalSigns: {
        bloodPressure: '120/80 mmHg',
        heartRate: '88 bpm',
        temperature: '38.2°C'
      },
      notes: 'Pasien dianjurkan istirahat dan minum banyak cairan.'
    },
    {
      id: '118',
      date: '2024-11-22',
      doctor: 'dr. Budi Rahardjo',
      diagnosis: 'Gastritis',
      diagnosisCode: 'K29.7',
      medications: [
        { name: 'Omeprazole 20mg', dose: '1x1 cap' },
        { name: 'Antasida', dose: '3x1 tab' }
      ],
      vitalSigns: {
        bloodPressure: '110/70 mmHg',
        heartRate: '76 bpm',
        temperature: '36.8°C'
      },
      notes: 'Hindari makanan pedas dan asam.'
    },
    {
      id: '94',
      date: '2024-08-05',
      doctor: 'dr. Citra Dewi',
      diagnosis: 'Artritis',
      diagnosisCode: 'M13.9',
      medications: [
        { name: 'Ibuprofen 400mg', dose: '3x1 tab' },
        { name: 'Paracetamol 500mg', dose: '3x1 tab' }
      ],
      vitalSigns: {
        bloodPressure: '130/85 mmHg',
        heartRate: '82 bpm',
        temperature: '37.1°C'
      },
      notes: 'Rujuk ke Spesialis Ortopedi jika tidak membaik.'
    }
  ],
  '3': [
    {
      id: '126',
      date: '2025-01-10',
      doctor: 'dr. Diana Putri, Sp.JP',
      diagnosis: 'Hipertensi Esensial',
      diagnosisCode: 'I10',
      medications: [
        { name: 'Amlodipine 10mg', dose: '1x1 tab' },
        { name: 'Captopril 25mg', dose: '2x1 tab' }
      ],
      labResults: [
        { name: 'Elektrolit', result: 'Dalam batas normal', isAbnormal: false },
        { name: 'Fungsi Ginjal', result: 'Dalam batas normal', isAbnormal: false }
      ],
      vitalSigns: {
        bloodPressure: '160/95 mmHg',
        heartRate: '92 bpm',
        temperature: '36.5°C'
      },
      notes: 'Disarankan diet rendah garam dan kontrol tekanan darah secara rutin.'
    },
    {
      id: '115',
      date: '2024-09-28',
      doctor: 'dr. Diana Putri, Sp.JP',
      diagnosis: 'Hipertensi Esensial',
      diagnosisCode: 'I10',
      medications: [
        { name: 'Amlodipine 5mg', dose: '1x1 tab' }
      ],
      vitalSigns: {
        bloodPressure: '150/90 mmHg',
        heartRate: '88 bpm',
        temperature: '36.7°C'
      },
      notes: 'Monitoring efek obat, tanpa efek samping.'
    }
  ],
  '4': [
    {
      id: '127',
      date: '2025-03-22',
      doctor: 'dr. Eko Saputra, Sp.A',
      diagnosis: 'Demam Dengue',
      diagnosisCode: 'A90',
      medications: [
        { name: 'Paracetamol 500mg', dose: '3x1 tab' }
      ],
      labResults: [
        { name: 'Darah Lengkap', result: 'Trombosit 95.000/μL', isAbnormal: true },
        { name: 'NS1 Antigen', result: 'Positif', isAbnormal: true }
      ],
      vitalSigns: {
        bloodPressure: '100/70 mmHg',
        heartRate: '102 bpm',
        temperature: '38.9°C'
      },
      notes: 'Rawat inap untuk monitoring ketat, minum banyak cairan.'
    }
  ]
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Validasi metode HTTP
    if (req.method !== 'GET') {
      return res.status(405).json({ 
        success: false, 
        message: 'Method Not Allowed' 
      });
    }

    // Mendapatkan sesi (opsional untuk pengembangan)
    // const session = await getServerSession(req, res, authOptions);
    // if (!session) {
    //   return res.status(401).json({ 
    //     success: false, 
    //     message: 'Unauthorized' 
    //   });
    // }

    // Mendapatkan ID pasien dari query
    const { patientId } = req.query;

    if (!patientId || typeof patientId !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: 'Patient ID is required' 
      });
    }

    // Mendapatkan data dari mock atau database
    // Di sini kita bisa menambahkan logika untuk mendapatkan data dari database
    // jika tersedia, dengan fallback ke mock data

    // Coba ambil data dari mock
    const patientHistory = mockPatientHistory[patientId] || [];

    // Simulasi delay database (untuk pengembangan)
    await new Promise(resolve => setTimeout(resolve, 500));

    // Kembalikan respons
    return res.status(200).json({
      success: true,
      data: patientHistory,
      isFromMock: true, // Menandakan bahwa data berasal dari mock
      message: 'Riwayat kunjungan pasien berhasil dimuat'
    });

  } catch (error) {
    console.error('Error fetching patient history:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal Server Error',
      error: String(error) 
    });
  }
}
