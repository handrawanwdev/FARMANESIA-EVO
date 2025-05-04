'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Buat tabel taxes
    await queryInterface.createTable('taxes', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      tenant_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'tenants',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      code: {
        type: Sequelize.STRING,
        allowNull: true
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      },
      type: {
        type: Sequelize.ENUM('INCOME', 'SALES', 'PAYROLL', 'PROPERTY', 'OTHER'),
        allowNull: false,
        defaultValue: 'SALES'
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      is_default: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_included_in_price: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      calculation_method: {
        type: Sequelize.ENUM('PERCENTAGE', 'FIXED'),
        allowNull: false,
        defaultValue: 'PERCENTAGE'
      },
      applies_to: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: []
      },
      exemptions: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: []
      },
      metadata: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {}
      },
      created_by: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      updated_by: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    }, {
      // Skip creation if table already exists
      ifNotExists: true
    });

    // Buat tabel tax_transactions
    await queryInterface.createTable('tax_transactions', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      tenant_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'tenants',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      tax_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'taxes',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      reference_id: {
        type: Sequelize.UUID,
        allowNull: true
      },
      reference_type: {
        type: Sequelize.STRING,
        allowNull: true
      },
      reference_number: {
        type: Sequelize.STRING,
        allowNull: true
      },
      date: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      due_date: {
        type: Sequelize.DATE,
        allowNull: true
      },
      amount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },
      taxable_amount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },
      tax_rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('PENDING', 'PAID', 'PARTIALLY_PAID', 'CANCELLED'),
        allowNull: false,
        defaultValue: 'PENDING'
      },
      paid_amount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },
      paid_date: {
        type: Sequelize.DATE,
        allowNull: true
      },
      payment_method: {
        type: Sequelize.STRING,
        allowNull: true
      },
      payment_reference: {
        type: Sequelize.STRING,
        allowNull: true
      },
      category: {
        type: Sequelize.STRING,
        allowNull: true
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      documents: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: []
      },
      metadata: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {}
      },
      created_by: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      updated_by: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    }, {
      // Skip creation if table already exists
      ifNotExists: true
    });

    // Buat tabel tax_settings
    await queryInterface.createTable('tax_settings', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      tenant_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'tenants',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      tax_identification_number: {
        type: Sequelize.STRING,
        allowNull: true
      },
      tax_authority_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      tax_period: {
        type: Sequelize.ENUM('MONTHLY', 'QUARTERLY', 'YEARLY'),
        allowNull: false,
        defaultValue: 'MONTHLY'
      },
      enable_tax_calculation: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      default_tax_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'taxes',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      config: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {}
      },
      created_by: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      updated_by: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });

    // Tambahkan index untuk taxes
    try {
      await queryInterface.addIndex('taxes', ['tenant_id'], {
        name: 'taxes_tenant_id_idx',
        ifNotExists: true
      });
    } catch (error) {
      console.log('Index taxes_tenant_id_idx might already exist, skipping...');
    }

    try {
      await queryInterface.addIndex('taxes', ['code'], {
        name: 'taxes_code_idx',
        ifNotExists: true
      });
    } catch (error) {
      console.log('Index taxes_code_idx might already exist, skipping...');
    }

    try {
      await queryInterface.addIndex('taxes', ['type'], {
        name: 'taxes_type_idx',
        ifNotExists: true
      });
    } catch (error) {
      console.log('Index taxes_type_idx might already exist, skipping...');
    }

    // Tambahkan index untuk tax_transactions
    try {
      await queryInterface.addIndex('tax_transactions', ['tenant_id'], {
        name: 'tax_transactions_tenant_id_idx',
        ifNotExists: true
      });
    } catch (error) {
      console.log('Index tax_transactions_tenant_id_idx might already exist, skipping...');
    }

    try {
      await queryInterface.addIndex('tax_transactions', ['tax_id'], {
        name: 'tax_transactions_tax_id_idx',
        ifNotExists: true
      });
    } catch (error) {
      console.log('Index tax_transactions_tax_id_idx might already exist, skipping...');
    }

    try {
      await queryInterface.addIndex('tax_transactions', ['date'], {
        name: 'tax_transactions_date_idx',
        ifNotExists: true
      });
    } catch (error) {
      console.log('Index tax_transactions_date_idx might already exist, skipping...');
    }

    try {
      await queryInterface.addIndex('tax_transactions', ['status'], {
        name: 'tax_transactions_status_idx',
        ifNotExists: true
      });
    } catch (error) {
      console.log('Index tax_transactions_status_idx might already exist, skipping...');
    }
  },

  async down(queryInterface, Sequelize) {
    // Hapus tabel dalam urutan terbalik untuk menghindari error constraint
    await queryInterface.dropTable('tax_settings');
    await queryInterface.dropTable('tax_transactions');
    await queryInterface.dropTable('taxes');
  }
};
