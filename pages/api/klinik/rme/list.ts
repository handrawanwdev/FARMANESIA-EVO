import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from "next-auth/next";
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Mock data for patient records
const patientRecordsMock = [
  {
    id: '2',
    mrNumber: 'MR-221045',
    name: 'Siti Nurhayati',
    age: 32,
    gender: 'Wanita',
    dob: '1993-05-12',
    address: 'Jl. Bunga Melati No. 23, Jakarta Selatan',
    phone: '081234567890',
    insurance: 'BPJS Kesehatan',
    insuranceNumber: '0002342341511',
    complaints: 'Sakit kepala, mual',
    queueNumber: 'A002',
    visitDate: '2025-05-10',
    visitTime: '08:45',
    lastVisit: '2025-02-15',
    primaryDiagnosis: 'Faringitis akut',
    doctor: 'dr. Anisa Wijaya, Sp.PD'
  },
  {
    id: '3',
    mrNumber: 'MR-221046',
    name: 'Budi Santoso',
    age: 45,
    gender: 'Pria',
    dob: '1980-04-18',
    address: 'Jl. Melur No. 10, Jakarta Timur',
    phone: '081234567891',
    insurance: 'Mandiri',
    insuranceNumber: 'MND-202304',
    complaints: 'Nyeri dada, sesak napas',
    queueNumber: 'B005',
    visitDate: '2025-05-09',
    visitTime: '10:10',
    lastVisit: '2025-01-05',
    primaryDiagnosis: 'Hipertensi',
    doctor: 'dr. Citra Dewi'
  },
  {
    id: '4',
    mrNumber: 'MR-221047',
    name: 'Rina Marlina',
    age: 28,
    gender: 'Wanita',
    dob: '1997-01-22',
    address: 'Jl. Kenanga No. 5, Jakarta Barat',
    phone: '081234567892',
    insurance: 'BPJS Kesehatan',
    insuranceNumber: '0002342341512',
    complaints: 'Demam, batuk',
    queueNumber: 'C008',
    visitDate: '2025-05-08',
    visitTime: '09:30',
    lastVisit: '2024-12-11',
    primaryDiagnosis: 'Infeksi Saluran Pernapasan Atas',
    doctor: 'dr. Hadi Suwanto'
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    // Auth check: only allow if session exists and user has one of allowed roles
    const session = await getServerSession(req, res, authOptions);
    if (!session || !['ADMIN','DOCTOR','NURSE','PHARMACIST','MANAGER'].includes(session.user?.role)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    // Filtering/search (simple, mock)
    const { q } = req.query;
    let filtered = patientRecordsMock;
    if (typeof q === 'string' && q.length > 0) {
      filtered = patientRecordsMock.filter(
        (rec) => rec.name.toLowerCase().includes(q.toLowerCase()) ||
                  rec.mrNumber.toLowerCase().includes(q.toLowerCase())
      );
    }
    return res.status(200).json({ success: true, data: filtered, isFromMock: true });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch patient records', details: error } );
  }
}
