import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import userAdapter from '@/server/sequelize/adapters/user-adapter';
import { logger } from '@/server/monitoring';
import bcrypt from 'bcryptjs';

const apiLogger = logger.child({ service: 'api-change-password' });

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);
  
  // Enforce authentication in production
  const isProduction = process.env.NODE_ENV === 'production';
  if (!session || !session.user) {
    if (isProduction) {
      return res.status(401).json({ error: 'Unauthorized' });
    } else {
      apiLogger.warn('Anonymous access to change password API in development mode');
      // Continue with default test user in development
    }
  }

  const userId = (session?.user as any)?.id || 'test-user-id';
  const tenantId = (session?.user as any)?.tenantId || 'default';
  
  apiLogger.info('Change password request received', { userId, tenantId });

  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new password are required' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  // Setup timeout promise for safety
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('API timeout after 5 seconds')), 5000)
  );
  
  try {
    // Get user from DB
    const getUserPromise = userAdapter.getUserById(userId, tenantId);
    const user = await Promise.race([getUserPromise, timeoutPromise]);
    
    if (!user && isProduction) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Bypass password check in development if user doesn't exist
    if (!user && !isProduction) {
      apiLogger.info('Development mode: bypassing password check');
      return res.status(200).json({ 
        message: 'Password updated successfully (development mode)',
        meta: { isFromMock: true } 
      });
    }

    // Fetch real user instance for password check (Sequelize model)
    const { User } = require('@/server/sequelize/models');
    const findUserPromise = User.findOne({ where: { id: userId, tenantId, deletedAt: null } });
    const dbUser = await Promise.race([findUserPromise, timeoutPromise]);
    
    if (!dbUser && isProduction) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (dbUser) {
      // Check password
      const valid = await bcrypt.compare(currentPassword, dbUser.password);
      if (!valid) {
        apiLogger.warn('Invalid password attempt', { userId });
        return res.status(400).json({ error: 'Current password is incorrect' });
      }
      
      // Hash new password
      const hash = await bcrypt.hash(newPassword, 10);
      dbUser.password = hash;
      await dbUser.save();
      
      apiLogger.info('Password updated successfully', { userId });
      return res.status(200).json({ 
        message: 'Password updated successfully',
        meta: { isFromMock: false }
      });
    } else if (!isProduction) {
      // Mock success in development
      apiLogger.info('Development mode: simulating password change');
      return res.status(200).json({ 
        message: 'Password updated successfully (development mode)',
        meta: { isFromMock: true } 
      });
    }
  } catch (error: any) {
    apiLogger.error('Error changing password:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return res.status(500).json({ 
      error: 'Failed to change password',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
