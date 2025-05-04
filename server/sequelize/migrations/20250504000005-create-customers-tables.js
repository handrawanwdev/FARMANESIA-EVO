'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Membuat tabel customers jika belum ada
    await queryInterface.createTable('customers', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      phone: {
        type: Sequelize.STRING,
        allowNull: true
      },
      email: {
        type: Sequelize.STRING,
        allowNull: true
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      city: {
        type: Sequelize.STRING,
        allowNull: true
      },
      province: {
        type: Sequelize.STRING,
        allowNull: true
      },
      postal_code: {
        type: Sequelize.STRING,
        allowNull: true
      },
      gender: {
        type: Sequelize.STRING,
        allowNull: true
      },
      birth_date: {
        type: Sequelize.DATE,
        allowNull: true
      },
      member_number: {
        type: Sequelize.STRING,
        allowNull: true
      },
      type: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: 'regular'
      },
      registration_date: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW
      },
      points: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: 0
      },
      medical_info: {
        type: Sequelize.JSON,
        allowNull: true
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
    }, {
      // Skip creation if table already exists
      // This is useful for development and won't break existing production data
      ifNotExists: true
    });

    // Membuat tabel customer_notes jika belum ada
    await queryInterface.createTable('customer_notes', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      customer_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'customers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      note: {
        type: Sequelize.TEXT,
        allowNull: false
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
    }, {
      ifNotExists: true
    });

    // Menambahkan indeks untuk pencarian yang lebih cepat
    try {
      await queryInterface.addIndex('customers', ['name'], {
        name: 'customers_name_idx',
        ifNotExists: true
      });
    } catch (error) {
      console.log('Index customers_name_idx might already exist, skipping...');
    }

    try {
      await queryInterface.addIndex('customers', ['phone'], {
        name: 'customers_phone_idx',
        ifNotExists: true
      });
    } catch (error) {
      console.log('Index customers_phone_idx might already exist, skipping...');
    }

    try {
      await queryInterface.addIndex('customers', ['email'], {
        name: 'customers_email_idx',
        ifNotExists: true
      });
    } catch (error) {
      console.log('Index customers_email_idx might already exist, skipping...');
    }

    // Check if member_number column exists before creating index
    const hasColumn = await queryInterface.sequelize.query(
      `SELECT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'customers' AND column_name = 'member_number'
      )`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    if (hasColumn[0].exists) {
      try {
        await queryInterface.addIndex('customers', ['member_number'], {
          name: 'customers_member_number_idx',
          ifNotExists: true
        });
      } catch (error) {
        console.log('Index customers_member_number_idx might already exist, skipping...');
      }
    }
  },

  async down(queryInterface, Sequelize) {
    // Menghapus tabel dalam urutan terbalik
    await queryInterface.dropTable('customer_notes');
    await queryInterface.dropTable('customers');
  }
};
