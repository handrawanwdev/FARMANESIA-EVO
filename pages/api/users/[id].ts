import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import userAdapter from '@/server/sequelize/adapters/user-adapter';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'api-user-detail' });

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  // Allow anonymous access in development
  const isProduction = process.env.NODE_ENV === 'production';
  
  if (!session || !session.user) {
    if (isProduction) {
      return res.status(401).json({ error: 'Unauthorized' });
    } else {
      apiLogger.warn('Anonymous access to user detail API in development mode');
    }
  }

  // Pastikan ada tenantId
  const tenantId = (session?.user as any)?.tenantId || 'default';

  // Setup timeout promise untuk memastikan API tidak blocking terlalu lama
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('API timeout after 5 seconds')), 5000)
  );

  const { id } = req.query;
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'User ID is required' });
  }

  // Log API request
  apiLogger.info(`${req.method} /api/users/[id] request received`, {
    userId: id,
    tenantId,
    method: req.method,
    isAuthenticated: !!session
  });

  try {
    switch (req.method) {
      case 'GET': {
        try {
          // Race antara query dan timeout
          const getUserPromise = userAdapter.getUserById(id, tenantId);
          const user = await Promise.race([getUserPromise, timeoutPromise]);
          
          if (!user) {
            if (isProduction) {
              return res.status(404).json({ error: 'User not found' });
            }
            
            // Return mock data in development
            apiLogger.info('Returning mock user data for development');
            return res.status(200).json({
              user: {
                id,
                name: `Test User ${id}`,
                email: `user${id}@farmanesia.com`,
                role: 'Apoteker',
                department: 'Farmasi',
                phone: '+6281234567890',
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              },
              meta: {
                isFromMock: true
              }
            });
          }
          
          apiLogger.info('User fetched successfully', { userId: id });
          return res.status(200).json({
            user,
            meta: {
              isFromMock: false
            }
          });
        } catch (error: any) {
          apiLogger.error('Error fetching user by ID:', {
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined
          });
          
          // Return mock data as fallback
          if (!isProduction) {
            return res.status(200).json({
              user: {
                id,
                name: `Demo User ${id}`,
                email: `demo${id}@farmanesia.com`,
                role: 'Admin',
                department: 'IT',
                phone: '+6281234567890',
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              },
              meta: {
                isFromMock: true,
                error: error instanceof Error ? error.message : 'Unknown error'
              }
            });
          }
          
          return res.status(500).json({
            error: 'Failed to fetch user',
            message: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
      case 'PUT': {
        try {
          // Validate request body
          const { name, email, phone, imageUrl, role, department } = req.body;
          
          if (!name && !email && !phone && !imageUrl && !role && !department) {
            return res.status(400).json({ error: 'At least one field to update is required' });
          }
          
          // Race antara update dan timeout
          const updateUserPromise = userAdapter.updateUserById(id, tenantId, { 
            name, 
            email, 
            phone, 
            image: imageUrl,
            role,
            department
          });
          
          const updatedUser = await Promise.race([updateUserPromise, timeoutPromise]);
          
          if (!updatedUser) {
            if (isProduction) {
              return res.status(404).json({ error: 'User not found or update failed' });
            }
            
            // Mock update response in development
            apiLogger.info('Returning mock updated user for development');
            return res.status(200).json({
              user: {
                id,
                ...req.body,
                updatedAt: new Date().toISOString()
              },
              meta: {
                isFromMock: true,
                updated: true
              }
            });
          }
          
          apiLogger.info('User updated successfully', { 
            userId: id,
            fields: Object.keys(req.body)
          });
          
          return res.status(200).json({
            user: updatedUser,
            meta: {
              isFromMock: false,
              updated: true
            }
          });
        } catch (error: any) {
          apiLogger.error('Error updating user:', {
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined
          });
          
          return res.status(500).json({
            error: 'Failed to update user',
            message: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
      case 'DELETE': {
        try {
          // Race antara delete dan timeout
          const deleteUserPromise = userAdapter.deleteUserById(id, tenantId);
          const result = await Promise.race([deleteUserPromise, timeoutPromise]);
          
          if (!result) {
            if (isProduction) {
              return res.status(404).json({ error: 'User not found or deletion failed' });
            }
            
            // Mock delete response in development
            apiLogger.info('Returning mock delete response for development');
            return res.status(200).json({
              success: true,
              meta: {
                isFromMock: true,
                deleted: true
              }
            });
          }
          
          apiLogger.info('User deleted successfully', { userId: id });
          return res.status(200).json({
            success: true,
            meta: {
              isFromMock: false,
              deleted: true
            }
          });
        } catch (error: any) {
          apiLogger.error('Error deleting user:', {
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined
          });
          
          return res.status(500).json({
            error: 'Failed to delete user',
            message: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error: any) {
    apiLogger.error('Unexpected error in user API:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
