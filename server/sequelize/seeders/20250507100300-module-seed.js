'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const now = new Date();
    await queryInterface.bulkInsert('Modules', [
      {
        id: uuidv4(),
        name: 'Manajemen Kasir',
        description: 'Modul untuk transaksi kasir dan pembayaran',
        icon: 'cash-register',
        route: '/pos/kasir',
        order: 1,
        active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        name: 'Manajemen Persediaan',
        description: 'Modul untuk mengelola stok barang apotek',
        icon: 'inventory',
        route: '/inventory',
        order: 2,
        active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        name: 'Laporan Keuangan Basic',
        description: 'Laporan keuangan dasar untuk apotek',
        icon: 'chart-bar',
        route: '/finance/dashboard',
        order: 3,
        active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        name: 'Manajemen Karyawan',
        description: 'Modul untuk mengelola karyawan dan shift',
        icon: 'users',
        route: '/schedule/employees',
        order: 4,
        active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        name: 'Modul Pembelian',
        description: 'Modul untuk manajemen order dan pembelian',
        icon: 'shopping-cart',
        route: '/purchasing/orders',
        order: 5,
        active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        name: 'Modul Resep',
        description: 'Modul untuk mengelola resep dokter',
        icon: 'prescription',
        route: '/prescription',
        order: 6,
        active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        name: 'Analisis Bisnis',
        description: 'Analisis dan dashboard bisnis advanced',
        icon: 'chart-line',
        route: '/analytics/dashboard',
        order: 7,
        active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        name: 'Integrasi e-Commerce',
        description: 'Integrasi dengan platform e-commerce',
        icon: 'shopping-bag',
        route: '/ecommerce/integration',
        order: 8,
        active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        name: 'Manajemen Loyalty Program',
        description: 'Modul untuk loyalty dan membership',
        icon: 'award',
        route: '/customers/loyalty',
        order: 9,
        active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        name: 'Sistem Pelaporan BPOM',
        description: 'Integrasi dengan sistem pelaporan BPOM',
        icon: 'clipboard-list',
        route: '/reports/bpom',
        order: 10,
        active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        name: 'Akuntansi Advanced',
        description: 'Fitur akuntansi lanjutan dan pajak',
        icon: 'calculator',
        route: '/finance/accounting',
        order: 11,
        active: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        name: 'Business Intelligence',
        description: 'Dashboard dan analitik tingkat lanjut',
        icon: 'brain',
        route: '/analytics/bi',
        order: 12,
        active: true,
        createdAt: now,
        updatedAt: now
      },
    ]);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Modules', null, {});
  }
};
