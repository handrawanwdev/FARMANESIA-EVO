import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/server/monitoring';
import Queue from '@/server/sequelize/models/queue';
import Patient from '@/server/sequelize/models/patient';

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

    // Check if not in service
    if (queue.status !== 'in_service') {
      return res.status(400).json({ error: `Cannot complete patient with status: ${queue.status}` });
    }

    // Update status to 'done'
    await queue.update({ status: 'done' });

    // Get patient data for notification
    const patient = await Patient.findByPk(queue.patientId);
    const patientName = patient ? patient.name : 'Unknown';

    // Notify farmasi that examination is complete
    try {
      const farmasiUrl = `${process.env.NEXT_PUBLIC_API_URL || ''}/api/farmasi/queue`;
      await fetch(farmasiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: queue.patientId,
          queueId: queue.id,
          status: 'ready',
          priority: 'normal',
          patientName
        })
      });
    } catch (err) {
      logger.error('Failed to notify farmasi:', err);
      // Continue even if notification fails
    }

    // Notify billing that examination is complete
    try {
      const billingUrl = `${process.env.NEXT_PUBLIC_API_URL || ''}/api/billing/transactions/update`;
      await fetch(billingUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          queueId: queue.id,
          status: 'ready_for_payment',
          patientId: queue.patientId
        })
      });
    } catch (err) {
      logger.error('Failed to notify billing:', err);
      // Continue even if notification fails
    }

    logger.info(`Completed examination for queue ID: ${id}, number: ${queue.queueNumber}`);

    return res.status(200).json({ 
      success: true, 
      message: 'Patient examination completed',
      queue: queue.toJSON()
    });
  } catch (error) {
    logger.error('Error completing patient examination:', error);
    return res.status(500).json({ error: 'Failed to complete patient examination' });
  }
}
