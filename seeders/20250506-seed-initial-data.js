'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. Seed Modules
    await queryInterface.bulkInsert('modules', [
      {
        id: 'pos',
        name: 'Point of Sale',
        description: 'Modul untuk mengelola transaksi penjualan dengan UI modern yang mendukung touchscreen dan offline mode',
        icon: 'FaCashRegister',
        price: 299000,
        availableInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isStandard: true,
        version: '1.0.0',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'inventory',
        name: 'Inventory Management',
        description: 'Modul untuk mengelola stok, pembelian, dan penerimaan barang dengan fitur early warning system',
        icon: 'FaBoxes',
        price: 199000,
        availableInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isStandard: true,
        version: '1.0.0',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'finance',
        name: 'Financial Management',
        description: 'Modul untuk mengelola keuangan dengan laporan pengeluaran, pendapatan, dan analisis arus kas',
        icon: 'FaChartLine',
        price: 299000,
        availableInPlans: ['pro', 'premium', 'enterprise'],
        isStandard: true,
        version: '1.0.0',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'purchasing',
        name: 'Purchasing',
        description: 'Modul untuk mengelola pembelian dengan fitur vendor management dan request for quotation',
        icon: 'FaShoppingCart',
        price: 199000,
        availableInPlans: ['pro', 'premium', 'enterprise'],
        isStandard: true,
        version: '1.0.0',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'reporting',
        name: 'Advanced Reporting',
        description: 'Modul untuk laporan lengkap dengan visualisasi data dan dashboard yang dapat dikustomisasi',
        icon: 'FaChartBar',
        price: 399000,
        availableInPlans: ['premium', 'enterprise'],
        isStandard: true,
        version: '1.0.0',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'hrm',
        name: 'HR Management',
        description: 'Modul untuk mengelola karyawan, jadwal kerja, dan penggajian',
        icon: 'FaUsers',
        price: 399000,
        availableInPlans: ['premium', 'enterprise'],
        isStandard: true,
        version: '1.0.0',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'crm',
        name: 'Customer Relationship',
        description: 'Modul untuk mengelola hubungan dengan pelanggan, program loyalitas, dan marketing',
        icon: 'FaHeart',
        price: 499000,
        availableInPlans: ['premium', 'enterprise'],
        isStandard: true,
        version: '1.0.0',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'ecommerce',
        name: 'E-Commerce Integration',
        description: 'Modul untuk integrasi dengan platform e-commerce dan marketplace',
        icon: 'FaGlobe',
        price: 699000,
        availableInPlans: ['enterprise'],
        isStandard: true,
        version: '1.0.0',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});

    // 2. Seed Module Features
    await queryInterface.bulkInsert('module_features', [
      {
        id: uuidv4(),
        moduleId: 'pos',
        name: 'Transaksi Offline',
        description: 'Proses transaksi tetap berjalan meski tidak ada koneksi internet',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        moduleId: 'pos',
        name: 'Multiple Payment Methods',
        description: 'Mendukung berbagai metode pembayaran: tunai, kartu, e-wallet, dll',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        moduleId: 'pos',
        name: 'Receipt Printing',
        description: 'Cetak struk dengan thermal printer atau email receipt',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        moduleId: 'inventory',
        name: 'Stock Management',
        description: 'Kelola stok dengan metode FIFO, LIFO, atau average cost',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        moduleId: 'inventory',
        name: 'Expiry Date Tracking',
        description: 'Pantau tanggal kadaluarsa produk dan dapatkan notifikasi',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        moduleId: 'finance',
        name: 'Expense Management',
        description: 'Catat dan kategorikan semua pengeluaran',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        moduleId: 'finance',
        name: 'Income Tracking',
        description: 'Pantau pendapatan dari berbagai sumber',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});

    // 3. Seed Customization Options
    await queryInterface.bulkInsert('customization_options', [
      {
        id: 'theme_color',
        name: 'Tema Warna',
        description: 'Warna utama untuk tampilan aplikasi',
        moduleId: null, // Global setting
        availableInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'pos_layout',
        name: 'Layout Kasir',
        description: 'Tata letak tampilan modul kasir',
        moduleId: 'pos',
        availableInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'receipt_header',
        name: 'Header Struk',
        description: 'Kustomisasi header struk pembayaran',
        moduleId: 'pos',
        availableInPlans: ['pro', 'premium', 'enterprise'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'receipt_footer',
        name: 'Footer Struk',
        description: 'Kustomisasi footer struk pembayaran',
        moduleId: 'pos',
        availableInPlans: ['pro', 'premium', 'enterprise'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'inventory_view',
        name: 'Tampilan Inventory',
        description: 'Tata letak tampilan modul inventory',
        moduleId: 'inventory',
        availableInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'dashboard_widgets',
        name: 'Widget Dashboard',
        description: 'Pilihan widget yang ditampilkan di dashboard',
        moduleId: null, // Global setting
        availableInPlans: ['pro', 'premium', 'enterprise'],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});

    // 4. Seed Option Values
    await queryInterface.bulkInsert('option_values', [
      // Theme Colors
      {
        id: 'theme_red_orange',
        optionId: 'theme_color',
        name: 'Merah-Oranye',
        price: 0,
        includedInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isDefault: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'theme_blue',
        optionId: 'theme_color',
        name: 'Biru',
        price: 0,
        includedInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'theme_green',
        optionId: 'theme_color',
        name: 'Hijau',
        price: 0,
        includedInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'theme_purple',
        optionId: 'theme_color',
        name: 'Ungu',
        price: 0,
        includedInPlans: ['pro', 'premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'theme_custom',
        optionId: 'theme_color',
        name: 'Kustom',
        price: 299000,
        includedInPlans: ['premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      
      // POS Layout
      {
        id: 'pos_layout_standard',
        optionId: 'pos_layout',
        name: 'Standar',
        price: 0,
        includedInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isDefault: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'pos_layout_compact',
        optionId: 'pos_layout',
        name: 'Kompak',
        price: 0,
        includedInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'pos_layout_touch',
        optionId: 'pos_layout',
        name: 'Touchscreen',
        price: 99000,
        includedInPlans: ['pro', 'premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      
      // Receipt Header
      {
        id: 'receipt_header_simple',
        optionId: 'receipt_header',
        name: 'Simpel',
        price: 0,
        includedInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isDefault: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'receipt_header_logo',
        optionId: 'receipt_header',
        name: 'Dengan Logo',
        price: 0,
        includedInPlans: ['pro', 'premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'receipt_header_custom',
        optionId: 'receipt_header',
        name: 'Kustom',
        price: 99000,
        includedInPlans: ['premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      
      // Receipt Footer
      {
        id: 'receipt_footer_simple',
        optionId: 'receipt_footer',
        name: 'Simpel',
        price: 0,
        includedInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isDefault: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'receipt_footer_promo',
        optionId: 'receipt_footer',
        name: 'Dengan Promo',
        price: 0,
        includedInPlans: ['pro', 'premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'receipt_footer_custom',
        optionId: 'receipt_footer',
        name: 'Kustom',
        price: 99000,
        includedInPlans: ['premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      
      // Inventory View
      {
        id: 'inventory_view_list',
        optionId: 'inventory_view',
        name: 'Daftar',
        price: 0,
        includedInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isDefault: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'inventory_view_grid',
        optionId: 'inventory_view',
        name: 'Grid',
        price: 0,
        includedInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'inventory_view_kanban',
        optionId: 'inventory_view',
        name: 'Kanban',
        price: 199000,
        includedInPlans: ['premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      
      // Dashboard Widgets
      {
        id: 'dashboard_basic',
        optionId: 'dashboard_widgets',
        name: 'Basic',
        price: 0,
        includedInPlans: ['basic', 'pro', 'premium', 'enterprise'],
        isDefault: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'dashboard_analytics',
        optionId: 'dashboard_widgets',
        name: 'Analytics',
        price: 199000,
        includedInPlans: ['pro', 'premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'dashboard_premium',
        optionId: 'dashboard_widgets',
        name: 'Premium',
        price: 299000,
        includedInPlans: ['premium', 'enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'dashboard_custom',
        optionId: 'dashboard_widgets',
        name: 'Custom',
        price: 499000,
        includedInPlans: ['enterprise'],
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    // Delete data in reverse order
    await queryInterface.bulkDelete('option_values', null, {});
    await queryInterface.bulkDelete('customization_options', null, {});
    await queryInterface.bulkDelete('module_features', null, {});
    await queryInterface.bulkDelete('modules', null, {});
  }
};
