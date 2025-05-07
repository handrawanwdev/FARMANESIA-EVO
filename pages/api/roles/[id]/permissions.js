import { withAuth, withPermission } from '../../../../middleware/auth-middleware';
import models from '../../../../models';
import { Logger } from '../../../../server/monitoring';

const logger = new Logger('api/roles/permissions');

async function handler(req, res) {
  const { method, query } = req;
  const { id } = query;
  
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'Role ID is required'
    });
  }
  
  switch (method) {
    case 'GET':
      try {
        // Verify that the role exists
        const role = await models.Role.findByPk(id);
        
        if (!role) {
          return res.status(404).json({
            success: false,
            message: 'Role not found'
          });
        }
        
        // Get permissions for this role
        const permissions = await models.Permission.findAll({
          where: { roleId: id },
          raw: true
        });
        
        return res.status(200).json({
          success: true,
          message: 'Permissions retrieved successfully',
          data: permissions
        });
      } catch (error) {
        logger.error('Failed to fetch role permissions', { error, roleId: id });
        
        return res.status(500).json({
          success: false,
          message: 'Error fetching permissions',
          error: error.message
        });
      }
      
    case 'PUT':
      try {
        const { permissions } = req.body;
        
        if (!Array.isArray(permissions)) {
          return res.status(400).json({
            success: false,
            message: 'Permissions must be an array'
          });
        }
        
        // Verify that the role exists
        const role = await models.Role.findByPk(id);
        
        if (!role) {
          return res.status(404).json({
            success: false,
            message: 'Role not found'
          });
        }
        
        // For system-defined roles, only allow adding permissions, not removing core ones
        if (role.systemDefined) {
          const existingPermissions = await models.Permission.findAll({
            where: { roleId: id },
            raw: true
          });
          
          // Determine which permissions are being removed
          const existingKeys = existingPermissions.map(p => `${p.resource}:${p.action}`);
          const newKeys = permissions.map(p => `${p.resource}:${p.action}`);
          const removedKeys = existingKeys.filter(key => !newKeys.includes(key));
          
          if (removedKeys.length > 0) {
            logger.warn('Attempt to remove core permissions from system-defined role', { 
              roleId: id, 
              removedKeys 
            });
            
            // Keep all existing permissions and add new ones
            const existingMap = {};
            existingPermissions.forEach(p => {
              existingMap[`${p.resource}:${p.action}`] = p;
            });
            
            // Add new permissions that don't exist
            permissions.forEach(p => {
              const key = `${p.resource}:${p.action}`;
              if (!existingMap[key]) {
                existingPermissions.push({
                  ...p,
                  roleId: id
                });
              }
            });
            
            // Update the permissions list
            permissions = existingPermissions;
          }
        }
        
        // Update permissions (transaction to ensure atomicity)
        await models.sequelize.transaction(async (transaction) => {
          // Delete existing permissions
          await models.Permission.destroy({
            where: { roleId: id },
            transaction
          });
          
          if (permissions.length > 0) {
            // Format permissions with required fields
            const formattedPermissions = permissions.map(perm => ({
              roleId: id,
              resource: perm.resource,
              action: perm.action,
              attributes: perm.attributes || null,
              conditions: perm.conditions || null,
              createdAt: new Date(),
              updatedAt: new Date()
            }));
            
            // Create new permissions
            await models.Permission.bulkCreate(formattedPermissions, { transaction });
          }
        });
        
        return res.status(200).json({
          success: true,
          message: 'Permissions updated successfully'
        });
      } catch (error) {
        logger.error('Failed to update role permissions', { error, roleId: id });
        
        return res.status(500).json({
          success: false,
          message: 'Error updating permissions',
          error: error.message
        });
      }
      
    default:
      res.setHeader('Allow', ['GET', 'PUT']);
      return res.status(405).json({
        success: false,
        message: `Method ${method} Not Allowed`
      });
  }
}

// Only users with permission to manage roles can access this endpoint
export default withPermission('users', 'manage_roles')(handler);
