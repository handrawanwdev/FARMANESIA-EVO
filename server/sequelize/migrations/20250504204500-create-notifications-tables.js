'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Buat tabel notification_categories
    await queryInterface.createTable('notification_categories', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      icon: {
        type: Sequelize.STRING,
        allowNull: true
      },
      color: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '#ef4444'
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      priority: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      tenantId: {
        type: Sequelize.STRING,
        allowNull: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Buat tabel notifications
    await queryInterface.createTable('notifications', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      userId: {
        type: Sequelize.STRING,
        allowNull: false
      },
      title: {
        type: Sequelize.STRING,
        allowNull: false
      },
      message: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      type: {
        type: Sequelize.STRING,
        allowNull: false
      },
      isRead: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      link: {
        type: Sequelize.STRING,
        allowNull: true
      },
      sourceType: {
        type: Sequelize.STRING,
        allowNull: true
      },
      sourceId: {
        type: Sequelize.STRING,
        allowNull: true
      },
      metadata: {
        type: Sequelize.JSONB,
        defaultValue: {}
      },
      categoryId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'notification_categories',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      expiresAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      tenantId: {
        type: Sequelize.STRING,
        allowNull: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Buat tabel notification_preferences
    await queryInterface.createTable('notification_preferences', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      userId: {
        type: Sequelize.STRING,
        allowNull: false
      },
      categoryId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'notification_categories',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      email: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      push: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      inApp: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      sms: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      tenantId: {
        type: Sequelize.STRING,
        allowNull: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Buat indeks untuk tabel notifications
    await queryInterface.addIndex('notifications', ['userId']);
    await queryInterface.addIndex('notifications', ['tenantId']);
    await queryInterface.addIndex('notifications', ['isRead']);
    await queryInterface.addIndex('notifications', ['type']);
    await queryInterface.addIndex('notifications', ['createdAt']);
    await queryInterface.addIndex('notifications', ['categoryId']);

    // Buat indeks untuk tabel notification_categories
    await queryInterface.addIndex('notification_categories', ['tenantId']);
    await queryInterface.addIndex('notification_categories', ['name', 'tenantId'], {
      unique: true
    });

    // Buat indeks untuk tabel notification_preferences
    await queryInterface.addIndex('notification_preferences', ['userId', 'categoryId', 'tenantId'], {
      unique: true
    });
    await queryInterface.addIndex('notification_preferences', ['tenantId']);
  },

  async down(queryInterface, Sequelize) {
    // Hapus tabel dalam urutan terbalik untuk menghindari masalah constraint
    await queryInterface.dropTable('notification_preferences');
    await queryInterface.dropTable('notifications');
    await queryInterface.dropTable('notification_categories');
  }
};
