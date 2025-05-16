import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { logger } from '@/server/monitoring';
import { User } from '@/server/sequelize/models/user';

const apiLogger = logger.child({ service: 'api-user-profile' });

/**
 * Handler for user profile API
 * GET: Retrieves current user profile data
 * PUT: Updates user profile data
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  
  // Enforce authentication in production
  const isProduction = process.env.NODE_ENV === 'production';
  if (!session || !session.user) {
    if (isProduction) {
      return res.status(401).json({ error: 'Unauthorized' });
    } else {
      apiLogger.warn('Anonymous access to user profile API in development mode');
      // Use default test user for development
    }
  }

  // Get user ID from session
  const userId = (session?.user as any)?.id || 'test-user-id';
  const tenantId = (session?.user as any)?.tenantId || 'default';
  
  // Setup timeout promise to prevent long-running operations
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('API timeout after 5 seconds')), 5000)
  );
  
  try {
    // Handle GET request - Retrieve user profile
    if (req.method === 'GET') {
      apiLogger.info('GET /api/users/profile request received', { 
        userId,
        tenantId,
        isAuthenticated: !!session 
      });
      
      try {
        // Query user data with timeout protection
        const getUserPromise = User.findOne({
          where: {
            id: userId,
            tenantId,
            deletedAt: null
          },
          attributes: { 
            exclude: ['password', 'deletedAt'] 
          }
        });
        
        const user = await Promise.race([getUserPromise, timeoutPromise]) as any;
        
        if (!user && isProduction) {
          return res.status(404).json({ error: 'User not found' });
        }
        
        // Use mock data if user not found, especially in development
        const userData = user || {
          id: 'test-user-id',
          name: 'Test User',
          email: 'testuser@farmanesia.com',
          role: 'Admin',
          department: 'Development',
          phoneNumber: '+6281234567890',
          avatarUrl: null,
          preferences: {
            theme: 'light',
            language: 'id',
            notifications: {
              email: true,
              push: true
            }
          }
        };
        
        apiLogger.info('Successfully retrieved user profile', {
          isFromMock: !user
        });
        
        return res.status(200).json({
          user: userData,
          meta: {
            isFromMock: !user
          }
        });
      } catch (error: any) {
        apiLogger.error('Error fetching user profile:', {
          error: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined
        });
        
        // Return mock data as fallback
        const mockUserProfile = {
          id: userId,
          name: 'Demo User',
          email: 'demouser@farmanesia.com',
          role: 'Apoteker',
          department: 'Farmasi',
          phoneNumber: '+6281234567890',
          avatarUrl: null,
          preferences: {
            theme: 'light',
            language: 'id',
            notifications: {
              email: true,
              push: true
            }
          }
        };
        
        return res.status(200).json({
          user: mockUserProfile,
          meta: {
            isFromMock: true,
            error: error instanceof Error ? error.message : 'Unknown error'
          }
        });
      }
    } 
    // Handle PUT request - Update user profile
    else if (req.method === 'PUT') {
      apiLogger.info('PUT /api/users/profile request received', { 
        userId,
        tenantId,
        body: req.body
      });
      
      try {
        // Get user data from request body
        const { name, email, phoneNumber, preferences } = req.body;
        
        // Validate input
        if (!name && !email && !phoneNumber && !preferences) {
          return res.status(400).json({ error: 'No data provided for update' });
        }
        
        // Build update data object
        const updateData: any = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (phoneNumber) updateData.phoneNumber = phoneNumber;
        if (preferences) updateData.preferences = preferences;
        
        // Update user profile with timeout protection
        const updateUserPromise = User.update(
          updateData,
          {
            where: {
              id: userId,
              tenantId,
              deletedAt: null
            },
            returning: true
          }
        );
        
        const [updated, updatedUsers] = await Promise.race([updateUserPromise, timeoutPromise]) as any;
        
        if (updated === 0 && isProduction) {
          return res.status(404).json({ error: 'User not found or update failed' });
        }
        
        // Get updated user data
        const getUserPromise = User.findOne({
          where: {
            id: userId,
            tenantId,
            deletedAt: null
          },
          attributes: { 
            exclude: ['password', 'deletedAt'] 
          }
        });
        
        const updatedUser = await Promise.race([getUserPromise, timeoutPromise]) as any;
        
        // Return updated user data or mock in development
        apiLogger.info('Successfully updated user profile', {
          fields: Object.keys(updateData),
          isFromMock: !updatedUser
        });
        
        return res.status(200).json({
          user: updatedUser || {
            ...req.body,
            id: userId,
            tenantId,
            updatedAt: new Date().toISOString()
          },
          meta: {
            isFromMock: !updatedUser,
            fields: Object.keys(updateData)
          }
        });
      } catch (error: any) {
        apiLogger.error('Error updating user profile:', {
          error: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined
        });
        
        return res.status(500).json({
          error: 'Failed to update profile',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    } 
    // Handle unsupported methods
    else {
      return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error: any) {
    apiLogger.error('Unexpected error in user profile API:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
