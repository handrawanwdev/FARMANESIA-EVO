'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Cek apakah tabel branches sudah ada, jika belum kita buat agar tidak error
    const tablesExist = await queryInterface.sequelize.query(
      `SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'branches'
      ) as branch_exists;`
    );
    
    const branchExists = tablesExist[0][0].branch_exists;
    
    // Buat tabel branches jika belum ada
    if (!branchExists) {
      await queryInterface.createTable('branches', {
        id: {
          type: Sequelize.UUID,
          defaultValue: Sequelize.UUIDV4,
          primaryKey: true
        },
        name: {
          type: Sequelize.STRING,
          allowNull: false
        },
        location: {
          type: Sequelize.STRING,
          allowNull: false
        },
        status: {
          type: Sequelize.STRING,
          allowNull: false,
          defaultValue: 'active'
        },
        createdAt: {
          type: Sequelize.DATE,
          allowNull: false,
          field: 'createdAt'
        },
        updatedAt: {
          type: Sequelize.DATE,
          allowNull: false,
          field: 'updatedAt'
        }
      });
    }
    
    // Buat tabel bank_accounts
    await queryInterface.createTable('bank_accounts', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      partner_id: {
        type: Sequelize.UUID,
        allowNull: true, // Set to true untuk memastikan migrasi berjalan
        references: {
          model: 'partners',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      branch_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'branches',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      tenant_id: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'default-tenant'
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      account_number: {
        type: Sequelize.STRING,
        allowNull: true
      },
      bank_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      type: {
        type: Sequelize.ENUM('cash', 'bank'),
        allowNull: false,
        defaultValue: 'cash'
      },
      balance: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        field: 'createdAt'
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        field: 'updatedAt'
      },
      currency: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'IDR'
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      }
    });

    // Tambahkan indeks untuk mempercepat pencarian
    await queryInterface.addIndex('bank_accounts', ['partner_id']);
    await queryInterface.addIndex('bank_accounts', ['branch_id']);
    await queryInterface.addIndex('bank_accounts', ['tenant_id']);
    await queryInterface.addIndex('bank_accounts', ['type']);
    
    // Add sample data for cash and bank accounts
    const now = new Date();
    await queryInterface.bulkInsert('bank_accounts', [
      {
        id: require('crypto').randomUUID(),
        tenant_id: 'default-tenant',
        name: 'Kas Umum',
        type: 'cash',
        balance: 150000000,
        currency: 'IDR',
        is_active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: require('crypto').randomUUID(),
        tenant_id: 'default-tenant',
        name: 'Bank BCA',
        account_number: '1234567890',
        bank_name: 'BCA',
        type: 'bank',
        balance: 350000000,
        currency: 'IDR',
        is_active: true,
        createdAt: now,
        updatedAt: now
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('bank_accounts');
  }
};
