import type { NextApiRequest, NextApiResponse } from 'next';

// Tipe data untuk pasien
export interface Patient {
  id: string;
  mrNumber: string;
  name: string;
  age: number;
  gender: 'Pria' | 'Wanita';
  dob: string;
  address: string;
  phone: string;
  insurance: string;
  insuranceNumber: string;
  nik: string;
  bloodType?: string;
  allergies?: string[];
  createdAt: string;
  updatedAt: string;
}

// Data contoh untuk pasien
const mockPatients: Patient[] = [
  {
    id: '1',
    mrNumber: 'RM-2025-001',
    name: 'Ahmad Rizky',
    age: 35,
    gender: 'Pria',
    dob: '1990-04-15',
    address: 'Jl. Gatot Subroto No. 42, Jakarta Selatan',
    phone: '081234567890',
    insurance: 'BPJS Kesehatan',
    insuranceNumber: '0002458712359',
    nik: '3275012504890001',
    bloodType: 'O+',
    allergies: ['Penisilin', 'Seafood'],
    createdAt: '2024-01-10T08:30:00Z',
    updatedAt: '2024-01-10T08:30:00Z'
  },
  {
    id: '2',
    mrNumber: 'RM-2025-002',
    name: 'Siti Fatimah',
    age: 28,
    gender: 'Wanita',
    dob: '1997-09-23',
    address: 'Jl. Tebet Raya No. 10, Jakarta Selatan',
    phone: '087891234567',
    insurance: 'Asuransi Mandiri',
    insuranceNumber: 'MNL9087151234',
    nik: '3275024309970002',
    bloodType: 'B+',
    allergies: [],
    createdAt: '2024-01-12T09:15:00Z',
    updatedAt: '2024-03-05T14:20:00Z'
  },
  {
    id: '3',
    mrNumber: 'RM-2024-156',
    name: 'Budi Santoso',
    age: 42,
    gender: 'Pria',
    dob: '1983-05-18',
    address: 'Jl. Merdeka No. 5, Jakarta Pusat',
    phone: '085678901234',
    insurance: 'BPJS Kesehatan',
    insuranceNumber: '0001357924680',
    nik: '3271061805830003',
    bloodType: 'A+',
    allergies: ['Sulfa'],
    createdAt: '2023-08-20T10:45:00Z',
    updatedAt: '2025-01-15T11:30:00Z'
  },
  {
    id: '4',
    mrNumber: 'RM-2025-045',
    name: 'Dewi Lestari',
    age: 31,
    gender: 'Wanita',
    dob: '1994-07-11',
    address: 'Jl. Kemang Raya No. 15, Jakarta Selatan',
    phone: '082345678901',
    insurance: 'Prudential',
    insuranceNumber: 'PRD7761290345',
    nik: '3275051107940004',
    bloodType: 'AB+',
    allergies: ['Debu', 'Kacang'],
    createdAt: '2024-02-05T13:20:00Z',
    updatedAt: '2024-02-05T13:20:00Z'
  },
  {
    id: '5',
    mrNumber: 'RM-2025-072',
    name: 'Rudi Hermawan',
    age: 50,
    gender: 'Pria',
    dob: '1975-12-03',
    address: 'Jl. Kelapa Gading Blok C2 No. 8, Jakarta Utara',
    phone: '089876543210',
    insurance: 'Allianz',
    insuranceNumber: 'ALZ4567891230',
    nik: '3275031203750005',
    bloodType: 'O-',
    allergies: [],
    createdAt: '2024-03-18T08:45:00Z',
    updatedAt: '2024-03-18T08:45:00Z'
  }
];

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    if (req.method === 'GET') {
      // Return all patients or filtered by query params
      let patients = [...mockPatients];
      
      // Filter by gender if provided
      if (req.query.gender) {
        patients = patients.filter(p => p.gender === req.query.gender);
      }
      
      // Filter by insurance if provided
      if (req.query.insurance) {
        patients = patients.filter(p => p.insurance.toLowerCase().includes(req.query.insurance as string));
      }
      
      // Search by term in name or mrNumber
      if (req.query.search) {
        const searchTerm = (req.query.search as string).toLowerCase();
        patients = patients.filter(p => 
          p.name.toLowerCase().includes(searchTerm) || 
          p.mrNumber.toLowerCase().includes(searchTerm) ||
          p.nik.includes(searchTerm)
        );
      }
      
      res.status(200).json({
        success: true,
        data: patients
      });
    } else if (req.method === 'POST') {
      // In a real app, this would create a new patient in the database
      // For mock purposes, we'll just return success with the submitted data
      const newPatient = {
        ...req.body,
        id: String(mockPatients.length + 1),
        mrNumber: `RM-${new Date().getFullYear()}-${String(mockPatients.length + 100).padStart(3, '0')}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      res.status(201).json({
        success: true,
        message: 'Patient created successfully',
        data: newPatient
      });
    } else {
      res.status(405).json({ success: false, message: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error in patients API:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? String(error) : undefined
    });
  }
}
