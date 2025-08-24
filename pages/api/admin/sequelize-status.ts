import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../api/auth/[...nextauth]';

// Config file that tracks ORM selection
import { getConfig, CONFIG_KEYS } from '../../../config/features';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Check if user is authenticated and has admin role
  const session = await getServerSession(req, res, authOptions);
  if (!session || session.user?.role !== 'ADMIN') {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    try {
      // Get current Sequelize usage status
      const useSequelize = getConfig(CONFIG_KEYS.USE_SEQUELIZE) ?? true; // Default to true
      
      return res.status(200).json({ useSequelize });
    } catch (error) {
      console.error('Error getting Sequelize status:', error);
      return res.status(500).json({ message: 'Failed to get Sequelize status' });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}
