import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/server/monitoring';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      // Extract data from request
      const { patientId, queueId, clinicType, registrationType } = req.body;
      
      // Validate required fields
      if (!patientId || !queueId || !clinicType) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      // Create a billing transaction (stub for now)
      // In a real implementation, this would create an actual transaction in the database
      // based on the clinic type and registration type
      
      const transaction = {
        id: `TR-${Date.now()}`,
        patientId,
        queueId,
        clinicType,
        registrationType: registrationType || 'regular',
        amount: calculateAmount(clinicType, registrationType),
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      
      logger.info(`Created billing transaction for patient ${patientId}, queue ${queueId}`);
      
      return res.status(201).json({ transaction });
    } catch (error) {
      logger.error('Error creating billing transaction:', error);
      return res.status(500).json({ error: 'Failed to create billing transaction' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}

// Helper function to calculate amount based on clinic type and registration type
function calculateAmount(clinicType: string, registrationType?: string): number {
  const baseAmount = {
    'poli-umum': 50000,
    'poli-gigi': 75000,
    'poli-spesialis': 150000,
    'laboratorium': 100000,
    'radiologi': 200000
  }[clinicType] || 50000;
  
  // Add premium if it's a premium/VIP registration
  const premiumMultiplier = registrationType === 'premium' ? 1.5 : 1;
  
  return baseAmount * premiumMultiplier;
}
