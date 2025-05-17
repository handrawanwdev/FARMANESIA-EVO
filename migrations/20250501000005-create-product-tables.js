'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. Create Products table
    await queryInterface.createTable('products', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      sku: {
        type: Sequelize.STRING,
        unique: true
      },
      description: {
        type: Sequelize.TEXT
      },
      category: {
        type: Sequelize.STRING,
        allowNull: false
      },
      price: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false
      },
      stock: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      unit: {
        type: Sequelize.STRING
      },
      image: {
        type: Sequelize.STRING
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      categoryColor: {
        type: Sequelize.STRING,
        allowNull: true
      },
      location: {
        type: Sequelize.STRING,
        allowNull: true
      },
      expiry: {
        type: Sequelize.DATE,
        allowNull: true
      },
      supplier: {
        type: Sequelize.STRING,
        allowNull: true
      },
      supplierId: {
        type: Sequelize.UUID,
        allowNull: true
      },
      reorderPoint: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: 0
      },
      isToling: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      composition: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      tenantId: {
        type: Sequelize.UUID,
        allowNull: true
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Indeks untuk produk
    await queryInterface.addIndex('products', ['category']);
    await queryInterface.addIndex('products', ['name']);
    await queryInterface.addIndex('products', ['sku'], {
      unique: true,
      where: {
        sku: { [Sequelize.Op.ne]: null }
      }
    });
    await queryInterface.addIndex('products', ['supplierId']);
    await queryInterface.addIndex('products', ['tenantId']);
    await queryInterface.addIndex('products', ['isToling']);

    // 2. Create Transactions table
    await queryInterface.createTable('transactions', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      partnerId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'partners',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      customerId: {
        type: Sequelize.UUID,
        references: {
          model: 'customers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      employeeId: {
        type: Sequelize.UUID,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      total: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false
      },
      subtotal: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false
      },
      tax: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0
      },
      discount: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0
      },
      paymentMethod: {
        type: Sequelize.STRING,
        defaultValue: 'cash'
      },
      paymentStatus: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'pending'
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'pending'
      },
      notes: {
        type: Sequelize.TEXT
      },
      isPaid: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      paymentDelay: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Indeks untuk transaksi
    await queryInterface.addIndex('transactions', ['partnerId']);
    await queryInterface.addIndex('transactions', ['customerId']);
    await queryInterface.addIndex('transactions', ['employeeId']);
    await queryInterface.addIndex('transactions', ['status']);
    await queryInterface.addIndex('transactions', ['paymentStatus']);
    await queryInterface.addIndex('transactions', ['createdAt']);

    // 3. Create Transaction Items table
    await queryInterface.createTable('transaction_items', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      transactionId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'transactions',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      productId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'products',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      price: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false
      },
      subtotal: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false
      },
      discount: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0
      },
      notes: {
        type: Sequelize.TEXT
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Indeks untuk item transaksi
    await queryInterface.addIndex('transaction_items', ['transactionId']);
    await queryInterface.addIndex('transaction_items', ['productId']);
    await queryInterface.addIndex('transaction_items', ['transactionId', 'productId']);
  },

  down: async (queryInterface, Sequelize) => {
    // Hapus tabel dalam urutan terbalik
    await queryInterface.dropTable('transaction_items');
    await queryInterface.dropTable('transactions');
    await queryInterface.dropTable('products');
  }
};
