import type { NextApiRequest, NextApiResponse } from 'next';
import db from '@/models';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { logger } from '@/server/monitoring';
import { Op } from 'sequelize';

const apiLogger = logger.child({ service: 'api-roles' });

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

    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        return await getRoles(req, res);
      case 'POST':
        return await createRole(req, res);
      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    apiLogger.error({ error }, 'Error handling roles request');
    return res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get list of roles with optional filtering
 */
async function getRoles(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { 
      search, 
      scope, 
      page = '1', 
      limit = '10',
      systemDefined
    } = req.query;

    // Build filter conditions
    const where: any = {};
    
    // Search by name or description
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    // Filter by scope
    if (scope) {
      where.scope = scope;
    }
    
    // Filter by systemDefined
    if (systemDefined !== undefined) {
      where.systemDefined = systemDefined === 'true';
    }
    
    // Calculate pagination
    const pageNumber = parseInt(page as string, 10);
    const limitNumber = parseInt(limit as string, 10);
    const offset = (pageNumber - 1) * limitNumber;
    
    // Get roles with count
    const { count, rows: roles } = await db.Role.findAndCountAll({
      where,
      limit: limitNumber,
      offset,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: db.Permission,
          as: 'permissions',
          attributes: ['id', 'resource', 'action']
        },
        {
          model: db.User,
          as: 'users',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    // Calculate total pages
    const totalPages = Math.ceil(count / limitNumber);
    
    return res.status(200).json({
      roles,
      pagination: {
        total: count,
        page: pageNumber,
        limit: limitNumber,
        totalPages
      }
    });
  } catch (error) {
    apiLogger.error({ error }, 'Error getting roles');
    return res.status(500).json({ error: 'Failed to get roles' });
  }
}

/**
 * Create a new role
 */
async function createRole(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { name, description, scope = 'pharmacy', permissions = [] } = req.body;
    
    // Validate input
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    
    // Check if role with the same name already exists
    const existingRole = await db.Role.findOne({ where: { name } });
    if (existingRole) {
      return res.status(409).json({ error: 'Role with this name already exists' });
    }
    
    // Create role in transaction to ensure all operations succeed or fail together
    const result = await db.sequelize.transaction(async (transaction) => {
      // Create the role
      const role = await db.Role.create(
        {
          name,
          description,
          scope,
          systemDefined: false,
        },
        { transaction }
      );
      
      // Create permissions if provided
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
      
      return role;
    });
    
    // Get the created role with its permissions
    const createdRole = await db.Role.findByPk(result.id, {
      include: [
        {
          model: db.Permission,
          as: 'permissions',
          attributes: ['id', 'resource', 'action', 'attributes', 'conditions']
        }
      ]
    });
    
    return res.status(201).json(createdRole);
  } catch (error) {
    apiLogger.error({ error }, 'Error creating role');
    return res.status(500).json({ error: 'Failed to create role' });
  }
}
