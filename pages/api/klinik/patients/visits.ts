import type { NextApiRequest, NextApiResponse } from 'next';
import { Patient } from './index';

// Tipe data untuk kunjungan pasien
export interface PatientVisit {
  id: string;
  patientId: string;
  mrNumber: string; // Referensi ke nomor rekam medis pasien
  visitDate: string;
  visitTime: string;
  queueNumber: string;
  polyclinic: string;
  doctor: string;
  complaints: string;
  diagnosis?: string;
  diagnosisCode?: string;
  treatment?: string;
  prescription?: string[];
  notes?: string;
  status: 'SCHEDULED' | 'WAITING' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  updatedAt: string;
}

// Data contoh untuk kunjungan pasien
const mockVisits: PatientVisit[] = [
  {
    id: '1',
    patientId: '1',
    mrNumber: 'RM-2025-001',
    visitDate: '2025-05-10',
    visitTime: '09:00',
    queueNumber: 'A01',
    polyclinic: 'Poli Umum',
    doctor: 'dr. Bambang Sutrisno',
    complaints: 'Demam, batuk dan pilek selama 3 hari',
    diagnosis: 'Common Cold',
    diagnosisCode: 'J00',
    treatment: 'Istirahat, minum banyak air putih',
    prescription: ['Paracetamol 500mg 3x1', 'Vitamin C 500mg 1x1'],
    notes: 'Pasien diminta kontrol ulang jika gejala tidak membaik dalam 3 hari',
    status: 'WAITING',
    createdAt: '2025-05-10T08:30:00Z',
    updatedAt: '2025-05-10T08:30:00Z'
  },
  {
    id: '2',
    patientId: '2',
    mrNumber: 'RM-2025-002',
    visitDate: '2025-05-10',
    visitTime: '09:15',
    queueNumber: 'A02',
    polyclinic: 'Poli Umum',
    doctor: 'dr. Bambang Sutrisno',
    complaints: 'Nyeri kepala sebelah kanan',
    status: 'WAITING',
    createdAt: '2025-05-10T08:45:00Z',
    updatedAt: '2025-05-10T08:45:00Z'
  },
  {
    id: '3',
    patientId: '3',
    mrNumber: 'RM-2024-156',
    visitDate: '2025-05-10',
    visitTime: '08:30',
    queueNumber: 'B01',
    polyclinic: 'Poli Gigi',
    doctor: 'drg. Ratna Dewi',
    complaints: 'Sakit gigi geraham belakang',
    diagnosis: 'Pulpitis',
    diagnosisCode: 'K04.0',
    treatment: 'Penambalan gigi',
    prescription: ['Amoxicillin 500mg 3x1', 'Asam Mefenamat 500mg 3x1'],
    status: 'PROCESSING',
    createdAt: '2025-05-10T08:15:00Z',
    updatedAt: '2025-05-10T09:30:00Z'
  },
  {
    id: '4',
    patientId: '1',
    mrNumber: 'RM-2025-001',
    visitDate: '2025-05-01',
    visitTime: '10:30',
    queueNumber: 'A05',
    polyclinic: 'Poli Umum',
    doctor: 'dr. Anisa Wijaya, Sp.PD',
    complaints: 'Batuk berdahak selama 1 minggu',
    diagnosis: 'Bronkitis Akut',
    diagnosisCode: 'J20',
    treatment: 'Terapi inhalasi, antibiotik',
    prescription: ['Amoxicillin 500mg 3x1', 'Ambroxol 30mg 3x1', 'Paracetamol 500mg 3x1'],
    notes: 'Pasien diminta untuk melakukan rontgen dada jika batuk tidak membaik',
    status: 'COMPLETED',
    createdAt: '2025-05-01T10:00:00Z',
    updatedAt: '2025-05-01T11:15:00Z'
  },
  {
    id: '5',
    patientId: '1',
    mrNumber: 'RM-2025-001',
    visitDate: '2025-04-15',
    visitTime: '14:00',
    queueNumber: 'C03',
    polyclinic: 'Poli Jantung',
    doctor: 'dr. Hendra Wijaya, Sp.JP',
    complaints: 'Nyeri dada saat aktivitas berat',
    diagnosis: 'Angina Pektoris',
    diagnosisCode: 'I20',
    treatment: 'Tes EKG, Pemberian obat anti angina',
    prescription: ['Isosorbide Dinitrate 5mg 3x1', 'Aspirin 80mg 1x1'],
    notes: 'Pasien dianjurkan untuk mengurangi aktivitas berat dan mengontrol tekanan darah',
    status: 'COMPLETED',
    createdAt: '2025-04-15T13:45:00Z',
    updatedAt: '2025-04-15T15:00:00Z'
  }
];

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    if (req.method === 'GET') {
      // Get patient visits
      const { patientId, mrNumber, status, date } = req.query;
      
      let visits = [...mockVisits];
      
      // Filter by patientId if provided
      if (patientId) {
        visits = visits.filter(v => v.patientId === patientId);
      }
      
      // Filter by mrNumber if provided
      if (mrNumber) {
        visits = visits.filter(v => v.mrNumber === mrNumber);
      }
      
      // Filter by status if provided
      if (status) {
        visits = visits.filter(v => v.status === status);
      }
      
      // Filter by visitDate if provided
      if (date) {
        visits = visits.filter(v => v.visitDate === date);
      }
      
      // Sort by date, most recent first
      visits.sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());
      
      return res.status(200).json({
        success: true,
        data: visits
      });
    } else if (req.method === 'POST') {
      // Create a new visit
      const newVisit: PatientVisit = {
        id: String(mockVisits.length + 1),
        ...req.body,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      return res.status(201).json({
        success: true,
        message: 'Visit created successfully',
        data: newVisit
      });
    } else if (req.method === 'PUT') {
      // Update a visit
      const { id } = req.query;
      
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Visit ID is required'
        });
      }
      
      const visitIndex = mockVisits.findIndex(v => v.id === id);
      
      if (visitIndex === -1) {
        return res.status(404).json({
          success: false,
          message: 'Visit not found'
        });
      }
      
      const updatedVisit = {
        ...mockVisits[visitIndex],
        ...req.body,
        updatedAt: new Date().toISOString()
      };
      
      return res.status(200).json({
        success: true,
        message: 'Visit updated successfully',
        data: updatedVisit
      });
    } else {
      return res.status(405).json({ success: false, message: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error in visits API:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? String(error) : undefined
    });
  }
}
