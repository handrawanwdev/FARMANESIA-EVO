'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Buat tabel finance_settings
    await queryInterface.createTable('finance_settings', {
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
      default_currency_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'currencies',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      fiscal_year_start: {
        type: Sequelize.STRING(7), // Format: MM-DD (Bulan-Tanggal)
        allowNull: true,
        defaultValue: '01-01' // Default 1 Januari
      },
      accounting_method: {
        type: Sequelize.ENUM('CASH', 'ACCRUAL'),
        allowNull: false,
        defaultValue: 'ACCRUAL'
      },
      tax_identification_number: {
        type: Sequelize.STRING,
        allowNull: true
      },
      tax_registration_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      invoice_prefix: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: 'INV'
      },
      invoice_number_format: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '{PREFIX}-{YEAR}-{MONTH}-{NUMBER}'
      },
      invoice_start_number: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: 1
      },
      invoice_due_days: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: 30
      },
      invoice_notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      show_logo: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      show_signature: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      signature_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      signature_position: {
        type: Sequelize.STRING,
        allowNull: true
      },
      color_scheme: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {
          primary: '#ef4444',    // Merah
          secondary: '#f97316',  // Oranye
          gradient: 'from-red-600 to-orange-500',
          income: '#10b981',     // Hijau untuk income
          expense: '#ef4444'     // Merah untuk expense
        }
      },
      default_settings: {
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

    // Buat tabel currencies jika belum ada
    const currencyTableExists = await queryInterface.sequelize.query(
      "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'currencies')",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    if (!currencyTableExists[0].exists) {
      await queryInterface.createTable('currencies', {
        id: {
          type: Sequelize.UUID,
          defaultValue: Sequelize.UUIDV4,
          primaryKey: true
        },
        tenant_id: {
          type: Sequelize.UUID,
          allowNull: true,
          references: {
            model: 'tenants',
            key: 'id'
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE'
        },
        code: {
          type: Sequelize.STRING,
          allowNull: false
        },
        name: {
          type: Sequelize.STRING,
          allowNull: false
        },
        symbol: {
          type: Sequelize.STRING,
          allowNull: true
        },
        exchange_rate: {
          type: Sequelize.DECIMAL(16, 6),
          allowNull: false,
          defaultValue: 1
        },
        is_default: {
          type: Sequelize.BOOLEAN,
          defaultValue: false
        },
        is_active: {
          type: Sequelize.BOOLEAN,
          defaultValue: true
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

      // Tambahkan index untuk currency
      try {
        await queryInterface.addIndex('currencies', ['tenant_id'], {
          name: 'currencies_tenant_id_idx',
          ifNotExists: true
        });
      } catch (error) {
        console.log('Index currencies_tenant_id_idx might already exist, skipping...');
      }

      try {
        await queryInterface.addIndex('currencies', ['code'], {
          name: 'currencies_code_idx',
          ifNotExists: true
        });
      } catch (error) {
        console.log('Index currencies_code_idx might already exist, skipping...');
      }

      try {
        await queryInterface.addIndex('currencies', ['is_default'], {
          name: 'currencies_is_default_idx',
          ifNotExists: true
        });
      } catch (error) {
        console.log('Index currencies_is_default_idx might already exist, skipping...');
      }
    }

    // Tambahkan index untuk finance_settings
    try {
      await queryInterface.addIndex('finance_settings', ['tenant_id'], {
        name: 'finance_settings_tenant_id_idx',
        ifNotExists: true
      });
    } catch (error) {
      console.log('Index finance_settings_tenant_id_idx might already exist, skipping...');
    }
  },

  async down(queryInterface, Sequelize) {
    // Hapus tabel finance_settings
    await queryInterface.dropTable('finance_settings');
  }
};
