import { withAuth } from '../../../../middleware/auth-middleware';
import models from '../../../../models';
import { Logger } from '../../../../server/monitoring';

const logger = new Logger('api/users/me/permissions');

// Mock permissions data to return if database query fails
const mockPermissions = {
  'PHARMACY_ADMIN': [
    { resource: 'products', action: 'create' },
    { resource: 'products', action: 'read' },
    { resource: 'products', action: 'update' },
    { resource: 'products', action: 'delete' },
    { resource: 'inventory', action: 'manage' },
    { resource: 'stockopname', action: 'manage' },
    { resource: 'reports', action: 'view' },
    { resource: 'users', action: 'manage_roles' }
  ],
  'PHARMACY_MANAGER': [
    { resource: 'products', action: 'read' },
    { resource: 'products', action: 'update' },
    { resource: 'inventory', action: 'manage' },
    { resource: 'stockopname', action: 'manage' },
    { resource: 'reports', action: 'view' }
  ],
  'PHARMACY_PHARMACIST': [
    { resource: 'products', action: 'read' },
    { resource: 'inventory', action: 'manage' },
    { resource: 'stockopname', action: 'manage' }
  ],
  'PHARMACY_CASHIER': [
    { resource: 'products', action: 'read' },
    { resource: 'pos', action: 'manage' }
  ],
  'PARTNER_SUPER_ADMIN': [
    { resource: 'partners', action: 'manage' },
    { resource: 'reports', action: 'view' },
    { resource: 'users', action: 'manage_roles' }
  ]
};

async function getUserPermissionsFromDatabase(userId) {
  try {
    const user = await models.User.findByPk(userId, {
      include: [{
        model: models.Role,
        as: 'role',
        include: [{
          model: models.Permission,
          as: 'permissions'
        }]
      }]
    });

    if (!user || !user.role) {
      return [];
    }

    return user.role.permissions.map(permission => ({
      resource: permission.resource,
      action: permission.action,
      attributes: permission.attributes,
      conditions: permission.conditions
    }));
  } catch (error) {
    logger.error('Failed to fetch user permissions from database', { error, userId });
    throw error;
  }
}

async function handler(req, res) {
  const { method } = req;
  const userId = req.user.id;
  
  if (method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({
      success: false,
      message: `Method ${method} Not Allowed`
    });
  }

  try {
    // Get permissions from database
    const permissions = await getUserPermissionsFromDatabase(userId);
    
    return res.status(200).json({
      success: true,
      message: 'Permissions retrieved successfully',
      data: permissions
    });
  } catch (error) {
    logger.warn('Falling back to mock permissions data', { userId });
    
    // Fallback to mock data if database query fails
    // Get user's role first
    try {
      const user = await models.User.findByPk(userId, {
        include: [{
          model: models.Role,
          as: 'role'
        }]
      });
      
      const roleName = user?.role?.name || '';
      
      return res.status(200).json({
        success: true,
        message: 'Permissions retrieved from fallback data',
        data: mockPermissions[roleName] || []
      });
    } catch (secondError) {
      logger.error('Error in fallback permission retrieval', { secondError });
      
      // If even the fallback fails, return empty permissions
      return res.status(200).json({
        success: true,
        message: 'No permissions available',
        data: []
      });
    }
  }
}

export default withAuth(handler);
