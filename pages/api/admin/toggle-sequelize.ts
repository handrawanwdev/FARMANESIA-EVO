import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../api/auth/[...nextauth]';

// Config management utilities
import { setConfig, CONFIG_KEYS } from '../../../config/features';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Check if user is authenticated and has admin role
  const session = await getServerSession(req, res, authOptions);
  if (!session || session.user?.role !== 'ADMIN') {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  if (req.method === 'POST') {
    try {
      const { useSequelize } = req.body;
      
      if (typeof useSequelize !== 'boolean') {
        return res.status(400).json({ message: 'useSequelize must be a boolean' });
      }
      
      // Set Sequelize usage status in configuration
      await setConfig(CONFIG_KEYS.USE_SEQUELIZE, useSequelize);
      
      return res.status(200).json({ 
        success: true, 
        useSequelize,
        message: useSequelize ? 'Sequelize activated successfully' : 'Reverted to Prisma successfully'
      });
    } catch (error) {
      console.error('Error toggling Sequelize status:', error);
      return res.status(500).json({ message: 'Failed to toggle Sequelize status' });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}
