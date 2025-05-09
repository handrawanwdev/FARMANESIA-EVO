import Queue, { QueueAttributes } from '../models/queue';
import { logger } from '@/server/monitoring';

async function notifyServices(queue: QueueAttributes, patientData: any): Promise<void> {
  try {
    // 1. Notify billing
    const billingRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/billing/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId: queue.patientId,
        queueId: queue.id,
        clinicType: queue.clinicType,
        registrationType: 'regular' // Can be customized based on patient or clinic
      })
    });
    
    if (!billingRes.ok) {
      logger.error(`Failed to notify billing for queue ${queue.id}`);
    }

    // 2. Notify farmasi (if applicable)
    const farmasiRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/farmasi/queue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId: queue.patientId,
        queueId: queue.id,
        prescription: [] // No prescription yet, will be added by doctor later
      })
    });
    
    if (!farmasiRes.ok) {
      logger.error(`Failed to notify pharmacy for queue ${queue.id}`);
    }

    // 3. Notify poli
    const poliRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/poli/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clinicType: queue.clinicType,
        queueId: queue.id,
        patientId: queue.patientId,
        queueNumber: queue.queueNumber,
        patientName: patientData?.name || ''
      })
    });
    
    if (!poliRes.ok) {
      logger.error(`Failed to notify poli for queue ${queue.id}`);
    }
    
    logger.info(`Successfully integrated queue ${queue.id} with all services`);
  } catch (error) {
    logger.error('Error integrating services:', error);
    // Don't throw here, as this is an async notification that shouldn't block the main flow
  }
}

export async function createQueue(patientId: string, clinicType: string): Promise<QueueAttributes | null> {
  try {
    // Get the last queue number for today and this clinicType
    const today = new Date();
    today.setHours(0,0,0,0);
    const lastQueue = await Queue.findOne({
      where: {
        clinicType,
        createdAt: { $gte: today },
      },
      order: [['queueNumber', 'DESC']],
    });
    const nextNumber = lastQueue ? lastQueue.queueNumber + 1 : 1;
    const queue = await Queue.create({ patientId, clinicType, queueNumber: nextNumber });
    
    // Get patient data for notifications
    const patient = await Patient.findByPk(patientId);
    
    // Notify other services (async, don't await)
    notifyServices(queue.toJSON(), patient?.toJSON()).catch(err => {
      logger.error('Failed to notify services:', err);
    });
    
    return queue.toJSON();
  } catch (error) {
    logger.error('Error creating queue:', error);
    return null;
  }
}

import Patient from '../models/patient';

export async function getQueueList(clinicType: string): Promise<any[]> {
  try {
    const today = new Date();
    today.setHours(0,0,0,0);
    const queues = await Queue.findAll({
      where: {
        clinicType,
        createdAt: { $gte: today },
      },
      order: [['queueNumber', 'ASC']],
      include: [
        {
          model: Patient,
          attributes: ['name', 'nik'],
        },
      ],
    });
    return queues.map(q => {
      const qJson = q.toJSON();
      return {
        ...qJson,
        patientName: qJson.Patient?.name || '-',
        patientNik: qJson.Patient?.nik || '-',
      };
    });
  } catch (error) {
    logger.error('Error fetching queue list:', error);
    return [];
  }
}
