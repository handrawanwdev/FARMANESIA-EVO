'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    const packages = await queryInterface.sequelize.query(
      'SELECT id FROM "SubscriptionPackages"',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    
    const partners = await queryInterface.sequelize.query(
      'SELECT id FROM "Partners" LIMIT 10',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    
    if (packages.length === 0 || partners.length === 0) {
      console.log('No packages or partners found. Skipping invoice seed.');
      return;
    }
    
    const packageIds = packages.map(pkg => pkg.id);
    const partnerIds = partners.map(partner => partner.id);
    
    // Helper to get random item from array
    const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];
    
    // Helper to generate random date in the past X days
    const randomPastDate = (daysAgo) => {
      const date = new Date(now);
      date.setDate(date.getDate() - Math.floor(Math.random() * daysAgo));
      return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    };
    
    // Helper to add days to a date
    const addDays = (dateStr, days) => {
      const date = new Date(dateStr);
      date.setDate(date.getDate() + days);
      return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    };
    
    // Generate invoices
    const invoices = [];
    const statuses = ['paid', 'pending', 'overdue', 'canceled'];
    const paymentMethods = ['bank_transfer', 'credit_card', 'e-wallet', null];
    const periods = ['1 Bulan', '3 Bulan', '6 Bulan', '1 Tahun'];
    
    // Generate 50 invoices
    for (let i = 0; i < 50; i++) {
      const issueDate = randomPastDate(90); // within last 90 days
      const dueDate = addDays(issueDate, 14); // due 14 days after issue
      const status = getRandomItem(statuses);
      
      // Only paid invoices have a paid date
      let paidDate = null;
      if (status === 'paid') {
        // Paid between issue date and due date
        const issueTimestamp = new Date(issueDate).getTime();
        const dueTimestamp = new Date(dueDate).getTime();
        const paidTimestamp = issueTimestamp + Math.random() * (dueTimestamp - issueTimestamp);
        paidDate = new Date(paidTimestamp).toISOString().split('T')[0];
      }
      
      // Select random period and calculate amount and period dates
      const period = getRandomItem(periods);
      let periodMonths = 1;
      if (period === '3 Bulan') periodMonths = 3;
      else if (period === '6 Bulan') periodMonths = 6;
      else if (period === '1 Tahun') periodMonths = 12;
      
      const periodStart = issueDate;
      const periodEndDate = new Date(issueDate);
      periodEndDate.setMonth(periodEndDate.getMonth() + periodMonths);
      const periodEnd = periodEndDate.toISOString().split('T')[0];
      
      // Get random package and its price
      const packageId = getRandomItem(packageIds);
      const packageData = await queryInterface.sequelize.query(
        `SELECT "monthlyPrice", "annualPrice" FROM "SubscriptionPackages" WHERE id = '${packageId}'`,
        { type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      
      let amount = 0;
      if (packageData.length > 0) {
        if (period === '1 Tahun') {
          amount = parseFloat(packageData[0].annualPrice);
        } else {
          amount = parseFloat(packageData[0].monthlyPrice) * periodMonths;
        }
      }
      
      invoices.push({
        id: uuidv4(),
        invoiceNumber: `INV-${20250400 + i}-${Math.floor(1000 + Math.random() * 9000)}`,
        partnerId: getRandomItem(partnerIds),
        subscriptionPackageId: packageId,
        amount,
        status,
        issueDate,
        dueDate,
        paidDate,
        paymentMethod: status === 'paid' ? getRandomItem(paymentMethods) : null,
        period,
        periodStart,
        periodEnd,
        notes: null,
        createdAt: now,
        updatedAt: now,
      });
    }
    
    await queryInterface.bulkInsert('Invoices', invoices);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Invoices', null, {});
  }
};
