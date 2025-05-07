import type { NextApiRequest, NextApiResponse } from 'next';
import db from '@/models';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'api-role-detail' });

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
    const { id } = req.query;
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Role ID is required' });
    }

    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        return await getRole(req, res, id);
      case 'PUT':
        return await updateRole(req, res, id);
      case 'DELETE':
        return await deleteRole(req, res, id);
      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    apiLogger.error({ error }, 'Error handling role request');
    return res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get a specific role by ID with its permissions and users
 */
async function getRole(req: NextApiRequest, res: NextApiResponse, id: string) {
  try {
    const role = await db.Role.findByPk(id, {
      include: [
        {
          model: db.Permission,
          as: 'permissions',
          attributes: ['id', 'resource', 'action', 'attributes', 'conditions']
        },
        {
          model: db.User,
          as: 'users',
          attributes: ['id', 'name', 'email', 'image']
        }
      ]
    });

    if (!role) {
      return res.status(404).json({ error: 'Role not found' });
    }

    return res.status(200).json(role);
  } catch (error) {
    apiLogger.error({ error }, 'Error getting role');
    return res.status(500).json({ error: 'Failed to get role' });
  }
}

/**
 * Update a role and its permissions
 */
async function updateRole(req: NextApiRequest, res: NextApiResponse, id: string) {
  try {
    // Find the role to update
    const role = await db.Role.findByPk(id);
    if (!role) {
      return res.status(404).json({ error: 'Role not found' });
    }

    // Don't allow modification of system-defined roles
    if (role.systemDefined) {
      return res.status(403).json({ error: 'System-defined roles cannot be modified' });
    }

    const { name, description, permissions = [] } = req.body;

    // Check if another role with the new name exists (excluding current role)
    if (name !== role.name) {
      const existingRole = await db.Role.findOne({ where: { name } });
      if (existingRole) {
        return res.status(409).json({ error: 'Role with this name already exists' });
      }
    }

    // Update in transaction
    await db.sequelize.transaction(async (transaction) => {
      // Update role attributes
      await role.update(
        { name, description },
        { transaction }
      );

      // Update permissions: delete existing and create new ones
      await db.Permission.destroy({
        where: { roleId: id },
        transaction
      });

      if (permissions.length > 0) {
        const permissionRecords = permissions.map((perm) => ({
          roleId: role.id,
          resource: perm.resource,
          action: perm.action,
          attributes: perm.attributes || null,
          conditions: perm.conditions || null,
        }));

        await db.Permission.bulkCreate(permissionRecords, { transaction });
      }
    });

    // Get the updated role with its permissions
    const updatedRole = await db.Role.findByPk(id, {
      include: [
        {
          model: db.Permission,
          as: 'permissions',
          attributes: ['id', 'resource', 'action', 'attributes', 'conditions']
        }
      ]
    });

    return res.status(200).json(updatedRole);
  } catch (error) {
    apiLogger.error({ error }, 'Error updating role');
    return res.status(500).json({ error: 'Failed to update role' });
  }
}

/**
 * Delete a role if it's not system-defined
 */
async function deleteRole(req: NextApiRequest, res: NextApiResponse, id: string) {
  try {
    // Find the role to delete
    const role = await db.Role.findByPk(id);
    if (!role) {
      return res.status(404).json({ error: 'Role not found' });
    }

    // Don't allow deletion of system-defined roles
    if (role.systemDefined) {
      return res.status(403).json({ error: 'System-defined roles cannot be deleted' });
    }

    // Check if role has associated users
    const userCount = await db.User.count({ where: { roleId: id } });
    if (userCount > 0) {
      return res.status(409).json({ 
        error: 'This role has associated users. Please reassign users to other roles before deleting.'
      });
    }

    // Delete in transaction
    await db.sequelize.transaction(async (transaction) => {
      // Delete all permissions first
      await db.Permission.destroy({
        where: { roleId: id },
        transaction
      });

      // Delete the role
      await role.destroy({ transaction });
    });

    return res.status(200).json({ success: true, message: 'Role deleted successfully' });
  } catch (error) {
    apiLogger.error({ error }, 'Error deleting role');
    return res.status(500).json({ error: 'Failed to delete role' });
  }
}
