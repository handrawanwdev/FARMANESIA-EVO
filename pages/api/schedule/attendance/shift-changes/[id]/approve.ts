import type { NextApiRequest, NextApiResponse } from 'next';
import { attendanceBridgeHandler } from '../../bridge';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return attendanceBridgeHandler(req, res, async (adapter, req, res) => {
    const { 
      query: { id },
      method,
      body: { approvedById, status, tenantId }
    } = req;
    
    if (method !== 'PUT') {
      res.setHeader('Allow', ['PUT']);
      return res.status(405).end(`Method ${method} Not Allowed`);
    }

    if (!id || !approvedById || !status || !tenantId) {
      return res.status(400).json({ message: 'id, approvedById, status, dan tenantId diperlukan' });
    }

    try {
      const shiftChange = await adapter.updateShiftChangeStatus(
        id as string,
        approvedById,
        status,
        tenantId
      );

      return res.status(200).json(shiftChange);
    } catch (error) {
      console.error('Error approving shift change:', error);
      return res.status(500).json({ message: 'Terjadi kesalahan saat menyetujui perubahan shift', error: (error as Error).message });
    }
  });
}
