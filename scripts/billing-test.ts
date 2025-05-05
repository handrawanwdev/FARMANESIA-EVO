import { sequelize, SubscriptionPlan, Subscription, Invoice, PaymentMethod } from '../models/billing/models';
import axios from 'axios';
import colors from 'colors';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Configure colors
colors.enable();

/**
 * Script pengujian end-to-end untuk alur pembayaran dan langganan billing module
 */
async function testBillingWorkflow() {
  console.log(colors.cyan('🧪 Menjalankan pengujian end-to-end untuk modul billing...'));
  
  // Tenant ID untuk pengujian
  const testTenantId = 'test-tenant-001';
  
  try {
    // 1. Test koneksi database
    console.log(colors.blue('📊 Memeriksa koneksi database...'));
    await sequelize.authenticate();
    console.log(colors.green('✅ Koneksi database berhasil!'));
    
    // 2. Test paket langganan
    console.log(colors.blue('📦 Memeriksa data paket langganan...'));
    const plans = await SubscriptionPlan.findAll();
    
    if (plans.length === 0) {
      console.log(colors.yellow('⚠️ Tidak ada paket langganan. Menambahkan paket default...'));
      
      // Buat paket langganan default jika tidak ada
      await SubscriptionPlan.bulkCreate([
        {
          id: 'basic',
          name: 'Basic',
          price: 250000,
          interval: 'month',
          description: 'Ideal untuk apotek kecil dengan satu cabang',
          maxUsers: 5,
          maxStorage: 5,
          maxBranches: 1,
          features: [
            'Manajemen Inventori',
            'Manajemen Kasir',
            'Pencetakan struk dan label obat',
            'Laporan Penjualan Harian',
          ],
          limitations: [
            'Tidak ada manajemen cabang',
            'Tidak ada integrasi e-commerce',
            'Tidak ada analisis prediktif',
            'Tidak ada API akses',
          ],
          color: 'from-amber-500 to-amber-600',
          colorLight: 'from-amber-100 to-amber-200',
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
          features: [
            'Semua fitur Basic',
            'Manajemen Multi-cabang',
            'Analisis penjualan lengkap',
            'Manajemen supplier',
            'Integrasi e-commerce',
            'Back-up otomatis data harian',
          ],
          color: 'from-red-600 to-orange-500',
          colorLight: 'from-red-100 to-orange-200',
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
          features: [
            'Semua fitur Premium',
            'Cabang tidak terbatas',
            'Analisis prediktif AI',
            'Integrasi dengan sistem B2B',
            'Dukungan premium 24/7',
            'Deployment on-premise',
            'API akses lengkap',
          ],
          color: 'from-indigo-600 to-purple-500',
          colorLight: 'from-indigo-100 to-purple-200',
        }
      ]);
      console.log(colors.green('✅ Paket langganan default berhasil ditambahkan!'));
    } else {
      console.log(colors.green(`✅ Terdapat ${plans.length} paket langganan di database`));
    }
    
    // 3. Test pembuatan langganan
    console.log(colors.blue(`📋 Memeriksa langganan untuk tenant ${testTenantId}...`));
    
    // Hapus langganan yang ada untuk tenant ini (untuk clean test)
    await Subscription.destroy({
      where: { tenantId: testTenantId },
      force: true // Hard delete
    });
    
    // Buat langganan baru
    const now = new Date();
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    
    const subscription = await Subscription.create({
      tenantId: testTenantId,
      planId: 'premium', // Premium plan
      status: 'active',
      currentPeriodStart: now,
      currentPeriodEnd: nextMonth,
      cancelAtPeriodEnd: false
    });
    
    console.log(colors.green(`✅ Berhasil membuat langganan baru: ${subscription.id}`));
    
    // 4. Test pembuatan invoice
    console.log(colors.blue('🧾 Membuat invoice untuk langganan...'));
    
    // Hapus invoice yang ada untuk tenant ini (untuk clean test)
    await Invoice.destroy({
      where: { tenantId: testTenantId },
      force: true // Hard delete
    });
    
    // Buat invoice baru
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7); // Due dalam 7 hari
    
    const invoice = await Invoice.create({
      tenantId: testTenantId,
      subscriptionId: subscription.id,
      invoiceNumber: `INV-TEST-${Date.now()}`,
      amount: 499000, // Harga premium plan
      currency: 'IDR',
      status: 'pending',
      description: 'Premium Plan - Pembayaran Bulanan',
      items: [
        { description: 'Premium Plan - Langganan Bulanan', amount: 450000 },
        { description: 'PPN (11%)', amount: 49000 }
      ],
      subtotal: 450000,
      tax: 49000,
      dueDate,
      createdAt: now
    });
    
    console.log(colors.green(`✅ Berhasil membuat invoice: ${invoice.invoiceNumber}`));
    
    // 5. Test metode pembayaran
    console.log(colors.blue('💳 Membuat metode pembayaran...'));
    
    // Hapus metode pembayaran yang ada untuk tenant ini (untuk clean test)
    await PaymentMethod.destroy({
      where: { tenantId: testTenantId },
      force: true // Hard delete
    });
    
    // Buat metode pembayaran baru
    const paymentMethod = await PaymentMethod.create({
      tenantId: testTenantId,
      type: 'card',
      brand: 'visa',
      last4: '4242',
      expMonth: 12,
      expYear: 2029,
      holderName: 'John Doe',
      isDefault: true
    });
    
    console.log(colors.green(`✅ Berhasil membuat metode pembayaran: ${paymentMethod.id}`));
    
    // 6. Test pembayaran invoice
    console.log(colors.blue('💰 Mensimulasikan pembayaran invoice...'));
    
    // Update invoice menjadi paid
    await invoice.update({
      status: 'paid',
      paidAt: new Date(),
      paymentMethodId: paymentMethod.id,
      transactionId: `TRX-${Date.now()}`
    });
    
    console.log(colors.green(`✅ Berhasil menyelesaikan pembayaran invoice: ${invoice.invoiceNumber}`));
    
    // 7. Test perpanjangan langganan
    console.log(colors.blue('🔄 Mensimulasikan perpanjangan langganan...'));
    
    // Update periode langganan
    const newEnd = new Date(nextMonth);
    newEnd.setMonth(newEnd.getMonth() + 1);
    
    await subscription.update({
      currentPeriodStart: nextMonth,
      currentPeriodEnd: newEnd
    });
    
    console.log(colors.green(`✅ Berhasil memperpanjang langganan hingga: ${newEnd.toLocaleDateString()}`));
    
    // 8. Test pembatalan langganan
    console.log(colors.blue('❌ Mensimulasikan pembatalan langganan...'));
    
    await subscription.update({
      cancelAtPeriodEnd: true,
      canceledAt: new Date()
    });
    
    console.log(colors.green(`✅ Berhasil mengatur pembatalan langganan pada akhir periode: ${subscription.currentPeriodEnd}`));
    
    // Final summary
    console.log('\n' + colors.bold.green('🎉 PENGUJIAN END-TO-END MODUL BILLING BERHASIL!'));
    console.log(colors.yellow('📝 Ringkasan:'));
    console.log(colors.yellow(`- Langganan ID: ${subscription.id}`));
    console.log(colors.yellow(`- Invoice Number: ${invoice.invoiceNumber}`));
    console.log(colors.yellow(`- Payment Method ID: ${paymentMethod.id}`));
    console.log(colors.yellow(`- Status Langganan: ${subscription.status} (cancelAtPeriodEnd: ${subscription.cancelAtPeriodEnd})`));
    console.log(colors.yellow(`- Status Invoice: ${invoice.status}`));
    
  } catch (error) {
    console.error(colors.red('❌ Error saat menjalankan pengujian:'), error);
    process.exit(1);
  } finally {
    // Tutup koneksi database
    await sequelize.close();
  }
}

// Jalankan pengujian jika file ini dieksekusi langsung (bukan diimpor)
if (require.main === module) {
  testBillingWorkflow().then(() => {
    process.exit(0);
  });
}

export default testBillingWorkflow;
