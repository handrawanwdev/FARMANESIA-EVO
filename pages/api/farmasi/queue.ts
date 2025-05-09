import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/server/monitoring';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      // Extract data from request
      const { patientId, queueId, prescription = [] } = req.body;
      
      // Validate required fields
      if (!patientId || !queueId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      // Create a pharmacy queue entry (stub for now)
      // In a real implementation, this would create a queue in the pharmacy system
      
      const pharmaQueue = {
        id: `PQ-${Date.now()}`,
        patientId,
        queueId,
        prescription,
        status: 'pending',
        priority: prescription.length > 0 ? 'high' : 'normal',
        createdAt: new Date().toISOString()
      };
      
      logger.info(`Added patient ${patientId} to pharmacy queue, queue ${queueId}`);
      
      return res.status(201).json({ queue: pharmaQueue });
    } catch (error) {
      logger.error('Error adding to pharmacy queue:', error);
      return res.status(500).json({ error: 'Failed to add to pharmacy queue' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
