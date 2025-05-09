import { NextApiRequest, NextApiResponse } from 'next';
import { createQueue, getQueueList } from '@/server/sequelize/adapters/queue-adapter';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // Tambah ke antrian
    const { patientId, clinicType } = req.body;
    if (!patientId || !clinicType) {
      return res.status(400).json({ error: 'patientId dan clinicType wajib diisi' });
    }
    const queue = await createQueue(patientId, clinicType);
    if (!queue) {
      return res.status(500).json({ error: 'Gagal menambahkan ke antrian' });
    }
    return res.status(201).json({ queue });
  } else if (req.method === 'GET') {
    // List antrian hari ini per poli
    const { clinicType } = req.query;
    if (!clinicType || typeof clinicType !== 'string') {
      return res.status(400).json({ error: 'clinicType wajib diisi' });
    }
    const list = await getQueueList(clinicType);
    return res.status(200).json({ queue: list });
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
