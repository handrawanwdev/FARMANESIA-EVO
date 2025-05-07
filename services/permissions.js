'use strict';

/**
 * Permission service for handling role-based access control
 * Provides utilities for checking permissions and managing role access
 */

// Models will be injected when the service is initialized
let Role, Permission, User;

class PermissionService {
  constructor(models) {
    Role = models.Role;
    Permission = models.Permission;
    User = models.User;
  }

  /**
   * Get all permissions for a specific role
   * @param {string} roleId - UUID of the role
   * @returns {Promise<Array>} - Array of permission objects
   */
  async getPermissionsByRoleId(roleId) {
    try {
      return await Permission.findAll({
        where: { roleId },
        raw: true
      });
    } catch (error) {
      console.error('Error fetching permissions:', error);
      return [];
    }
  }

  /**
   * Check if a user has permission to perform an action on a resource
   * @param {string} userId - UUID of the user
   * @param {string} resource - The resource being accessed
   * @param {string} action - The action being performed
   * @param {Object} context - Optional context data for conditional permissions
   * @returns {Promise<boolean>} - True if user has permission, false otherwise
   */
  async hasPermission(userId, resource, action, context = {}) {
    try {
      // Get user with role
      const user = await User.findByPk(userId, {
        include: [{
          model: Role,
          as: 'role',
          include: [{
            model: Permission,
            as: 'permissions',
            where: {
              resource,
              action
            },
            required: false
          }]
        }]
      });

      if (!user || !user.role) {
        return false;
      }

      // If no permissions found for this resource/action
      if (!user.role.permissions || user.role.permissions.length === 0) {
        return false;
      }

      // Check conditional permissions if any
      for (const permission of user.role.permissions) {
        // If permission has no conditions, it's granted
        if (!permission.conditions) {
          return true;
        }

        // Evaluate conditions against context
        if (this.evaluateConditions(permission.conditions, context)) {
          return true;
        }
      }

      return false;
    } catch (error) {
      console.error('Error checking permission:', error);
      return false;
    }
  }

  /**
   * Evaluate permission conditions against context
   * @param {Object} conditions - Conditions to evaluate
   * @param {Object} context - Context data
   * @returns {boolean} - True if conditions pass
   */
  evaluateConditions(conditions, context) {
    if (!conditions) return true;
    
    try {
      // Simple implementation - can be expanded for more complex condition evaluation
      for (const key in conditions) {
        if (Object.prototype.hasOwnProperty.call(conditions, key)) {
          const condition = conditions[key];
          const contextValue = context[key];
          
          if (!contextValue) return false;
          
          // Handle different condition types
          if (typeof condition === 'object') {
            if (condition.$eq && contextValue !== condition.$eq) return false;
            if (condition.$ne && contextValue === condition.$ne) return false;
            if (condition.$in && !condition.$in.includes(contextValue)) return false;
            if (condition.$nin && condition.$nin.includes(contextValue)) return false;
          } else if (contextValue !== condition) {
            return false;
          }
        }
      }
      
      return true;
    } catch (error) {
      console.error('Error evaluating conditions:', error);
      return false;
    }
  }

  /**
   * Get all available roles for a specific scope
   * @param {string} scope - The scope (partner_admin, pharmacy, system)
   * @returns {Promise<Array>} - Array of role objects
   */
  async getRolesByScope(scope) {
    try {
      return await Role.findAll({
        where: { scope },
        raw: true
      });
    } catch (error) {
      console.error('Error fetching roles by scope:', error);
      return [];
    }
  }

  /**
   * Helper function to create permissions for a role
   * @param {string} roleId - UUID of the role
   * @param {Array} permissions - Array of permission objects { resource, action, attributes, conditions }
   * @returns {Promise<Array>} - Created permissions
   */
  async createPermissions(roleId, permissions) {
    try {
      const permissionsWithRoleId = permissions.map(p => ({
        ...p,
        roleId,
        createdAt: new Date(),
        updatedAt: new Date()
      }));
      
      return await Permission.bulkCreate(permissionsWithRoleId);
    } catch (error) {
      console.error('Error creating permissions:', error);
      throw error;
    }
  }
}

let instance = null;

/**
 * Get singleton instance of PermissionService
 * @param {Object} models - Sequelize models
 * @returns {PermissionService} - Singleton instance
 */
module.exports = (models) => {
  if (!instance && models) {
    instance = new PermissionService(models);
  }
  return instance;
};
