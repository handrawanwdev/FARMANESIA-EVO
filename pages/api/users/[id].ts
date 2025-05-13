import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import userAdapter from '@/server/sequelize/adapters/user-adapter';
import { logger } from '@/server/monitoring';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });

  if (!session || !session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const tenantId = (session.user as any).tenantId;
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }

  const { id } = req.query;
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'User ID is required' });
  }

  switch (req.method) {
    case 'GET': {
      try {
        const user = await userAdapter.getUserById(id, tenantId);
        if (!user) {
          return res.status(404).json({ error: 'User not found' });
        }
        return res.status(200).json({ user });
      } catch (error) {
        logger.error('Error fetching user by ID:', error);
        return res.status(500).json({ error: 'Failed to fetch user' });
      }
    }
    case 'PUT': {
      try {
        const { name, email, phone, imageUrl } = req.body;
        const updatedUser = await userAdapter.updateUserById(id, tenantId, { name, email, phone, image: imageUrl });
        if (!updatedUser) {
          return res.status(404).json({ error: 'User not found or update failed' });
        }
        return res.status(200).json({ user: updatedUser });
      } catch (error) {
        logger.error('Error updating user:', error);
        return res.status(500).json({ error: 'Failed to update user' });
      }
    }
    default:
      res.setHeader('Allow', ['GET', 'PUT']);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
