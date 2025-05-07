'use strict';

const models = require('../models');
const { v4: uuidv4 } = require('uuid');
const { Logger } = require('../server/monitoring');

const logger = new Logger('seed-permissions');

// Default permissions by role name
const defaultPermissions = {
  'PHARMACY_ADMIN': [
    { resource: 'products', action: 'create' },
    { resource: 'products', action: 'read' },
    { resource: 'products', action: 'update' },
    { resource: 'products', action: 'delete' },
    { resource: 'inventory', action: 'manage' },
    { resource: 'stockopname', action: 'manage' },
    { resource: 'reports', action: 'view' },
    { resource: 'users', action: 'manage_roles' },
    { resource: 'pos', action: 'manage' },
    { resource: 'finance', action: 'view' },
    { resource: 'finance', action: 'manage' }
  ],
  'PHARMACY_MANAGER': [
    { resource: 'products', action: 'read' },
    { resource: 'products', action: 'update' },
    { resource: 'inventory', action: 'manage' },
    { resource: 'stockopname', action: 'manage' },
    { resource: 'reports', action: 'view' },
    { resource: 'pos', action: 'view' },
    { resource: 'finance', action: 'view' }
  ],
  'PHARMACY_PHARMACIST': [
    { resource: 'products', action: 'read' },
    { resource: 'inventory', action: 'manage' },
    { resource: 'stockopname', action: 'manage' },
    { resource: 'reports', action: 'view_limited', conditions: { reportType: 'inventory' } }
  ],
  'PHARMACY_CASHIER': [
    { resource: 'products', action: 'read' },
    { resource: 'pos', action: 'manage' }
  ],
  'PARTNER_SUPER_ADMIN': [
    { resource: 'partners', action: 'manage' },
    { resource: 'reports', action: 'view' },
    { resource: 'users', action: 'manage_roles' },
    { resource: 'finance', action: 'manage' },
    { resource: 'subscription', action: 'manage' }
  ],
  'ADMIN_OPERASIONAL': [
    { resource: 'partners', action: 'manage' },
    { resource: 'reports', action: 'view' },
    { resource: 'subscription', action: 'view' }
  ],
  'PARTNER_MANAGER': [
    { resource: 'partners', action: 'view' },
    { resource: 'reports', action: 'view' },
    { resource: 'users', action: 'manage', conditions: { scope: 'partner' } }
  ],
  'PARTNER_SUPPORT': [
    { resource: 'partners', action: 'view' },
    { resource: 'reports', action: 'view_limited' },
    { resource: 'support', action: 'manage' }
  ],
  'PARTNER_READ_ONLY': [
    { resource: 'partners', action: 'view' },
    { resource: 'reports', action: 'view_limited' }
  ]
};

// Main seeding function
async function seedPermissions() {
  try {
    logger.info('Starting permission seeding');
    
    // Get all roles
    const roles = await models.Role.findAll();
    
    if (!roles || roles.length === 0) {
      logger.error('No roles found in database');
      return;
    }
    
    logger.info(`Found ${roles.length} roles`);
    
    // Process each role
    for (const role of roles) {
      const rolePermissions = defaultPermissions[role.name];
      
      if (!rolePermissions) {
        logger.warn(`No default permissions defined for role: ${role.name}`);
        continue;
      }
      
      logger.info(`Seeding ${rolePermissions.length} permissions for role: ${role.name}`);
      
      // Delete existing permissions for this role
      await models.Permission.destroy({ where: { roleId: role.id } });
      
      // Create new permissions
      const permissionsToCreate = rolePermissions.map(p => ({
        id: uuidv4(),
        roleId: role.id,
        resource: p.resource,
        action: p.action,
        attributes: p.attributes || null,
        conditions: p.conditions || null,
        createdAt: new Date(),
        updatedAt: new Date()
      }));
      
      await models.Permission.bulkCreate(permissionsToCreate);
      
      logger.info(`Successfully seeded permissions for role: ${role.name}`);
    }
    
    logger.info('Permission seeding completed successfully');
  } catch (error) {
    logger.error('Error seeding permissions', { error });
    throw error;
  }
}

// Run immediately if called directly
if (require.main === module) {
  seedPermissions()
    .then(() => {
      console.log('Permission seeding completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error('Error seeding permissions:', error);
      process.exit(1);
    });
}

module.exports = seedPermissions;
