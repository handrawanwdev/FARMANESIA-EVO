'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Buat tanggal untuk data
    const now = new Date();
    const oneMonthLater = new Date(now);
    oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
    
    // 1. Seed Partners
    const partnerId1 = uuidv4();
    const partnerId2 = uuidv4();
    const partnerId3 = uuidv4();
    
    await queryInterface.bulkInsert('partners', [
      {
        id: partnerId1,
        name: 'Apotek Sejahtera',
        type: 'pharmacy',
        status: 'active',
        location: 'Jakarta Selatan',
        address: 'Jl. Kemang Raya No. 15',
        phone: '021-7654321',
        email: 'info@apoteksejahtera.co.id',
        createdAt: now,
        updatedAt: now
      },
      {
        id: partnerId2,
        name: 'Klinik Sehat',
        type: 'clinic',
        status: 'active',
        location: 'Jakarta Pusat',
        address: 'Jl. Wahid Hasyim No. 25',
        phone: '021-5678901',
        email: 'admin@kliniksehat.com',
        createdAt: now,
        updatedAt: now
      },
      {
        id: partnerId3,
        name: 'Farmasi Baru',
        type: 'pharmacy',
        status: 'pending',
        location: 'Bandung',
        address: 'Jl. Dago No. 42',
        phone: '022-8765432',
        email: 'kontak@farmasibaru.id',
        createdAt: now,
        updatedAt: now
      }
    ], {});

    // 2. Seed Subscriptions
    await queryInterface.bulkInsert('subscriptions', [
      {
        id: uuidv4(),
        partnerId: partnerId1,
        plan: 'premium',
        status: 'active',
        startDate: now,
        endDate: oneMonthLater,
        renewalDate: oneMonthLater,
        price: 999000,
        paymentStatus: 'paid',
        lastPaymentDate: now,
        autoRenew: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        partnerId: partnerId2,
        plan: 'pro',
        status: 'active',
        startDate: now,
        endDate: oneMonthLater,
        renewalDate: oneMonthLater,
        price: 599000,
        paymentStatus: 'paid',
        lastPaymentDate: now,
        autoRenew: true,
        createdAt: now,
        updatedAt: now
      }
    ], {});

    // 3. Seed EnabledModules for partners
    await queryInterface.bulkInsert('enabled_modules', [
      // Modules for Apotek Sejahtera (Premium)
      {
        id: uuidv4(),
        partnerId: partnerId1,
        moduleId: 'pos',
        activatedAt: now,
        status: 'active',
        version: '1.0.0',
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        partnerId: partnerId1,
        moduleId: 'inventory',
        activatedAt: now,
        status: 'active',
        version: '1.0.0',
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        partnerId: partnerId1,
        moduleId: 'finance',
        activatedAt: now,
        status: 'active',
        version: '1.0.0',
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        partnerId: partnerId1,
        moduleId: 'reporting',
        activatedAt: now,
        status: 'active',
        version: '1.0.0',
        createdAt: now,
        updatedAt: now
      },
      
      // Modules for Klinik Sehat (Pro)
      {
        id: uuidv4(),
        partnerId: partnerId2,
        moduleId: 'pos',
        activatedAt: now,
        status: 'active',
        version: '1.0.0',
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        partnerId: partnerId2,
        moduleId: 'inventory',
        activatedAt: now,
        status: 'active',
        version: '1.0.0',
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        partnerId: partnerId2,
        moduleId: 'finance',
        activatedAt: now,
        status: 'active',
        version: '1.0.0',
        createdAt: now,
        updatedAt: now
      }
    ], {});

    // 4. Seed Cluster for active partners
    const clusterId1 = `cluster-${uuidv4().slice(0, 8)}`;
    const clusterId2 = `cluster-${uuidv4().slice(0, 8)}`;
    
    await queryInterface.bulkInsert('clusters', [
      {
        id: clusterId1,
        partnerId: partnerId1,
        name: 'Apotek Sejahtera Cluster',
        status: 'active',
        region: 'asia-southeast1',
        dashboardUrl: `https://dashboard-${clusterId1}.farmanesia.id`,
        apiEndpoint: `https://api-${clusterId1}.farmanesia.id`,
        createdAt: now,
        updatedAt: now
      },
      {
        id: clusterId2,
        partnerId: partnerId2,
        name: 'Klinik Sehat Cluster',
        status: 'active',
        region: 'asia-southeast1',
        dashboardUrl: `https://dashboard-${clusterId2}.farmanesia.id`,
        apiEndpoint: `https://api-${clusterId2}.farmanesia.id`,
        createdAt: now,
        updatedAt: now
      }
    ], {});

    // 5. Seed DeployedServices for both partners
    await queryInterface.bulkInsert('deployed_services', [
      // Services for Apotek Sejahtera
      {
        id: uuidv4(),
        clusterId: clusterId1,
        moduleId: 'pos',
        name: 'Point of Sale',
        status: 'running',
        endpoint: `https://pos-${clusterId1}.farmanesia.id`,
        version: '1.0.0',
        deployedAt: now,
        config: JSON.stringify({
          theme: {
            colors: {
              primary: {
                gradient: 'from-red-600 to-orange-500',
                text: 'text-red-600',
                border: 'border-red-100'
              }
            }
          }
        }),
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        clusterId: clusterId1,
        moduleId: 'inventory',
        name: 'Inventory Management',
        status: 'running',
        endpoint: `https://inventory-${clusterId1}.farmanesia.id`,
        version: '1.0.0',
        deployedAt: now,
        config: JSON.stringify({
          theme: {
            colors: {
              primary: {
                gradient: 'from-red-600 to-orange-500',
                text: 'text-red-600',
                border: 'border-red-100'
              }
            }
          }
        }),
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        clusterId: clusterId1,
        moduleId: 'finance',
        name: 'Financial Management',
        status: 'running',
        endpoint: `https://finance-${clusterId1}.farmanesia.id`,
        version: '1.0.0',
        deployedAt: now,
        config: JSON.stringify({
          theme: {
            colors: {
              primary: {
                gradient: 'from-red-600 to-orange-500',
                text: 'text-red-600',
                border: 'border-red-100'
              }
            }
          }
        }),
        createdAt: now,
        updatedAt: now
      },
      
      // Services for Klinik Sehat
      {
        id: uuidv4(),
        clusterId: clusterId2,
        moduleId: 'pos',
        name: 'Point of Sale',
        status: 'running',
        endpoint: `https://pos-${clusterId2}.farmanesia.id`,
        version: '1.0.0',
        deployedAt: now,
        config: JSON.stringify({
          theme: {
            colors: {
              primary: {
                gradient: 'from-red-600 to-orange-500',
                text: 'text-red-600',
                border: 'border-red-100'
              }
            }
          }
        }),
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        clusterId: clusterId2,
        moduleId: 'inventory',
        name: 'Inventory Management',
        status: 'running',
        endpoint: `https://inventory-${clusterId2}.farmanesia.id`,
        version: '1.0.0',
        deployedAt: now,
        config: JSON.stringify({
          theme: {
            colors: {
              primary: {
                gradient: 'from-red-600 to-orange-500',
                text: 'text-red-600',
                border: 'border-red-100'
              }
            }
          }
        }),
        createdAt: now,
        updatedAt: now
      }
    ], {});

    // 6. Seed PartnerCustomizations for the first partner
    await queryInterface.bulkInsert('partner_customizations', [
      {
        id: uuidv4(),
        partnerId: partnerId1,
        customizationId: 'theme_color',
        selectedOptionValue: 'theme_red_orange',
        appliedAt: now,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        partnerId: partnerId1,
        customizationId: 'pos_layout',
        selectedOptionValue: 'pos_layout_touch',
        appliedAt: now,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        partnerId: partnerId1,
        customizationId: 'receipt_header',
        selectedOptionValue: 'receipt_header_logo',
        appliedAt: now,
        createdAt: now,
        updatedAt: now
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    // Hapus data dalam urutan terbalik
    await queryInterface.bulkDelete('partner_customizations', null, {});
    await queryInterface.bulkDelete('deployed_services', null, {});
    await queryInterface.bulkDelete('clusters', null, {});
    await queryInterface.bulkDelete('enabled_modules', null, {});
    await queryInterface.bulkDelete('subscriptions', null, {});
    await queryInterface.bulkDelete('partners', null, {});
  }
};
