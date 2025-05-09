import Patient, { PatientAttributes } from '../models/patient';
import { logger } from '@/server/monitoring';

export async function createPatient(data: Omit<PatientAttributes, 'id' | 'createdAt' | 'updatedAt'>): Promise<PatientAttributes | { error: string }> {
  try {
    // Unique NIK validation
    const existing = await Patient.findOne({ where: { nik: data.nik } });
    if (existing) {
      return { error: 'NIK sudah terdaftar.' };
    }
    // BPJS number validation (if insuranceType is BPJS)
    if (data.insuranceType === 'BPJS') {
      const bpjsRegex = /^\d{13}$/;
      if (!bpjsRegex.test(data.insuranceNumber || '')) {
        return { error: 'Nomor BPJS harus 13 digit angka.' };
      }
    }
    const patient = await Patient.create(data);
    return patient.toJSON();
  } catch (error) {
    logger.error('Error creating patient:', error);
    return { error: 'Gagal membuat pasien.' };
  }
}

export async function getPatientById(id: string): Promise<PatientAttributes | null> {
  try {
    const patient = await Patient.findByPk(id);
    return patient ? patient.toJSON() : null;
  } catch (error) {
    logger.error('Error fetching patient by ID:', error);
    return null;
  }
}

export async function searchPatients(query: string): Promise<PatientAttributes[]> {
  try {
    const patients = await Patient.findAll({
      where: {
        name: { $like: `%${query}%` },
      },
      limit: 10,
      order: [['name', 'ASC']],
    });
    return patients.map(p => p.toJSON());
  } catch (error) {
    logger.error('Error searching patients:', error);
    return [];
  }
}
