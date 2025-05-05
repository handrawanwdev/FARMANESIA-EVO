import { Sequelize, QueryInterface, DataTypes } from 'sequelize';

/**
 * Migration untuk membuat tabel-tabel yang diperlukan untuk modul billing
 */
export async function up(queryInterface: QueryInterface, sequelize: Sequelize) {
  // 1. Buat tabel subscription_plans
  await queryInterface.createTable('subscription_plans', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    price: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    interval: {
      type: DataTypes.ENUM('month', 'year'),
      allowNull: false,
      defaultValue: 'month',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    maxUsers: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    maxStorage: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    maxBranches: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    popular: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    features: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    limitations: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    color: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'from-gray-600 to-gray-700',
    },
    colorLight: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'from-gray-100 to-gray-200',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  });

  // 2. Buat tabel subscriptions
  await queryInterface.createTable('subscriptions', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    planId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'subscription_plans',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    status: {
      type: DataTypes.ENUM('active', 'canceled', 'trialing', 'past_due', 'unpaid', 'incomplete'),
      allowNull: false,
      defaultValue: 'incomplete',
    },
    currentPeriodStart: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    currentPeriodEnd: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    cancelAtPeriodEnd: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    canceledAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  });

  // 3. Buat tabel payment_methods
  await queryInterface.createTable('payment_methods', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('card', 'bank_transfer', 'e-wallet'),
      allowNull: false,
    },
    brand: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    last4: {
      type: DataTypes.STRING(4),
      allowNull: true,
    },
    expMonth: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1,
        max: 12,
      },
    },
    expYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    bank: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    accountLast4: {
      type: DataTypes.STRING(4),
      allowNull: true,
    },
    holderName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  });

  // 4. Buat tabel invoices
  await queryInterface.createTable('invoices', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    subscriptionId: {
      type: DataTypes.STRING,
      allowNull: true,
      references: {
        model: 'subscriptions',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    invoiceNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    amount: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'IDR',
    },
    status: {
      type: DataTypes.ENUM('pending', 'paid', 'overdue', 'canceled'),
      allowNull: false,
      defaultValue: 'pending',
    },
    description: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    items: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    subtotal: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    tax: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    paymentMethodId: {
      type: DataTypes.STRING,
      allowNull: true,
      references: {
        model: 'payment_methods',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    transactionId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  });

  // 5. Isi data awal untuk subscription_plans
  const initialPlans = [
    {
      id: 'basic',
      name: 'Basic',
      price: 250000,
      interval: 'month',
      description: 'Ideal untuk apotek kecil dengan satu cabang',
      maxUsers: 5,
      maxStorage: 5,
      maxBranches: 1,
      features: JSON.stringify([
        'Manajemen Inventori',
        'Manajemen Kasir',
        'Pencetakan struk dan label obat',
        'Laporan Penjualan Harian',
      ]),
      limitations: JSON.stringify([
        'Tidak ada manajemen cabang',
        'Tidak ada integrasi e-commerce',
        'Tidak ada analisis prediktif',
        'Tidak ada API akses',
      ]),
      color: 'from-amber-500 to-amber-600',
      colorLight: 'from-amber-100 to-amber-200',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'premium',
      name: 'Premium',
      price: 499000,
      interval: 'month',
      description: 'Direkomendasikan untuk apotek dengan beberapa cabang',
      maxUsers: 20,
      maxStorage: 10,
      maxBranches: 5,
      popular: true,
      features: JSON.stringify([
        'Semua fitur Basic',
        'Manajemen Multi-cabang',
        'Analisis penjualan lengkap',
        'Manajemen supplier',
        'Integrasi e-commerce',
        'Back-up otomatis data harian',
      ]),
      color: 'from-red-600 to-orange-500',
      colorLight: 'from-red-100 to-orange-200',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 999000,
      interval: 'month',
      description: 'Solusi lengkap untuk jaringan apotek skala besar',
      maxUsers: 50,
      maxStorage: 50,
      maxBranches: null,
      features: JSON.stringify([
        'Semua fitur Premium',
        'Cabang tidak terbatas',
        'Analisis prediktif AI',
        'Integrasi dengan sistem B2B',
        'Dukungan premium 24/7',
        'Deployment on-premise',
        'API akses lengkap',
      ]),
      color: 'from-indigo-600 to-purple-500',
      colorLight: 'from-indigo-100 to-purple-200',
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  ];

  await queryInterface.bulkInsert('subscription_plans', initialPlans);

  // 6. Buat indeks untuk meningkatkan performa query
  await queryInterface.addIndex('subscriptions', ['tenantId']);
  await queryInterface.addIndex('payment_methods', ['tenantId']);
  await queryInterface.addIndex('invoices', ['tenantId']);
  await queryInterface.addIndex('invoices', ['subscriptionId']);
  await queryInterface.addIndex('invoices', ['status']);
  await queryInterface.addIndex('invoices', ['paymentMethodId']);
}

/**
 * Hapus semua tabel dalam urutan terbalik
 */
export async function down(queryInterface: QueryInterface, sequelize: Sequelize) {
  await queryInterface.dropTable('invoices');
  await queryInterface.dropTable('payment_methods');
  await queryInterface.dropTable('subscriptions');
  await queryInterface.dropTable('subscription_plans');
}
