import { QueryInterface, DataTypes } from 'sequelize';

// Migration for creating the inventory tables
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    // Create product_categories table
    await queryInterface.createTable('product_categories', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      color: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: '#ef4444'
      },
      product_count: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      tenant_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'tenants',
          key: 'id'
        }
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      deleted_at: {
        type: DataTypes.DATE,
        allowNull: true
      }
    });

    // Create warehouses table
    await queryInterface.createTable('warehouses', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true
      },
      email: {
        type: DataTypes.STRING,
        allowNull: true
      },
      capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1000
      },
      product_count: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      tenant_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'tenants',
          key: 'id'
        }
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      deleted_at: {
        type: DataTypes.DATE,
        allowNull: true
      }
    });

    // Create racks table
    await queryInterface.createTable('racks', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      code: {
        type: DataTypes.STRING,
        allowNull: false
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      warehouse_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'warehouses',
          key: 'id'
        }
      },
      floor: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 100
      },
      product_count: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      tenant_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'tenants',
          key: 'id'
        }
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      deleted_at: {
        type: DataTypes.DATE,
        allowNull: true
      }
    });

    // Create unique index for racks
    await queryInterface.addIndex('racks', ['code', 'warehouse_id'], {
      unique: true,
      name: 'racks_code_warehouse_idx'
    });

    // Create shelf_positions table
    await queryInterface.createTable('shelf_positions', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      code: {
        type: DataTypes.STRING,
        allowNull: false
      },
      shelf_name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      rack_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'racks',
          key: 'id'
        }
      },
      level: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      section: {
        type: DataTypes.STRING,
        allowNull: true
      },
      capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 100
      },
      current_occupancy: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      tenant_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'tenants',
          key: 'id'
        }
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      deleted_at: {
        type: DataTypes.DATE,
        allowNull: true
      }
    });

    // Create unique index for shelf positions
    await queryInterface.addIndex('shelf_positions', ['code', 'rack_id'], {
      unique: true,
      name: 'shelf_positions_code_rack_idx'
    });

    // Add shelf_position_id field to products table if it doesn't exist
    await queryInterface.addColumn('products', 'shelf_position_id', {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'shelf_positions',
        key: 'id'
      },
      after: 'location'
    }).catch(err => {
      // Column might already exist, which is fine
      console.log('Note: shelf_position_id column might already exist', err.message);
    });

    // Create indexes for all tables
    await queryInterface.addIndex('product_categories', ['name']);
    await queryInterface.addIndex('product_categories', ['tenant_id']);
    await queryInterface.addIndex('warehouses', ['code']);
    await queryInterface.addIndex('warehouses', ['name']);
    await queryInterface.addIndex('warehouses', ['tenant_id']);
    await queryInterface.addIndex('racks', ['warehouse_id']);
    await queryInterface.addIndex('racks', ['tenant_id']);
    await queryInterface.addIndex('shelf_positions', ['rack_id']);
    await queryInterface.addIndex('shelf_positions', ['tenant_id']);
    await queryInterface.addIndex('products', ['shelf_position_id']);
  },

  down: async (queryInterface: QueryInterface) => {
    // Remove foreign key from products table
    await queryInterface.removeColumn('products', 'shelf_position_id').catch(() => {
      // Column might not exist, which is fine
    });

    // Drop tables in reverse order
    await queryInterface.dropTable('shelf_positions');
    await queryInterface.dropTable('racks');
    await queryInterface.dropTable('warehouses');
    await queryInterface.dropTable('product_categories');
  }
};
