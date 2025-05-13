'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    
    // Get partners
    const partners = await queryInterface.sequelize.query(
      'SELECT id FROM "Partners" LIMIT 15',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    
    if (partners.length === 0) {
      console.log('No partners found. Skipping free trial pharmacy seed.');
      return;
    }
    
    const partnerIds = partners.map(partner => partner.id);
    
    // Helper to get random item from array
    const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];
    
    // Helper functions
    const randomDate = (start, end) => {
      return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
    };
    
    const formatDate = (date) => {
      return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    };
    
    // Generate trial pharmacies
    const freeTrialPharmacies = [];
    const pharmacyNames = [
      'Apotek Sehat', 'Apotek Bahagia', 'Apotek Keluarga', 'Apotek Sentosa', 
      'Apotek Jaya Abadi', 'Apotek Sejahtera', 'Apotek Utama', 'Apotek Prima', 
      'Apotek Cemerlang', 'Apotek Sakti', 'Apotek Harmoni', 'Apotek Alami',
      'Apotek Herbal', 'Apotek Gembira', 'Apotek Barokah', 'Apotek Sukses',
      'Apotek Karya', 'Apotek Mulia', 'Apotek Sejati', 'Apotek Berkah'
    ];
    
    const locations = [
      'Jakarta Selatan', 'Jakarta Utara', 'Jakarta Timur', 'Jakarta Barat', 'Jakarta Pusat',
      'Bandung', 'Surabaya', 'Medan', 'Semarang', 'Makassar', 'Palembang', 'Yogyakarta',
      'Denpasar', 'Malang', 'Bogor', 'Depok', 'Tangerang', 'Bekasi'
    ];
    
    const contacts = [
      { name: 'Budi Santoso', phone: '08123456789' },
      { name: 'Dewi Suryani', phone: '08567890123' },
      { name: 'Ahmad Fauzi', phone: '08234567890' },
      { name: 'Siti Rahayu', phone: '08765432109' },
      { name: 'Joko Widodo', phone: '08912345678' },
      { name: 'Ratna Sari', phone: '08321098765' },
      { name: 'Hadi Susanto', phone: '08654321098' },
      { name: 'Maya Anggraini', phone: '08789012345' },
      { name: 'Dian Kusuma', phone: '08543210987' },
      { name: 'Eko Prasetyo', phone: '08890123456' }
    ];
    
    const planTypes = ['Basic', 'Pro', 'Premium'];
    const modules = ['Inventory', 'POS', 'Finance', 'Purchasing', 'HR', 'Analytics', 'Reports'];
    
    // Generate 20 free trial pharmacies with various states (ongoing, almost ended, just started)
    for (let i = 0; i < 20; i++) {
      const contact = getRandomItem(contacts);
      const planType = getRandomItem(planTypes);
      
      // Create various trial dates to represent different states
      let startDate, endDate, trialDurationDays;
      
      if (i < 7) {
        // Almost ended trials (1-7 days left)
        trialDurationDays = 30;
        endDate = new Date();
        endDate.setDate(endDate.getDate() + Math.floor(Math.random() * 7) + 1);
        startDate = new Date(endDate);
        startDate.setDate(startDate.getDate() - trialDurationDays);
      } else if (i < 14) {
        // Mid-term trials (8-14 days left)
        trialDurationDays = 30;
        endDate = new Date();
        endDate.setDate(endDate.getDate() + 8 + Math.floor(Math.random() * 7));
        startDate = new Date(endDate);
        startDate.setDate(startDate.getDate() - trialDurationDays);
      } else {
        // Just started trials (15+ days left)
        trialDurationDays = 30;
        startDate = new Date();
        startDate.setDate(startDate.getDate() - Math.floor(Math.random() * 15));
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + trialDurationDays);
      }
      
      // Generate random subset of modules (2-5 modules)
      const numModules = 2 + Math.floor(Math.random() * 4);
      const shuffledModules = [...modules].sort(() => 0.5 - Math.random());
      const selectedModules = shuffledModules.slice(0, numModules);
      
      freeTrialPharmacies.push({
        id: uuidv4(),
        partnerId: getRandomItem(partnerIds),
        pharmacyName: `${getRandomItem(pharmacyNames)} ${Math.floor(Math.random() * 10) + 1}`,
        contactPerson: contact.name,
        phoneNumber: contact.phone,
        email: `${contact.name.toLowerCase().replace(' ', '.')}@example.com`,
        location: getRandomItem(locations),
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
        trialDurationDays: trialDurationDays,
        packageType: planType,
        isActive: true,
        deactivationReason: null,
        createdAt: now,
        updatedAt: now,
      });
    }
    
    await queryInterface.bulkInsert('FreeTrialPharmacies', freeTrialPharmacies);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('FreeTrialPharmacies', null, {});
  }
};
