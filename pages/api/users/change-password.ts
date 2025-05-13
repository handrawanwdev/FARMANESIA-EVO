import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import userAdapter from '@/server/sequelize/adapters/user-adapter';
import { logger } from '@/server/monitoring';
import bcrypt from 'bcryptjs';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getSession({ req });
  if (!session || !session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = (session.user as any).id;
  const tenantId = (session.user as any).tenantId;

  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new password are required' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  try {
    // Get user from DB
    const user = await userAdapter.getUserById(userId, tenantId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Fetch real user instance for password check (Sequelize model)
    const { User } = require('@/server/sequelize/models');
    const dbUser = await User.findOne({ where: { id: userId, tenantId } });
    if (!dbUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    // Check password
    const valid = await bcrypt.compare(currentPassword, dbUser.password);
    if (!valid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }
    // Hash new password
    const hash = await bcrypt.hash(newPassword, 10);
    dbUser.password = hash;
    await dbUser.save();
    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    logger.error('Error changing password:', error);
    return res.status(500).json({ error: 'Failed to change password' });
  }
}
