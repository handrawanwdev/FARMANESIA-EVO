'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Create suppliers table without foreign key dependencies
    await queryInterface.createTable('suppliers', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      supplier_code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      company_name: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      contact_person: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: true,
        validate: {
          isEmail: true
        }
      },
      phone: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      mobile: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      fax: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      website: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      city: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      state: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      postal_code: {
        type: Sequelize.STRING(20),
        allowNull: true
      },
      country: {
        type: Sequelize.STRING(100),
        allowNull: false,
        defaultValue: 'Indonesia'
      },
      tax_id: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      bank_name: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      bank_account_number: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      bank_account_name: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      payment_terms: {
        type: Sequelize.STRING(100),
        allowNull: true,
        defaultValue: 'Net 30'
      },
      credit_limit: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: true,
        defaultValue: 0
      },
      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: 'IDR'
      },
      lead_time_days: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 7
      },
      minimum_order_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0
      },
      discount_percentage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive', 'suspended', 'blacklisted'),
        allowNull: false,
        defaultValue: 'active'
      },
      rating: {
        type: Sequelize.DECIMAL(3, 2),
        allowNull: true
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      last_order_date: {
        type: Sequelize.DATE,
        allowNull: true
      },
      total_orders: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      total_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0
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
    await queryInterface.addIndex('suppliers', ['supplier_code'], {
      unique: true,
      name: 'suppliers_supplier_code_unique'
    });
    
    await queryInterface.addIndex('suppliers', ['name'], {
      name: 'suppliers_name_index'
    });
    
    await queryInterface.addIndex('suppliers', ['status'], {
      name: 'suppliers_status_index'
    });
    
    await queryInterface.addIndex('suppliers', ['city'], {
      name: 'suppliers_city_index'
    });
    
    await queryInterface.addIndex('suppliers', ['country'], {
      name: 'suppliers_country_index'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('suppliers');
  }
};
