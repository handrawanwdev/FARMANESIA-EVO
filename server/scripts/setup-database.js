/**
 * Script untuk inisialisasi database dan membuat tenant pertama
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const seedSubscriptionPlans = require('./subscription-seed');

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Memulai inisialisasi database...');

  try {
    // Membuat tenant pertama (default)
    const defaultTenant = await prisma.tenant.upsert({
      where: { slug: 'default' },
      update: {},
      create: {
        name: 'Farmanesia Pusat',
        slug: 'default',
        address: 'Jl. Farmasi No. 123, Jakarta',
        phone: '0213456789',
        email: 'admin@farmanesia.com',
        active: true
      }
    });

    console.log('✅ Tenant default berhasil dibuat:', defaultTenant.name);

    // Membuat user Super Admin
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminUser = await prisma.user.upsert({
      where: {
        username_tenantId: {
          username: 'admin',
          tenantId: defaultTenant.id
        }
      },
      update: {},
      create: {
        username: 'admin',
        password: adminPassword,
        name: 'Super Admin',
        role: 'ADMIN',
        tenantId: defaultTenant.id
      }
    });

    console.log('✅ User admin berhasil dibuat:', adminUser.name);

    // Membuat user Manager
    const managerPassword = await bcrypt.hash('manager123', 10);
    const managerUser = await prisma.user.upsert({
      where: {
        username_tenantId: {
          username: 'manager',
          tenantId: defaultTenant.id
        }
      },
      update: {},
      create: {
        username: 'manager',
        password: managerPassword,
        name: 'Manager',
        role: 'MANAGER',
        tenantId: defaultTenant.id
      }
    });

    console.log('✅ User manager berhasil dibuat:', managerUser.name);

    // Membuat user Pharmacist
    const pharmacistPassword = await bcrypt.hash('pharmacist123', 10);
    const pharmacistUser = await prisma.user.upsert({
      where: {
        username_tenantId: {
          username: 'pharmacist',
          tenantId: defaultTenant.id
        }
      },
      update: {},
      create: {
        username: 'pharmacist',
        password: pharmacistPassword,
        name: 'Pharmacist',
        role: 'PHARMACIST',
        tenantId: defaultTenant.id
      }
    });

    console.log('✅ User pharmacist berhasil dibuat:', pharmacistUser.name);

    // Membuat user Cashier
    const cashierPassword = await bcrypt.hash('cashier123', 10);
    const cashierUser = await prisma.user.upsert({
      where: {
        username_tenantId: {
          username: 'cashier',
          tenantId: defaultTenant.id
        }
      },
      update: {},
      create: {
        username: 'cashier',
        password: cashierPassword,
        name: 'Cashier',
        role: 'CASHIER',
        tenantId: defaultTenant.id
      }
    });

    console.log('✅ User cashier berhasil dibuat:', cashierUser.name);

    console.log('🎉 Inisialisasi database selesai!');
    console.log('🔐 Informasi login:');
    console.log('- Admin: admin / admin123 -> /admins/dashboard');
    console.log('- Manager: manager / manager123 -> /admin/dashboard');
    console.log('- Pharmacist: pharmacist / pharmacist123 -> /inventory');
    console.log('- Cashier: cashier / cashier123 -> /pos/kasir');
    
    // Seed subscription plans
    await seedSubscriptionPlans();

  } catch (error) {
    console.error('❌ Error saat inisialisasi database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
