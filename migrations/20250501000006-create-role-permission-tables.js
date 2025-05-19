'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. Create roles table
    await queryInterface.createTable('roles', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      system_defined: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      scope: {
        type: Sequelize.ENUM('partner_admin', 'pharmacy', 'system'),
        allowNull: false,
        defaultValue: 'pharmacy'
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // 2. Create permissions table
    await queryInterface.createTable('permissions', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      role_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'roles',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      resource: {
        type: Sequelize.STRING,
        allowNull: false
      },
      action: {
        type: Sequelize.STRING,
        allowNull: false
      },
      attributes: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      conditions: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // 3. Add role_id to users table if it exists
    try {
      const usersTable = await queryInterface.describeTable('users');
      if (!usersTable.role_id) {
        await queryInterface.addColumn('users', 'role_id', {
          type: Sequelize.UUID,
          allowNull: true,
          references: {
            model: 'roles',
            key: 'id'
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL'
        });
      }
    } catch (error) {
      console.log('Users table does not exist, skipping role_id column addition');
    }

    // 4. Create indices for better performance
    await queryInterface.addIndex('roles', ['scope']);
    await queryInterface.addIndex('permissions', ['role_id']);
    await queryInterface.addIndex('permissions', ['resource', 'action']);
    
    // 5. Seed default roles for Partner Management
    const now = new Date();
    await queryInterface.bulkInsert('roles', [
      {
        id: Sequelize.literal('uuid_generate_v4()'),
        name: 'PARTNER_SUPER_ADMIN',
        description: 'Super administrator of the partner management system with full access',
        system_defined: true,
        scope: 'partner_admin',
        created_at: now,
        updated_at: now
      },
      {
        id: Sequelize.literal('uuid_generate_v4()'),
        name: 'ADMIN_OPERASIONAL',
        description: 'Admin Operasional dengan akses ke sebagian besar fungsi pengelolaan partner',
        system_defined: true,
        scope: 'partner_admin',
        created_at: now,
        updated_at: now
      },
      {
        id: Sequelize.literal('uuid_generate_v4()'),
        name: 'PARTNER_MANAGER',
        description: 'Manager role for partner management with access to operational functions',
        system_defined: true,
        scope: 'partner_admin',
        created_at: now,
        updated_at: now
      },
      {
        id: Sequelize.literal('uuid_generate_v4()'),
        name: 'PARTNER_SUPPORT',
        description: 'Support role with read access to partner data and limited write permissions',
        system_defined: true,
        scope: 'partner_admin',
        created_at: now,
        updated_at: now
      },
      {
        id: Sequelize.literal('uuid_generate_v4()'),
        name: 'PARTNER_READ_ONLY',
        description: 'Read-only access to partner data',
        system_defined: true,
        scope: 'partner_admin',
        created_at: now,
        updated_at: now
      },
      // Pharmacy roles (default roles that can be assigned to pharmacy users)
      {
        id: Sequelize.literal('uuid_generate_v4()'),
        name: 'PHARMACY_ADMIN',
        description: 'Administrator of a pharmacy with full access to pharmacy functions',
        system_defined: true,
        scope: 'pharmacy',
        created_at: now,
        updated_at: now
      },
      {
        id: Sequelize.literal('uuid_generate_v4()'),
        name: 'PHARMACY_MANAGER',
        description: 'Manager role for pharmacy operations',
        system_defined: true,
        scope: 'pharmacy',
        created_at: now,
        updated_at: now
      },
      {
        id: Sequelize.literal('uuid_generate_v4()'),
        name: 'PHARMACY_PHARMACIST',
        description: 'Pharmacist role with access to inventory and prescription management',
        system_defined: true,
        scope: 'pharmacy',
        created_at: now,
        updated_at: now
      },
      {
        id: Sequelize.literal('uuid_generate_v4()'),
        name: 'PHARMACY_CASHIER',
        description: 'Cashier role with access to POS functions',
        system_defined: true,
        scope: 'pharmacy',
        created_at: now,
        updated_at: now
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the column first
    try {
      await queryInterface.removeColumn('users', 'role_id');
    } catch (error) {
      console.log('role_id column might not exist, continuing...');
    }
    
    // Remove indices
    await queryInterface.removeIndex('roles', ['scope']);
    await queryInterface.removeIndex('permissions', ['role_id']);
    await queryInterface.removeIndex('permissions', ['resource', 'action']);

    // Remove tables
    await queryInterface.dropTable('permissions');
    await queryInterface.dropTable('roles');

    return Promise.resolve();
  }
};
