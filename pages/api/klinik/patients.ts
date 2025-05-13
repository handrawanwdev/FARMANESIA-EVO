import { NextApiRequest, NextApiResponse } from 'next';
import { createPatient, getPatientById, searchPatients } from '@/server/sequelize/adapters/patient-adapter';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // Create new patient
    const { name, nik, birthDate, gender, phone, address } = req.body;
    if (!name || !nik || !birthDate || !gender) {
      return res.status(400).json({ error: 'Data wajib belum lengkap' });
    }
    const patient = await createPatient({ name, nik, birthDate, gender, phone, address, insuranceType: req.body.insuranceType, insuranceNumber: req.body.insuranceNumber });
    if (!patient || (typeof patient === 'object' && 'error' in patient)) {
      return res.status(400).json({ error: patient && typeof patient === 'object' && 'error' in patient ? patient.error : 'Gagal membuat pasien' });
    }
    return res.status(201).json({ patient });
  } else if (req.method === 'GET') {
    // Search patients by query
    const { query, id } = req.query;
    if (id && typeof id === 'string') {
      const patient = await getPatientById(id);
      if (!patient) return res.status(404).json({ error: 'Pasien tidak ditemukan' });
      return res.status(200).json({ patient });
    }
    if (query && typeof query === 'string') {
      const patients = await searchPatients(query);
      return res.status(200).json({ patients });
    }
    return res.status(400).json({ error: 'Parameter pencarian tidak valid' });
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
