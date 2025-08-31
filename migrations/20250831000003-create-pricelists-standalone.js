'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Create pricelists table without foreign key dependencies
    await queryInterface.createTable('pricelists', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      supplier_id: {
        type: Sequelize.UUID,
        allowNull: true, // Made nullable for standalone migration
        references: {
          model: 'suppliers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      product_id: {
        type: Sequelize.UUID,
        allowNull: true // Made nullable since products table may not exist
      },
      product_name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      product_code: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      sku: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      unit: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: 'Pcs'
      },
      price: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false
      },
      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: 'IDR'
      },
      minimum_order_quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      discount_percentage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
        defaultValue: 0
      },
      valid_from: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      valid_to: {
        type: Sequelize.DATE,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive', 'expired'),
        allowNull: false,
        defaultValue: 'active'
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Add indexes
    await queryInterface.addIndex('pricelists', ['supplier_id'], {
      name: 'pricelists_supplier_id_index'
    });
    
    await queryInterface.addIndex('pricelists', ['product_id'], {
      name: 'pricelists_product_id_index'
    });
    
    await queryInterface.addIndex('pricelists', ['product_name'], {
      name: 'pricelists_product_name_index'
    });
    
    await queryInterface.addIndex('pricelists', ['status'], {
      name: 'pricelists_status_index'
    });
    
    await queryInterface.addIndex('pricelists', ['valid_from', 'valid_to'], {
      name: 'pricelists_validity_index'
    });
    
    await queryInterface.addIndex('pricelists', ['price'], {
      name: 'pricelists_price_index'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pricelists');
  }
};
