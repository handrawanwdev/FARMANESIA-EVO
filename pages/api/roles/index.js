import { withAuth } from '../../../middleware/auth-middleware';
import models from '../../../models';
import { Logger } from '../../../server/monitoring';

const logger = new Logger('api/roles');

// Mock data in case database fails
const mockRoles = {
  pharmacy: [
    {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'PHARMACY_ADMIN',
      description: 'Administrator of a pharmacy with full access to pharmacy functions',
      systemDefined: true,
      scope: 'pharmacy'
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      name: 'PHARMACY_MANAGER',
      description: 'Manager role for pharmacy operations',
      systemDefined: true,
      scope: 'pharmacy'
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      name: 'PHARMACY_PHARMACIST',
      description: 'Pharmacist role with access to inventory and prescription management',
      systemDefined: true,
      scope: 'pharmacy'
    },
    {
      id: '44444444-4444-4444-4444-444444444444',
      name: 'PHARMACY_CASHIER',
      description: 'Cashier role with access to POS functions',
      systemDefined: true,
      scope: 'pharmacy'
    }
  ],
  partner_admin: [
    {
      id: '55555555-5555-5555-5555-555555555555',
      name: 'PARTNER_SUPER_ADMIN',
      description: 'Super administrator of the partner management system with full access',
      systemDefined: true,
      scope: 'partner_admin'
    },
    {
      id: '66666666-6666-6666-6666-666666666666',
      name: 'ADMIN_OPERASIONAL',
      description: 'Admin Operasional dengan akses ke sebagian besar fungsi pengelolaan partner',
      systemDefined: true,
      scope: 'partner_admin'
    },
    {
      id: '77777777-7777-7777-7777-777777777777',
      name: 'PARTNER_MANAGER',
      description: 'Manager role for partner management with access to operational functions',
      systemDefined: true,
      scope: 'partner_admin'
    }
  ],
  system: [
    {
      id: '88888888-8888-8888-8888-888888888888',
      name: 'SYSTEM_ADMIN',
      description: 'System administrator with access to all functions',
      systemDefined: true,
      scope: 'system'
    }
  ]
};

async function getRolesFromDatabase(scope) {
  try {
    const roles = await models.Role.findAll({
      where: { scope },
      raw: true
    });
    
    return roles;
  } catch (error) {
    logger.error('Failed to fetch roles from database', { error, scope });
    throw error;
  }
}

async function handler(req, res) {
  const { method, query } = req;
  const scope = query.scope || 'pharmacy';
  
  switch (method) {
    case 'GET':
      try {
        // Get roles from database
        const roles = await getRolesFromDatabase(scope);
        
        return res.status(200).json({
          success: true,
          message: 'Roles retrieved successfully',
          data: roles
        });
      } catch (error) {
        logger.warn('Falling back to mock data for roles', { scope });
        
        // Fallback to mock data if database query fails
        return res.status(200).json({
          success: true,
          message: 'Roles retrieved from fallback data',
          data: mockRoles[scope] || []
        });
      }
      
    case 'POST':
      // Create a new custom role (available only for non-system-defined roles)
      try {
        const { name, description } = req.body;
        
        if (!name) {
          return res.status(400).json({
            success: false,
            message: 'Role name is required'
          });
        }
        
        const newRole = await models.Role.create({
          name,
          description,
          scope,
          systemDefined: false,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        return res.status(201).json({
          success: true,
          message: 'Role created successfully',
          data: newRole
        });
      } catch (error) {
        logger.error('Failed to create role', { error });
        
        return res.status(500).json({
          success: false,
          message: 'Error creating role',
          error: error.message
        });
      }
      
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({
        success: false,
        message: `Method ${method} Not Allowed`
      });
  }
}

export default withAuth(handler);
