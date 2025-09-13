import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

// Validation schemas
interface PatientValidation {
  name: string;
  age?: number;
  gender?: 'Laki-laki' | 'Perempuan';
  mrn?: string;
  complaint: string;
  triageLevel?: number;
  vitalSigns?: {
    bloodPressure?: string;
    heartRate?: number;
    temperature?: number;
    oxygenSaturation?: number;
    respiratoryRate?: number;
  };
  contactInfo?: {
    phone?: string;
    address?: string;
    emergencyContact?: string;
  };
  medicalHistory?: string[];
  allergies?: string[];
  currentMedications?: string[];
}

const validatePatientData = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!data.name || typeof data.name !== 'string' || data.name.trim().length < 2) {
    errors.push('Nama pasien harus diisi minimal 2 karakter');
  }
  
  if (!data.complaint || typeof data.complaint !== 'string' || data.complaint.trim().length < 5) {
    errors.push('Keluhan utama harus diisi minimal 5 karakter');
  }
  
  if (data.age && (typeof data.age !== 'number' || data.age < 0 || data.age > 150)) {
    errors.push('Umur harus berupa angka antara 0-150');
  }
  
  if (data.gender && !['Laki-laki', 'Perempuan'].includes(data.gender)) {
    errors.push('Jenis kelamin harus Laki-laki atau Perempuan');
  }
  
  if (data.triageLevel && (typeof data.triageLevel !== 'number' || data.triageLevel < 1 || data.triageLevel > 5)) {
    errors.push('Level triage harus berupa angka 1-5');
  }
  
  if (data.vitalSigns) {
    const { heartRate, temperature, oxygenSaturation, respiratoryRate } = data.vitalSigns;
    
    if (heartRate && (typeof heartRate !== 'number' || heartRate < 30 || heartRate > 250)) {
      errors.push('Denyut nadi harus berupa angka antara 30-250');
    }
    
    if (temperature && (typeof temperature !== 'number' || temperature < 30 || temperature > 45)) {
      errors.push('Suhu tubuh harus berupa angka antara 30-45°C');
    }
    
    if (oxygenSaturation && (typeof oxygenSaturation !== 'number' || oxygenSaturation < 50 || oxygenSaturation > 100)) {
      errors.push('Saturasi oksigen harus berupa angka antara 50-100%');
    }
    
    if (respiratoryRate && (typeof respiratoryRate !== 'number' || respiratoryRate < 5 || respiratoryRate > 60)) {
      errors.push('Laju napas harus berupa angka antara 5-60');
    }
  }
  
  return { isValid: errors.length === 0, errors };
};

const calculateTriageScore = (vitalSigns: any, complaint: string, age: number): number => {
  let score = 5; // Default non-urgent
  
  // Critical conditions based on complaint
  const criticalKeywords = ['nyeri dada', 'sesak napas berat', 'tidak sadar', 'kejang', 'perdarahan hebat'];
  if (criticalKeywords.some(keyword => complaint.toLowerCase().includes(keyword))) {
    score = Math.min(score, 1);
  }
  
  // Urgent conditions
  const urgentKeywords = ['demam tinggi', 'muntah darah', 'nyeri perut hebat', 'trauma'];
  if (urgentKeywords.some(keyword => complaint.toLowerCase().includes(keyword))) {
    score = Math.min(score, 2);
  }
  
  // Vital signs assessment
  if (vitalSigns) {
    const { heartRate, temperature, oxygenSaturation, respiratoryRate } = vitalSigns;
    
    // Critical vital signs
    if (heartRate && (heartRate < 50 || heartRate > 150)) score = Math.min(score, 1);
    if (temperature && (temperature < 35 || temperature > 40)) score = Math.min(score, 1);
    if (oxygenSaturation && oxygenSaturation < 90) score = Math.min(score, 1);
    if (respiratoryRate && (respiratoryRate < 10 || respiratoryRate > 30)) score = Math.min(score, 1);
    
    // Urgent vital signs
    if (heartRate && (heartRate < 60 || heartRate > 120)) score = Math.min(score, 2);
    if (temperature && (temperature < 36 || temperature > 38.5)) score = Math.min(score, 2);
    if (oxygenSaturation && oxygenSaturation < 95) score = Math.min(score, 2);
  }
  
  // Age considerations
  if (age < 2 || age > 80) {
    score = Math.min(score, 2); // Higher priority for very young or elderly
  }
  
  return score;
};

// Mock data for UGD patients
const mockPatients = [
  {
    id: 'UGD-001',
    name: 'Ahmad Santoso',
    age: 45,
    gender: 'Laki-laki',
    mrn: 'MR001234',
    complaint: 'Nyeri dada hebat',
    triageLevel: 1,
    triageColor: 'red',
    arrivalTime: '2024-01-15T08:30:00Z',
    vitalSigns: {
      bloodPressure: '180/110',
      heartRate: 120,
      temperature: 37.2,
      oxygenSaturation: 95,
      respiratoryRate: 24
    },
    status: 'in_treatment',
    assignedBed: 'BED-01',
    assignedDoctor: 'Dr. Budi Setiawan, Sp.JP',
    estimatedWaitTime: 0
  },
  {
    id: 'UGD-002',
    name: 'Siti Rahayu',
    age: 32,
    gender: 'Perempuan',
    mrn: 'MR001235',
    complaint: 'Demam tinggi dan sesak napas',
    triageLevel: 2,
    triageColor: 'orange',
    arrivalTime: '2024-01-15T09:15:00Z',
    vitalSigns: {
      bloodPressure: '130/80',
      heartRate: 100,
      temperature: 39.5,
      oxygenSaturation: 92,
      respiratoryRate: 28
    },
    status: 'waiting',
    assignedBed: null,
    assignedDoctor: null,
    estimatedWaitTime: 15
  },
  {
    id: 'UGD-003',
    name: 'Budi Hartono',
    age: 28,
    gender: 'Laki-laki',
    mrn: 'MR001236',
    complaint: 'Luka bakar di tangan',
    triageLevel: 3,
    triageColor: 'yellow',
    arrivalTime: '2024-01-15T09:45:00Z',
    vitalSigns: {
      bloodPressure: '120/70',
      heartRate: 85,
      temperature: 36.8,
      oxygenSaturation: 98,
      respiratoryRate: 18
    },
    status: 'registered',
    assignedBed: null,
    assignedDoctor: null,
    estimatedWaitTime: 45
  }
];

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

    // Check role-based access for UGD
    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'DOCTOR', 'NURSE', 'PARAMEDIC'];
    if (!allowedRoles.includes(session.user?.role || '')) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Medical staff only.' 
      });
    }

    switch (req.method) {
      case 'GET':
        // Get all UGD patients or filter by status/triage
        const { status, triageLevel, limit = '50' } = req.query;
        const statusStr = status as string;
        const triageLevelStr = triageLevel as string;
        const limitStr = limit as string;
        
        let filteredPatients = [...mockPatients];
        
        if (statusStr && statusStr !== 'all') {
          filteredPatients = filteredPatients.filter(p => p.status === statusStr);
        }
        
        if (triageLevelStr && triageLevelStr !== 'all') {
          const triageLevelNum = parseInt(triageLevelStr);
          filteredPatients = filteredPatients.filter(p => p.triageLevel === triageLevelNum);
        }
        
        // Sort by triage level (most critical first) then by arrival time
        filteredPatients.sort((a, b) => {
          if (a.triageLevel !== b.triageLevel) {
            return a.triageLevel - b.triageLevel;
          }
          return new Date(a.arrivalTime).getTime() - new Date(b.arrivalTime).getTime();
        });
        
        const limitNum = parseInt(limitStr);
        filteredPatients = filteredPatients.slice(0, limitNum);
        
        return res.status(200).json({
          success: true,
          data: filteredPatients,
          total: filteredPatients.length,
          message: 'UGD patients retrieved successfully'
        });

      case 'POST':
        // Register new UGD patient
        const newPatient = req.body;
        
        // Comprehensive validation
        const validation = validatePatientData(newPatient);
        if (!validation.isValid) {
          return res.status(400).json({
            success: false,
            message: 'Data validasi gagal',
            errors: validation.errors
          });
        }
        
        // Auto-calculate triage level if not provided
        let finalTriageLevel = newPatient.triageLevel;
        if (!finalTriageLevel && newPatient.vitalSigns && newPatient.age) {
          finalTriageLevel = calculateTriageScore(newPatient.vitalSigns, newPatient.complaint, newPatient.age);
        }
        
        // Ensure triage level is a number
        const triageLevelNum = finalTriageLevel || 5;
        
        // Generate patient ID and MRN if not provided
        const newPatientId = `UGD-${String(mockPatients.length + 1).padStart(3, '0')}`;
        const mrn = newPatient.mrn || `MR${String(Date.now()).slice(-6)}`;
        
        // Calculate estimated wait time based on triage level and current queue
        const currentQueue = mockPatients.filter(p => ['registered', 'waiting'].includes(p.status));
        const higherPriorityCount = currentQueue.filter(p => p.triageLevel < triageLevelNum).length;
        const estimatedWaitTime = Math.max(0, higherPriorityCount * 15 + (triageLevelNum - 1) * 10);
        
        const triageColors = ['', 'red', 'orange', 'yellow', 'green', 'blue'];
        
        const patient = {
          id: newPatientId,
          name: newPatient.name.trim(),
          age: newPatient.age || null,
          gender: newPatient.gender || null,
          mrn,
          complaint: newPatient.complaint.trim(),
          triageLevel: triageLevelNum,
          triageColor: triageColors[triageLevelNum] || 'blue',
          arrivalTime: new Date().toISOString(),
          vitalSigns: newPatient.vitalSigns || {
            bloodPressure: '',
            heartRate: 0,
            temperature: 0,
            oxygenSaturation: 0,
            respiratoryRate: 0
          },
          status: 'registered' as const,
          assignedBed: null,
          assignedDoctor: null,
          estimatedWaitTime
        };
        
        mockPatients.push(patient);
        
        // Log patient registration
        console.log(`New UGD patient registered: ${patient.name} (${patient.id}) - Triage Level ${patient.triageLevel}`);
        
        return res.status(201).json({
          success: true,
          data: patient,
          message: 'Pasien berhasil didaftarkan di UGD',
          estimatedWaitTime: patient.estimatedWaitTime
        });

      case 'PUT':
        // Update patient information
        const { id } = req.query;
        const updates = req.body;
        
        const patientIndex = mockPatients.findIndex(p => p.id === id);
        if (patientIndex === -1) {
          return res.status(404).json({
            success: false,
            message: 'Patient not found'
          });
        }
        
        mockPatients[patientIndex] = {
          ...mockPatients[patientIndex],
          ...updates
        };
        
        return res.status(200).json({
          success: true,
          data: mockPatients[patientIndex],
          message: 'Patient updated successfully'
        });

      case 'DELETE':
        // Discharge patient
        const { patientId: deletePatientId } = req.query;
        
        const index = mockPatients.findIndex(p => p.id === deletePatientId);
        if (index === -1) {
          return res.status(404).json({
            success: false,
            message: 'Patient not found'
          });
        }
        
        mockPatients.splice(index, 1);
        
        return res.status(200).json({
          success: true,
          message: 'Patient discharged successfully'
        });

      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          message: `Method ${req.method} not allowed`
        });
    }
  } catch (error) {
    console.error('UGD Patients API Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    });
  }
}
