import { withAuth, withPermission } from '../../../../middleware/auth-middleware';
import models from '../../../../models';
import { Logger } from '../../../../server/monitoring';

const logger = new Logger('api/users/role');

async function handler(req, res) {
  const { method, query } = req;
  const { id } = query;
  
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'User ID is required'
    });
  }
  
  switch (method) {
    case 'PUT':
      try {
        const { roleId } = req.body;
        
        // Find the user
        const user = await models.User.findByPk(id);
        
        if (!user) {
          return res.status(404).json({
            success: false,
            message: 'User not found'
          });
        }
        
        // If roleId is empty, remove role assignment
        if (!roleId) {
          await user.update({ roleId: null });
          
          return res.status(200).json({
            success: true,
            message: 'Role removed from user successfully'
          });
        }
        
        // Verify that the role exists
        const role = await models.Role.findByPk(roleId);
        
        if (!role) {
          return res.status(404).json({
            success: false,
            message: 'Role not found'
          });
        }
        
        // Update the user's role
        await user.update({ roleId });
        
        return res.status(200).json({
          success: true,
          message: 'User role updated successfully'
        });
      } catch (error) {
        logger.error('Failed to update user role', { error, userId: id });
        
        return res.status(500).json({
          success: false,
          message: 'Error updating user role',
          error: error.message
        });
      }
      
    default:
      res.setHeader('Allow', ['PUT']);
      return res.status(405).json({
        success: false,
        message: `Method ${method} Not Allowed`
      });
  }
}

// Only users with permission to manage user roles can access this endpoint
export default withPermission('users', 'manage_roles')(handler);
