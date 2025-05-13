import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import logger from '@/server/utils/logger';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Hanya menerima metode GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verifikasi session & otorisasi
    const session = await getServerSession(authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid examination ID' });
    }

    // Kode menggunakan pola "Data Mock First" untuk memastikan UI tetap berfungsi
    try {
      // Mock data pemeriksaan fisik lengkap untuk mendukung semua field baru
      const mockExamination = {
        id,
        patientId: 'patient-123',
        mrNumber: 'MR-221045',
        // Vital signs
        bloodPressure: '120/80',
        temperature: '36.8',
        pulseRate: '72',
        respiratoryRate: '18',
        weight: '65',
        height: '170',
        bmi: '22.5',
        weightCategory: 'Normal',
        spo2: '98',
        eyeExamination: 'normal',
        
        // Thorax examination
        thoraxShape: 'normal',
        thoraxMovement: 'simetris',
        thoraxExpansion: 'normal',
        thoraxPalpation: 'normal',
        thoraxNotes: 'Tidak ada kelainan pada inspeksi dan palpasi thorax',
        
        // Heart examination
        heartSound: 'normal',
        heartRhythm: 'reguler',
        heartMurmur: 'tidak_ada',
        ictus: 'normal',
        heartNotes: 'S1-S2 tunggal reguler, tidak ada murmur',
        
        // Lung examination
        breathSound: 'vesikular',
        additionalBreathSound: 'tidak_ada',
        abnormalSoundLocation: 'tidak_ada',
        lungPercussion: 'sonor',
        breathingPattern: 'normal',
        lungNotes: 'Suara nafas vesikular di semua lapang paru',
        
        // Abdomen examination
        abdomenInspection: 'datar',
        peristalsis: 'normal',
        abdomenPercussion: 'timpani',
        abdomenPalpation: 'supel',
        abdomenPainLocation: 'tidak_ada',
        abdomenSpecialSigns: 'tidak_ada',
        abdomenNotes: 'Abdomen supel, tidak ada nyeri tekan',
        
        // Extremities examination
        upperExtremities: 'normal',
        lowerExtremities: 'normal',
        muscleStrength: '55',
        physiologicalReflex: 'normal',
        pathologicalReflex: 'tidak_ada',
        edemaLevel: 'tidak_ada',
        extremitiesNotes: 'Ekstremitas normal, akral hangat, CRT < 2 detik',
        
        // Metadata
        createdAt: new Date().toISOString(),
        createdBy: 'dr.budi@farmanesia.co.id',
        updatedAt: new Date().toISOString(),
        updatedBy: 'dr.budi@farmanesia.co.id',
        status: 'draft',
        
        // Flag transparansi data mock
        isMockData: true
      };

      logger.info(`Retrieved examination data for ID: ${id}`);
      return res.status(200).json({
        examination: mockExamination
      });
    } catch (dbError) {
      logger.error('Database operation failed:', dbError);
      
      // Fallback ke data mock lebih sederhana
      return res.status(200).json({
        examination: {
          id,
          patientId: 'patient-123',
          mrNumber: 'MR-221045',
          bloodPressure: '120/80',
          temperature: '36.8',
          pulseRate: '72',
          respiratoryRate: '18',
          weight: '65',
          height: '170',
          bmi: '22.5',
          isMockData: true
        }
      });
    }
  } catch (error) {
    logger.error('Error retrieving examination data:', error);
    return res.status(500).json({ 
      error: 'Failed to retrieve examination data',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
