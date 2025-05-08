import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { sequelize } from '../../../../server/sequelize/models';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Auth check
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Only allow POST for extending trials
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id, extendDays } = req.body;

    // Validate input
    if (!id || !extendDays || typeof extendDays !== 'number') {
      return res.status(400).json({ 
        error: 'Invalid input. Both id and extendDays (number) are required.' 
      });
    }

    const { FreeTrialPharmacy } = sequelize.models;

    // Find the free trial pharmacy
    const freeTrial = await FreeTrialPharmacy.findByPk(id);
    if (!freeTrial) {
      return res.status(404).json({ error: 'Free trial pharmacy not found' });
    }

    // Calculate new end date
    const currentEndDate = new Date(freeTrial.endDate);
    const newEndDate = new Date(currentEndDate);
    newEndDate.setDate(newEndDate.getDate() + extendDays);
    
    // Update free trial pharmacy
    await freeTrial.update({
      endDate: newEndDate.toISOString().split('T')[0], // Format as YYYY-MM-DD
      trialDurationDays: freeTrial.trialDurationDays + extendDays
    });

    // Calculate days left
    const today = new Date();
    const daysLeft = Math.ceil((newEndDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    // Return updated free trial with days left
    return res.status(200).json({
      id: freeTrial.id,
      pharmacyName: freeTrial.pharmacyName,
      startDate: freeTrial.startDate,
      endDate: freeTrial.endDate,
      daysLeft: daysLeft > 0 ? daysLeft : 0,
      message: `Free trial extended by ${extendDays} days. New end date: ${freeTrial.endDate}`
    });
  } catch (error) {
    console.error("Error extending free trial:", error);
    return res.status(500).json({ error: "Failed to extend free trial" });
  }
}
