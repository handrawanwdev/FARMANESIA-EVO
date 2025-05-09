import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/server/monitoring';
import Queue from '@/server/sequelize/models/queue';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid queue ID' });
  }

  try {
    // Find the queue entry
    const queue = await Queue.findByPk(id);
    
    if (!queue) {
      return res.status(404).json({ error: 'Queue not found' });
    }

    // Check if already in service
    if (queue.status === 'in_service') {
      return res.status(400).json({ error: 'Patient already in service' });
    }

    // Check if already done
    if (queue.status === 'done' || queue.status === 'cancelled') {
      return res.status(400).json({ error: `Cannot call patient with status: ${queue.status}` });
    }

    // Update status to 'in_service'
    await queue.update({ status: 'in_service' });

    // Send notification to display/speaker (could use WebSocket or Server-Sent Events)
    // This is a placeholder for future implementation
    logger.info(`Called patient for queue ID: ${id}, number: ${queue.queueNumber}`);

    return res.status(200).json({ 
      success: true, 
      message: 'Patient called successfully',
      queue: queue.toJSON()
    });
  } catch (error) {
    logger.error('Error calling patient:', error);
    return res.status(500).json({ error: 'Failed to call patient' });
  }
}
