import type { NextApiRequest, NextApiResponse } from 'next';
import db from '@/models';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'api-role-users' });

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Check if user has admin_operasional role
    if (session?.user?.role !== 'ADMIN_OPERASIONAL') {
      return res.status(403).json({ error: 'Forbidden - Insufficient permissions' });
    }

    // Get role ID from request query
    const { roleId } = req.query;
    if (!roleId || typeof roleId !== 'string') {
      return res.status(400).json({ error: 'Role ID is required' });
    }

    // Check if role exists
    const role = await db.Role.findByPk(roleId);
    if (!role) {
      return res.status(404).json({ error: 'Role not found' });
    }

    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        return await getUsersForRole(req, res, roleId);
      case 'POST':
        return await addUserToRole(req, res, roleId);
      case 'DELETE':
        return await removeUserFromRole(req, res, roleId);
      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    apiLogger.error({ error }, 'Error handling role-users request');
    return res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get all users assigned to a specific role
 */
async function getUsersForRole(req: NextApiRequest, res: NextApiResponse, roleId: string) {
  try {
    const users = await db.User.findAll({
      where: { roleId },
      attributes: ['id', 'name', 'email', 'image']
    });

    return res.status(200).json({ users });
  } catch (error) {
    apiLogger.error({ error }, 'Error getting users for role');
    return res.status(500).json({ error: 'Failed to get users for role' });
  }
}

/**
 * Add a user to a role
 */
async function addUserToRole(req: NextApiRequest, res: NextApiResponse, roleId: string) {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Check if user exists
    const user = await db.User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user's role
    await user.update({ roleId });

    return res.status(200).json({ 
      success: true, 
      message: 'User added to role successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image
      }
    });
  } catch (error) {
    apiLogger.error({ error }, 'Error adding user to role');
    return res.status(500).json({ error: 'Failed to add user to role' });
  }
}

/**
 * Remove a user from a role
 */
async function removeUserFromRole(req: NextApiRequest, res: NextApiResponse, roleId: string) {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Check if user exists and belongs to the specified role
    const user = await db.User.findOne({
      where: { 
        id: userId,
        roleId
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found or does not have this role' });
    }

    // Assign user to default role or null
    await user.update({ roleId: null });

    return res.status(200).json({ 
      success: true, 
      message: 'User removed from role successfully' 
    });
  } catch (error) {
    apiLogger.error({ error }, 'Error removing user from role');
    return res.status(500).json({ error: 'Failed to remove user from role' });
  }
}
