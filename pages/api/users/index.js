import { withAuth, withPermission } from '../../../middleware/auth-middleware';
import models from '../../../models';
import { Logger } from '../../../server/monitoring';

const logger = new Logger('api/users');

// Mock users data for fallback
const mockUsers = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@farmanesia.com',
    roleId: null
  },
  {
    id: '2',
    name: 'Pharmacy Manager',
    email: 'manager@farmanesia.com',
    roleId: null
  },
  {
    id: '3',
    name: 'Pharmacist',
    email: 'pharmacist@farmanesia.com',
    roleId: null
  },
  {
    id: '4',
    name: 'Cashier',
    email: 'cashier@farmanesia.com',
    roleId: null
  }
];

async function getUsersFromDatabase() {
  try {
    const users = await models.User.findAll({
      include: [{
        model: models.Role,
        as: 'role'
      }],
      attributes: ['id', 'name', 'email', 'roleId']
    });
    
    return users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      roleId: user.roleId,
      role: user.role ? {
        id: user.role.id,
        name: user.role.name
      } : null
    }));
  } catch (error) {
    logger.error('Failed to fetch users from database', { error });
    throw error;
  }
}

async function handler(req, res) {
  const { method } = req;
  
  switch (method) {
    case 'GET':
      try {
        // Get users from database
        const users = await getUsersFromDatabase();
        
        return res.status(200).json({
          success: true,
          message: 'Users retrieved successfully',
          data: users
        });
      } catch (error) {
        logger.warn('Falling back to mock user data');
        
        // Fallback to mock data if database query fails
        return res.status(200).json({
          success: true,
          message: 'Users retrieved from fallback data',
          data: mockUsers
        });
      }
      
    default:
      res.setHeader('Allow', ['GET']);
      return res.status(405).json({
        success: false,
        message: `Method ${method} Not Allowed`
      });
  }
}

// Wrap the handler with permission middleware to restrict access
export default withPermission('users', 'read')(handler);
