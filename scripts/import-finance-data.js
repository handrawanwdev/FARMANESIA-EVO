// Use the generated Prisma client from the correct location
const { PrismaClient } = require('../server/node_modules/@prisma/client');
const prisma = new PrismaClient();

// For debugging
console.log('Prisma client initialized successfully');

/**
 * Script untuk mengimpor data finance ke database
 * Menambahkan data finance account, kategori, transaksi, dan invoice
 */
async function importFinanceData() {
  console.log('Memulai import data finance ke database...');
  const tenantId = await getDefaultTenantId();
  
  if (!tenantId) {
    console.error('Tenant ID tidak ditemukan. Pastikan ada tenant aktif di database.');
    return;
  }
  
  try {
    // Step 1: Import data akun keuangan
    console.log('Mengimpor data akun keuangan...');
    await importFinanceAccounts(tenantId);
    
    // Step 2: Import data kategori keuangan
    console.log('Mengimpor data kategori keuangan...');
    await importFinanceCategories(tenantId);
    
    // Step 3: Import data invoice
    console.log('Mengimpor data invoice...');
    await importFinanceInvoices(tenantId);
    
    // Step 4: Import data transaksi
    console.log('Mengimpor data transaksi keuangan...');
    await importFinanceTransactions(tenantId);
    
    console.log('Import data finance selesai!');
  } catch (error) {
    console.error('Error saat mengimpor data finance:', error);
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * Mendapatkan ID tenant default
 */
async function getDefaultTenantId() {
  const tenant = await prisma.tenant.findFirst({
    where: { active: true }
  });
  
  return tenant?.id || null;
}

/**
 * Import data akun keuangan
 */
async function importFinanceAccounts(tenantId) {
  // Cek apakah sudah ada data akun
  const existingAccounts = await prisma.financeAccount.count({
    where: { tenantId }
  });
  
  if (existingAccounts > 0) {
    console.log(`${existingAccounts} akun keuangan sudah ada, melewati import...`);
    return;
  }
  
  const accounts = [
    {
      name: 'Kas Utama',
      accountType: 'cash',
      initialBalance: 15000000,
      currentBalance: 15000000,
      description: 'Akun kas utama untuk transaksi harian',
      isActive: true,
      tenantId
    },
    {
      name: 'Bank BCA',
      accountNumber: '1234567890',
      accountType: 'bank',
      bankName: 'BCA',
      initialBalance: 75000000,
      currentBalance: 75000000,
      description: 'Rekening bank perusahaan',
      isActive: true,
      tenantId
    },
    {
      name: 'Bank Mandiri',
      accountNumber: '0987654321',
      accountType: 'bank',
      bankName: 'Mandiri',
      initialBalance: 50000000,
      currentBalance: 50000000,
      description: 'Rekening bank cadangan',
      isActive: true,
      tenantId
    },
    {
      name: 'Kartu Kredit BCA',
      accountNumber: '4111-1111-1111-1111',
      accountType: 'credit_card',
      bankName: 'BCA',
      initialBalance: 0,
      currentBalance: -5000000,
      description: 'Kartu kredit untuk pembelian',
      isActive: true,
      tenantId
    },
    {
      name: 'QRIS',
      accountType: 'digital_wallet',
      initialBalance: 5000000,
      currentBalance: 5000000,
      description: 'Akun QRIS untuk penjualan digital',
      isActive: true,
      tenantId
    }
  ];
  
  await prisma.financeAccount.createMany({
    data: accounts
  });
  
  console.log(`${accounts.length} akun keuangan berhasil diimpor`);
}

/**
 * Import data kategori keuangan
 */
async function importFinanceCategories(tenantId) {
  // Cek apakah sudah ada data kategori
  const existingCategories = await prisma.financeCategory.count({
    where: { tenantId }
  });
  
  if (existingCategories > 0) {
    console.log(`${existingCategories} kategori keuangan sudah ada, melewati import...`);
    return;
  }
  
  // Membuat kategori utama
  const incomeCategory = await prisma.financeCategory.create({
    data: {
      name: 'Pendapatan',
      type: 'income',
      description: 'Semua jenis pendapatan',
      color: '#16a34a',
      icon: 'dollar-sign',
      tenantId
    }
  });
  
  const expenseCategory = await prisma.financeCategory.create({
    data: {
      name: 'Pengeluaran',
      type: 'expense',
      description: 'Semua jenis pengeluaran',
      color: '#ef4444',
      icon: 'credit-card',
      tenantId
    }
  });
  
  // Membuat sub-kategori pendapatan
  const incomeSubcategories = [
    {
      name: 'Penjualan Obat',
      type: 'income',
      description: 'Pendapatan dari penjualan obat',
      color: '#22c55e',
      icon: 'pill',
      parentId: incomeCategory.id,
      tenantId
    },
    {
      name: 'Penjualan Alat Kesehatan',
      type: 'income',
      description: 'Pendapatan dari penjualan alat kesehatan',
      color: '#10b981',
      icon: 'stethoscope',
      parentId: incomeCategory.id,
      tenantId
    },
    {
      name: 'Konsultasi',
      type: 'income',
      description: 'Pendapatan dari jasa konsultasi',
      color: '#059669',
      icon: 'clipboard',
      parentId: incomeCategory.id,
      tenantId
    }
  ];
  
  // Membuat sub-kategori pengeluaran
  const expenseSubcategories = [
    {
      name: 'Pembelian Stok',
      type: 'expense',
      description: 'Pengeluaran untuk pembelian stok',
      color: '#f97316',
      icon: 'shopping-cart',
      parentId: expenseCategory.id,
      tenantId
    },
    {
      name: 'Gaji Karyawan',
      type: 'expense',
      description: 'Pengeluaran untuk gaji karyawan',
      color: '#f59e0b',
      icon: 'users',
      parentId: expenseCategory.id,
      tenantId
    },
    {
      name: 'Biaya Operasional',
      type: 'expense',
      description: 'Pengeluaran untuk operasional',
      color: '#dc2626',
      icon: 'building',
      parentId: expenseCategory.id,
      tenantId
    },
    {
      name: 'Utilitas',
      type: 'expense',
      description: 'Pengeluaran untuk utilitas (listrik, air, internet)',
      color: '#ef4444',
      icon: 'zap',
      parentId: expenseCategory.id,
      tenantId
    }
  ];
  
  await prisma.financeCategory.createMany({
    data: [...incomeSubcategories, ...expenseSubcategories]
  });
  
  console.log(`${incomeSubcategories.length + expenseSubcategories.length + 2} kategori keuangan berhasil diimpor`);
}

/**
 * Import data invoice keuangan
 */
async function importFinanceInvoices(tenantId) {
  // Cek apakah sudah ada data invoice
  const existingInvoices = await prisma.financeInvoice.count({
    where: { tenantId }
  });
  
  if (existingInvoices > 0) {
    console.log(`${existingInvoices} invoice keuangan sudah ada, melewati import...`);
    return;
  }
  
  // Data invoice supplier
  const supplierInvoices = [
    {
      invoiceNumber: 'INV-2025-001',
      invoiceDate: new Date('2025-03-15'),
      dueDate: new Date('2025-03-30'),
      totalAmount: 7500000,
      paidAmount: 3500000,
      remainingAmount: 4000000,
      status: 'partial',
      supplierName: 'PT. Pharma Utama',
      supplierContact: '+628123456789',
      description: 'Pembelian obat-obatan',
      notes: 'Pengiriman batch pertama',
      type: 'supplier',
      branch: 'Cabang Utama',
      tenantId
    },
    {
      invoiceNumber: 'INV-2025-002',
      invoiceDate: new Date('2025-03-18'),
      dueDate: new Date('2025-04-02'),
      totalAmount: 12000000,
      paidAmount: 0,
      remainingAmount: 12000000,
      status: 'unpaid',
      supplierName: 'PT. Medi Solution',
      supplierContact: '+628234567890',
      description: 'Pembelian alat kesehatan',
      notes: 'Pengiriman lengkap',
      type: 'supplier',
      branch: 'Cabang Utama',
      tenantId
    },
    {
      invoiceNumber: 'INV-2025-003',
      invoiceDate: new Date('2025-03-22'),
      dueDate: new Date('2025-04-06'),
      totalAmount: 15750000,
      paidAmount: 0,
      remainingAmount: 15750000,
      status: 'overdue',
      supplierName: 'PT. Lab Diagnostik',
      supplierContact: '+628345678901',
      description: 'Pembelian alat tes laboratorium',
      notes: 'Pengiriman lengkap',
      type: 'supplier',
      branch: 'Cabang Utama',
      tenantId
    },
    {
      invoiceNumber: 'INV-2025-004',
      invoiceDate: new Date('2025-03-25'),
      dueDate: new Date('2025-04-09'),
      totalAmount: 8500000,
      paidAmount: 0,
      remainingAmount: 8500000,
      status: 'unpaid',
      supplierName: 'PT. Herbal Nusantara',
      supplierContact: '+628456789012',
      description: 'Pembelian produk herbal',
      notes: 'Menunggu pengiriman',
      type: 'supplier',
      branch: 'Cabang Utama',
      tenantId
    },
    {
      invoiceNumber: 'INV-2025-005',
      invoiceDate: new Date('2025-03-28'),
      dueDate: new Date('2025-04-12'),
      totalAmount: 9250000,
      paidAmount: 0,
      remainingAmount: 9250000,
      status: 'unpaid',
      supplierName: 'PT. Beauty Pharma',
      supplierContact: '+628567890123',
      description: 'Pembelian produk perawatan',
      notes: 'Menunggu konfirmasi',
      type: 'supplier',
      branch: 'Cabang Kedua',
      tenantId
    }
  ];
  
  // Data invoice pelanggan
  const customerInvoices = [
    {
      invoiceNumber: 'INV-C-2025-001',
      invoiceDate: new Date('2025-03-10'),
      dueDate: new Date('2025-03-25'),
      totalAmount: 5250000,
      paidAmount: 5250000,
      remainingAmount: 0,
      status: 'paid',
      customerName: 'Klinik Sehat',
      customerEmail: 'klinik.sehat@example.com',
      customerPhone: '+628567890123',
      customerAddress: 'Jl. Sehat No. 10, Jakarta',
      description: 'Penjualan obat-obatan resep',
      notes: 'Pembayaran lunas',
      type: 'customer',
      branch: 'Cabang Utama',
      tenantId
    },
    {
      invoiceNumber: 'INV-C-2025-002',
      invoiceDate: new Date('2025-03-12'),
      dueDate: new Date('2025-03-27'),
      totalAmount: 7800000,
      paidAmount: 3500000,
      remainingAmount: 4300000,
      status: 'partial',
      customerName: 'Rumah Sakit Citra',
      customerEmail: 'finance@rs-citra.com',
      customerPhone: '+628678901234',
      customerAddress: 'Jl. Citra Raya No. 25, Jakarta',
      description: 'Penjualan obat resep dan alat kesehatan',
      notes: 'Pembayaran pertama diterima',
      type: 'customer',
      branch: 'Cabang Utama',
      tenantId
    },
    {
      invoiceNumber: 'INV-C-2025-003',
      invoiceDate: new Date('2025-03-15'),
      dueDate: new Date('2025-03-30'),
      totalAmount: 12300000,
      paidAmount: 0,
      remainingAmount: 12300000,
      status: 'unpaid',
      customerName: 'Apotek Sejahtera',
      customerEmail: 'order@apoteksejahtera.com',
      customerPhone: '+628789012345',
      customerAddress: 'Jl. Apoteker No. 5, Bandung',
      description: 'Penjualan obat-obatan dan suplemen',
      notes: 'Menunggu pembayaran',
      type: 'customer',
      branch: 'Cabang Kedua',
      tenantId
    }
  ];
  
  // Membuat invoice
  for (const invoice of [...supplierInvoices, ...customerInvoices]) {
    const createdInvoice = await prisma.financeInvoice.create({
      data: invoice
    });
    
    // Membuat item invoice
    if (invoice.invoiceNumber === 'INV-2025-001') {
      await prisma.financeInvoiceItem.createMany({
        data: [
          {
            invoiceId: createdInvoice.id,
            description: 'Paracetamol 500mg',
            quantity: 1000,
            unitPrice: 2500,
            totalPrice: 2500000
          },
          {
            invoiceId: createdInvoice.id,
            description: 'Amoxicillin 500mg',
            quantity: 500,
            unitPrice: 5000,
            totalPrice: 2500000
          },
          {
            invoiceId: createdInvoice.id,
            description: 'Vitamin C 1000mg',
            quantity: 500,
            unitPrice: 5000,
            totalPrice: 2500000
          }
        ]
      });
    } else if (invoice.invoiceNumber === 'INV-2025-002') {
      await prisma.financeInvoiceItem.createMany({
        data: [
          {
            invoiceId: createdInvoice.id,
            description: 'Blood Pressure Monitor',
            quantity: 10,
            unitPrice: 350000,
            totalPrice: 3500000
          },
          {
            invoiceId: createdInvoice.id,
            description: 'Thermometer Digital',
            quantity: 50,
            unitPrice: 85000,
            totalPrice: 4250000
          },
          {
            invoiceId: createdInvoice.id,
            description: 'Stethoscope',
            quantity: 15,
            unitPrice: 250000,
            totalPrice: 3750000
          },
          {
            invoiceId: createdInvoice.id,
            description: 'Face Mask KN95',
            quantity: 500,
            unitPrice: 1000,
            totalPrice: 500000
          }
        ]
      });
    } else if (invoice.invoiceNumber === 'INV-C-2025-001') {
      await prisma.financeInvoiceItem.createMany({
        data: [
          {
            invoiceId: createdInvoice.id,
            description: 'Antibiotik Cefixime 100mg',
            quantity: 300,
            unitPrice: 7500,
            totalPrice: 2250000
          },
          {
            invoiceId: createdInvoice.id,
            description: 'Vitamin B Complex',
            quantity: 200,
            unitPrice: 15000,
            totalPrice: 3000000
          }
        ]
      });
    }
  }
  
  console.log(`${supplierInvoices.length + customerInvoices.length} invoice keuangan berhasil diimpor`);
}

/**
 * Import data transaksi keuangan
 */
async function importFinanceTransactions(tenantId) {
  // Cek apakah sudah ada data transaksi
  const existingTransactions = await prisma.financeTransaction.count({
    where: { tenantId }
  });
  
  if (existingTransactions > 0) {
    console.log(`${existingTransactions} transaksi keuangan sudah ada, melewati import...`);
    return;
  }
  
  // Mendapatkan kategori, akun, dan invoice
  const [incomeCategories, expenseCategories, accounts, invoices] = await Promise.all([
    prisma.financeCategory.findMany({
      where: { type: 'income', tenantId }
    }),
    prisma.financeCategory.findMany({
      where: { type: 'expense', tenantId }
    }),
    prisma.financeAccount.findMany({
      where: { tenantId }
    }),
    prisma.financeInvoice.findMany({
      where: { tenantId }
    })
  ]);
  
  // Transaksi pendapatan
  const incomeTransactions = [
    {
      transactionDate: new Date('2025-03-10'),
      amount: 5250000,
      type: 'income',
      description: 'Pembayaran dari Klinik Sehat',
      reference: 'TRXIN-001',
      paymentMethod: 'transfer',
      status: 'completed',
      categoryId: incomeCategories.find(c => c.name === 'Penjualan Obat')?.id,
      accountId: accounts.find(a => a.name === 'Bank BCA')?.id,
      invoiceId: invoices.find(i => i.invoiceNumber === 'INV-C-2025-001')?.id,
      branch: 'Cabang Utama',
      tenantId
    },
    {
      transactionDate: new Date('2025-03-15'),
      amount: 3500000,
      type: 'income',
      description: 'Pembayaran pertama dari Rumah Sakit Citra',
      reference: 'TRXIN-002',
      paymentMethod: 'transfer',
      status: 'completed',
      categoryId: incomeCategories.find(c => c.name === 'Penjualan Alat Kesehatan')?.id,
      accountId: accounts.find(a => a.name === 'Bank Mandiri')?.id,
      invoiceId: invoices.find(i => i.invoiceNumber === 'INV-C-2025-002')?.id,
      branch: 'Cabang Utama',
      tenantId
    },
    {
      transactionDate: new Date('2025-03-18'),
      amount: 2500000,
      type: 'income',
      description: 'Penjualan tunai harian',
      reference: 'TRXIN-003',
      paymentMethod: 'cash',
      status: 'completed',
      categoryId: incomeCategories.find(c => c.name === 'Penjualan Obat')?.id,
      accountId: accounts.find(a => a.name === 'Kas Utama')?.id,
      branch: 'Cabang Utama',
      tenantId
    },
    {
      transactionDate: new Date('2025-03-20'),
      amount: 1500000,
      type: 'income',
      description: 'Jasa konsultasi kesehatan',
      reference: 'TRXIN-004',
      paymentMethod: 'digital',
      status: 'completed',
      categoryId: incomeCategories.find(c => c.name === 'Konsultasi')?.id,
      accountId: accounts.find(a => a.name === 'QRIS')?.id,
      branch: 'Cabang Kedua',
      tenantId
    }
  ];
  
  // Transaksi pengeluaran
  const expenseTransactions = [
    {
      transactionDate: new Date('2025-03-20'),
      amount: 2000000,
      type: 'expense',
      description: 'Pembayaran pertama ke PT. Pharma Utama',
      reference: 'TRXOUT-001',
      paymentMethod: 'transfer',
      status: 'completed',
      categoryId: expenseCategories.find(c => c.name === 'Pembelian Stok')?.id,
      accountId: accounts.find(a => a.name === 'Bank BCA')?.id,
      invoiceId: invoices.find(i => i.invoiceNumber === 'INV-2025-001')?.id,
      branch: 'Cabang Utama',
      tenantId
    },
    {
      transactionDate: new Date('2025-03-25'),
      amount: 1500000,
      type: 'expense',
      description: 'Pembayaran kedua ke PT. Pharma Utama',
      reference: 'TRXOUT-002',
      paymentMethod: 'cash',
      status: 'completed',
      categoryId: expenseCategories.find(c => c.name === 'Pembelian Stok')?.id,
      accountId: accounts.find(a => a.name === 'Kas Utama')?.id,
      invoiceId: invoices.find(i => i.invoiceNumber === 'INV-2025-001')?.id,
      branch: 'Cabang Utama',
      tenantId
    },
    {
      transactionDate: new Date('2025-03-15'),
      amount: 15000000,
      type: 'expense',
      description: 'Gaji karyawan bulan Maret',
      reference: 'TRXOUT-003',
      paymentMethod: 'transfer',
      status: 'completed',
      categoryId: expenseCategories.find(c => c.name === 'Gaji Karyawan')?.id,
      accountId: accounts.find(a => a.name === 'Bank Mandiri')?.id,
      branch: 'Cabang Utama',
      tenantId
    },
    {
      transactionDate: new Date('2025-03-22'),
      amount: 2500000,
      type: 'expense',
      description: 'Biaya sewa gedung',
      reference: 'TRXOUT-004',
      paymentMethod: 'transfer',
      status: 'completed',
      categoryId: expenseCategories.find(c => c.name === 'Biaya Operasional')?.id,
      accountId: accounts.find(a => a.name === 'Bank BCA')?.id,
      branch: 'Cabang Utama',
      tenantId
    },
    {
      transactionDate: new Date('2025-03-23'),
      amount: 1200000,
      type: 'expense',
      description: 'Tagihan listrik dan air',
      reference: 'TRXOUT-005',
      paymentMethod: 'card',
      status: 'completed',
      categoryId: expenseCategories.find(c => c.name === 'Utilitas')?.id,
      accountId: accounts.find(a => a.name === 'Kartu Kredit BCA')?.id,
      branch: 'Cabang Utama',
      tenantId
    }
  ];
  
  // Membuat transaksi
  const validTransactions = [...incomeTransactions, ...expenseTransactions].filter(
    tx => tx.accountId !== undefined && tx.categoryId !== undefined
  );
  
  for (const transaction of validTransactions) {
    await prisma.financeTransaction.create({
      data: transaction
    });
  }
  
  console.log(`${validTransactions.length} transaksi keuangan berhasil diimpor`);
}

// Jalankan function utama
importFinanceData()
  .catch(e => {
    console.error('Error saat mengimpor data:', e);
    process.exit(1);
  });
