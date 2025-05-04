'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Buat tabel integrations
    await queryInterface.createTable('integrations', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      type: {
        type: Sequelize.STRING,
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      apiEndpoint: {
        type: Sequelize.STRING,
        allowNull: true
      },
      apiKey: {
        type: Sequelize.STRING,
        allowNull: true
      },
      webhookUrl: {
        type: Sequelize.STRING,
        allowNull: true
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      config: {
        type: Sequelize.JSONB,
        defaultValue: {}
      },
      lastSyncStatus: {
        type: Sequelize.STRING,
        allowNull: true
      },
      lastSyncTime: {
        type: Sequelize.DATE,
        allowNull: true
      },
      tenantId: {
        type: Sequelize.STRING,
        allowNull: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // Buat tabel sync_logs
    await queryInterface.createTable('sync_logs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      integrationId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'integrations',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false
      },
      details: {
        type: Sequelize.JSONB,
        defaultValue: {}
      },
      syncTime: {
        type: Sequelize.DATE,
        allowNull: false
      },
      tenantId: {
        type: Sequelize.STRING,
        allowNull: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // Buat tabel settings
    await queryInterface.createTable('settings', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      key: {
        type: Sequelize.STRING,
        allowNull: false
      },
      category: {
        type: Sequelize.STRING,
        allowNull: false
      },
      value: {
        type: Sequelize.JSONB,
        defaultValue: {}
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      tenantId: {
        type: Sequelize.STRING,
        allowNull: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // Buat indeks untuk tabel integrations
    await queryInterface.addIndex('integrations', ['tenantId']);
    await queryInterface.addIndex('integrations', ['type']);
    await queryInterface.addIndex('integrations', ['isActive']);

    // Buat indeks untuk tabel sync_logs
    await queryInterface.addIndex('sync_logs', ['integrationId']);
    await queryInterface.addIndex('sync_logs', ['syncTime']);
    await queryInterface.addIndex('sync_logs', ['tenantId']);

    // Buat indeks untuk tabel settings
    await queryInterface.addIndex('settings', ['tenantId']);
    await queryInterface.addIndex('settings', ['category']);
    await queryInterface.addIndex('settings', ['key', 'category', 'tenantId'], {
      unique: true
    });
  },

  async down(queryInterface, Sequelize) {
    // Hapus tabel dalam urutan terbalik untuk menghindari masalah referensial
    await queryInterface.dropTable('sync_logs');
    await queryInterface.dropTable('settings');
    await queryInterface.dropTable('integrations');
  }
};
