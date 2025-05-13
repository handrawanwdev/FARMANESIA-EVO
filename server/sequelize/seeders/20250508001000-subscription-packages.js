'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    
    // Seed subscription packages
    await queryInterface.bulkInsert('SubscriptionPackages', [
      {
        id: uuidv4(),
        name: 'Basic',
        code: 'basic',
        description: 'Paket dasar untuk apotek kecil atau baru memulai',
        monthlyPrice: 149000.00,
        annualPrice: 1490000.00,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuidv4(),
        name: 'Pro',
        code: 'pro',
        description: 'Paket menengah untuk apotek yang sedang berkembang',
        monthlyPrice: 299000.00,
        annualPrice: 2990000.00,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuidv4(),
        name: 'Premium',
        code: 'premium',
        description: 'Paket lengkap untuk apotek besar dengan fitur lanjutan',
        monthlyPrice: 499000.00,
        annualPrice: 4990000.00,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuidv4(),
        name: 'Enterprise',
        code: 'enterprise',
        description: 'Paket khusus untuk jaringan apotek dengan kemampuan kustomisasi',
        monthlyPrice: 999000.00,
        annualPrice: 9990000.00,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('SubscriptionPackages', null, {});
  }
};
