/**
 * Seed script for finance and integration modules
 * This script adds initial data to the database for testing
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Starting finance modules seed...');
  
  // Get default tenant or create one if not exists
  const tenant = await getOrCreateTenant();
  
  // Seed currencies
  await seedCurrencies(tenant.id);
  
  // Seed payment methods
  await seedPaymentMethods(tenant.id);
  
  // Seed tax transactions and employees
  await seedTaxModule(tenant.id);
  
  // Seed integrations
  await seedIntegrations(tenant.id);
  
  console.log('Finance modules seed completed successfully!');
}

async function getOrCreateTenant() {
  // Check if a tenant already exists
  let tenant = await prisma.tenant.findFirst();
  
  if (!tenant) {
    // Create a default tenant if none exists
    tenant = await prisma.tenant.create({
      data: {
        name: 'Farmanesia',
        slug: 'farmanesia',
        logo: '/logo.png',
        address: 'Jl. Pemuda No. 123, Jakarta Timur',
        phone: '+62-21-5550123',
        email: 'admin@farmanesia.com',
        active: true
      }
    });
    console.log(`Created default tenant: ${tenant.name}`);
  } else {
    console.log(`Using existing tenant: ${tenant.name}`);
  }
  
  return tenant;
}

async function seedCurrencies(tenantId) {
  console.log('Seeding currencies...');
  
  // Check if currencies already exist
  const currencyCount = await prisma.currency.count({ where: { tenantId } });
  if (currencyCount > 0) {
    console.log(`Skipping currencies seed - ${currencyCount} currencies already exist`);
    return;
  }
  
  const currencies = [
    {
      code: 'IDR',
      name: 'Indonesian Rupiah',
      symbol: 'Rp',
      exchangeRate: 1,
      isDefault: true,
    },
    {
      code: 'USD',
      name: 'US Dollar',
      symbol: '$',
      exchangeRate: 0.000064,
      isDefault: false,
    },
    {
      code: 'EUR',
      name: 'Euro',
      symbol: '€',
      exchangeRate: 0.000060,
      isDefault: false,
    },
    {
      code: 'SGD',
      name: 'Singapore Dollar',
      symbol: 'S$',
      exchangeRate: 0.000086,
      isDefault: false,
    },
    {
      code: 'MYR',
      name: 'Malaysian Ringgit',
      symbol: 'RM',
      exchangeRate: 0.00029,
      isDefault: false,
    }
  ];
  
  for (const currency of currencies) {
    await prisma.currency.create({
      data: {
        ...currency,
        tenant: { connect: { id: tenantId } }
      }
    });
  }
  
  console.log(`Created ${currencies.length} currencies`);
}

async function seedPaymentMethods(tenantId) {
  console.log('Seeding payment methods...');
  
  // Check if payment methods already exist
  const methodCount = await prisma.paymentMethod.count({ where: { tenantId } });
  if (methodCount > 0) {
    console.log(`Skipping payment methods seed - ${methodCount} payment methods already exist`);
    return;
  }
  
  // Get IDR currency for reference
  const idrCurrency = await prisma.currency.findFirst({
    where: { code: 'IDR', tenantId }
  });
  
  // Create payment methods
  const paymentMethods = [
    {
      name: 'Cash',
      type: 'Cash',
      description: 'Cash payment',
      fee: 0,
      requiresVerification: false,
      isActive: true,
      currencyId: idrCurrency?.id
    },
    {
      name: 'Bank Transfer',
      type: 'Bank Transfer',
      description: 'Transfer to company bank account',
      fee: 0,
      requiresVerification: true,
      isActive: true,
      currencyId: idrCurrency?.id
    },
    {
      name: 'Credit Card',
      type: 'Card',
      description: 'Visa, Mastercard, JCB',
      fee: 2.5,
      requiresVerification: true,
      isActive: true,
      currencyId: idrCurrency?.id
    },
    {
      name: 'QRIS',
      type: 'E-Wallet',
      description: 'QR code payment',
      fee: 0.7,
      requiresVerification: false,
      isActive: true,
      integrationKey: 'qris-api-key',
      currencyId: idrCurrency?.id
    },
    {
      name: 'GoPay',
      type: 'E-Wallet',
      description: 'GoPay e-wallet',
      fee: 1,
      requiresVerification: false,
      isActive: true,
      integrationKey: 'gopay-api-key',
      currencyId: idrCurrency?.id
    },
    {
      name: 'OVO',
      type: 'E-Wallet',
      description: 'OVO e-wallet',
      fee: 1,
      requiresVerification: false,
      isActive: true,
      integrationKey: 'ovo-api-key',
      currencyId: idrCurrency?.id
    }
  ];
  
  for (const method of paymentMethods) {
    await prisma.paymentMethod.create({
      data: {
        ...method,
        tenant: { connect: { id: tenantId } }
      }
    });
  }
  
  console.log(`Created ${paymentMethods.length} payment methods`);
}

async function seedTaxModule(tenantId) {
  console.log('Seeding tax data...');
  
  // Check if tax data already exists
  const taxTransCount = await prisma.taxTransaction.count({ where: { tenantId } });
  const taxEmployeeCount = await prisma.taxEmployee.count({ where: { tenantId } });
  
  if (taxTransCount > 0 || taxEmployeeCount > 0) {
    console.log(`Skipping tax seed - data already exists (${taxTransCount} transactions, ${taxEmployeeCount} employees)`);
    return;
  }
  
  // Get IDR currency for reference
  const idrCurrency = await prisma.currency.findFirst({
    where: { code: 'IDR', tenantId }
  });
  
  // Create tax transactions
  const transactions = [];
  const startDate = new Date('2025-01-01');
  const types = ['Sale', 'Purchase', 'Income', 'Expense'];
  const statuses = ['Pending', 'Processed', 'Reported', 'Paid'];
  
  // Generate 20 sample transactions
  for (let i = 1; i <= 20; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    const taxableAmount = Math.round(Math.random() * 10000000); // Random amount up to 10 million
    const taxRate = i % 2 === 0 ? 0.11 : 0.02; // Alternate between tax rates
    const taxAmount = Math.round(taxableAmount * taxRate);
    
    transactions.push({
      transactionId: `TX-${2025}${(i + 1000).toString().substring(1)}`,
      date,
      type: types[i % types.length],
      description: `Sample ${types[i % types.length]} transaction #${i}`,
      taxableAmount,
      taxAmount,
      taxRate,
      status: statuses[i % statuses.length],
      reportedIn: i % 3 === 0 ? `PPN-${Math.floor(i / 3)}-2025` : null,
      currencyId: idrCurrency?.id,
      tenant: { connect: { id: tenantId } }
    });
  }
  
  await prisma.taxTransaction.createMany({
    data: transactions
  });
  
  // Create tax employees
  const employees = [
    {
      employeeId: 'EMP-001',
      name: 'Budi Santoso',
      taxId: '06.878.123.1-123.456',
      position: 'Pharmacist',
      department: 'Pharmacy',
      salary: 10000000,
      allowances: 1500000,
      deductions: 500000,
      taxableIncome: 11000000,
      annualTax: 5500000,
      monthlyTax: 458333,
    },
    {
      employeeId: 'EMP-002',
      name: 'Siti Rahma',
      taxId: '06.878.124.2-123.457',
      position: 'Accountant',
      department: 'Finance',
      salary: 8500000,
      allowances: 1000000,
      deductions: 300000,
      taxableIncome: 9200000,
      annualTax: 4200000,
      monthlyTax: 350000,
    },
    {
      employeeId: 'EMP-003',
      name: 'Joko Widodo',
      taxId: '06.878.125.3-123.458',
      position: 'Store Manager',
      department: 'Management',
      salary: 12000000,
      allowances: 2000000,
      deductions: 600000,
      taxableIncome: 13400000,
      annualTax: 6700000,
      monthlyTax: 558333,
    }
  ];
  
  for (const emp of employees) {
    await prisma.taxEmployee.create({
      data: {
        ...emp,
        tenant: { connect: { id: tenantId } }
      }
    });
  }
  
  // Get one payment method for tax payments
  const paymentMethod = await prisma.paymentMethod.findFirst({
    where: {
      tenantId,
      type: 'Bank Transfer'
    }
  });
  
  // Create tax payments
  if (paymentMethod) {
    const payments = [
      {
        paymentId: 'PAY-PPN-2025-01',
        type: 'PPN',
        description: 'PPN Payment January 2025',
        amount: 2500000,
        date: new Date('2025-02-15'),
        period: 'Jan 2025',
        referenceNumber: 'REF-12345',
        status: 'Completed',
        paymentMethodId: paymentMethod.id,
        tenant: { connect: { id: tenantId } }
      },
      {
        paymentId: 'PAY-PPN-2025-02',
        type: 'PPN',
        description: 'PPN Payment February 2025',
        amount: 2750000,
        date: new Date('2025-03-15'),
        period: 'Feb 2025',
        referenceNumber: 'REF-12346',
        status: 'Completed',
        paymentMethodId: paymentMethod.id,
        tenant: { connect: { id: tenantId } }
      },
      {
        paymentId: 'PAY-PPN-2025-03',
        type: 'PPN',
        description: 'PPN Payment March 2025',
        amount: 3100000,
        date: new Date('2025-04-15'),
        period: 'Mar 2025',
        referenceNumber: 'REF-12347',
        status: 'Pending',
        paymentMethodId: paymentMethod.id,
        tenant: { connect: { id: tenantId } }
      }
    ];
    
    for (const payment of payments) {
      await prisma.taxPayment.create({
        data: payment
      });
    }
    
    // Create employee tax payments
    const taxEmployees = await prisma.taxEmployee.findMany({
      where: { tenantId }
    });
    
    for (const employee of taxEmployees) {
      await prisma.taxPayment.create({
        data: {
          paymentId: `PAY-PPh21-${employee.employeeId}`,
          type: 'PPh21',
          description: `PPh21 Payment for ${employee.name}`,
          amount: employee.monthlyTax * 3, // 3 months payment
          date: new Date('2025-04-10'),
          period: 'Q1 2025',
          referenceNumber: `REF-PPh21-${employee.employeeId}`,
          status: 'Completed',
          paymentMethodId: paymentMethod.id,
          employeeId: employee.id,
          tenant: { connect: { id: tenantId } }
        }
      });
    }
    
    console.log(`Created tax payments for PPN and employees`);
  }
  
  console.log(`Created ${transactions.length} tax transactions and ${employees.length} tax employees`);
}

async function seedIntegrations(tenantId) {
  console.log('Seeding integrations...');
  
  // Check if integrations already exist
  const integrationCount = await prisma.integration.count({ where: { tenantId } });
  if (integrationCount > 0) {
    console.log(`Skipping integrations seed - ${integrationCount} integrations already exist`);
    return;
  }
  
  // Create integrations
  const integrations = [
    {
      name: 'Midtrans Payment Gateway',
      type: 'Payment Gateway',
      description: 'Gateway for credit card and bank payments',
      apiEndpoint: 'https://api.midtrans.com/v2/',
      apiKey: 'mid-server-abcdefghijklmnopqrstuvwxyz',
      isActive: true,
      syncFrequency: 'Realtime',
      lastSync: new Date('2025-04-29T10:15:00')
    },
    {
      name: 'OnlinePajak',
      type: 'Tax Authority',
      description: 'Integration with tax authority for reporting',
      apiEndpoint: 'https://api.onlinepajak.co.id/v1/',
      apiKey: 'op-api-key-12345abcdefghijk',
      isActive: true,
      syncFrequency: 'Monthly',
      lastSync: new Date('2025-04-01T08:30:00')
    },
    {
      name: 'SiCepat',
      type: 'Shipping',
      description: 'SiCepat courier integration',
      apiEndpoint: 'https://api.sicepat.com/v1/',
      apiKey: 'sct-123456abcdefghijk',
      isActive: true,
      syncFrequency: 'Daily',
      lastSync: new Date('2025-04-30T07:15:00')
    },
    {
      name: 'JNE',
      type: 'Shipping',
      description: 'JNE courier integration',
      apiEndpoint: 'https://api.jne.co.id/v2/',
      apiKey: 'jne-apikey-123456-abcdefg',
      isActive: false,
      syncFrequency: 'Daily'
    },
    {
      name: 'eFactory ERP',
      type: 'ERP',
      description: 'Enterprise resource planning integration',
      apiEndpoint: 'https://api.efactory.co.id/v3/',
      apiKey: 'ef-secret-key-12345-abcdefghijk',
      isActive: true,
      syncFrequency: 'Hourly',
      lastSync: new Date('2025-04-30T15:00:00')
    }
  ];
  
  // Create integrations and sample sync logs
  for (const integration of integrations) {
    const createdIntegration = await prisma.integration.create({
      data: {
        ...integration,
        tenant: { connect: { id: tenantId } }
      }
    });
    
    if (integration.isActive && integration.lastSync) {
      // Create sync log
      await prisma.integrationSyncLog.create({
        data: {
          integration: { connect: { id: createdIntegration.id } },
          syncTime: integration.lastSync,
          status: 'Success',
          message: `Successfully synced data from ${integration.name}`,
          recordsProcessed: Math.floor(Math.random() * 50) + 10,
          detailedLog: `Started sync at ${integration.lastSync.toISOString()}\nProcessed records successfully\nSync completed`,
          tenant: { connect: { id: tenantId } }
        }
      });
      
      // Add a failed sync log for some integrations
      if (integration.name.includes('ERP')) {
        const failDate = new Date(integration.lastSync);
        failDate.setHours(failDate.getHours() - 12);
        
        await prisma.integrationSyncLog.create({
          data: {
            integration: { connect: { id: createdIntegration.id } },
            syncTime: failDate,
            status: 'Failed',
            message: 'Connection error: API timeout',
            recordsProcessed: 0,
            detailedLog: `Started sync at ${failDate.toISOString()}\nAPI connection timeout after 30 seconds\nSync failed`,
            tenant: { connect: { id: tenantId } }
          }
        });
      }
    }
  }
  
  console.log(`Created ${integrations.length} integrations with sync logs`);
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
