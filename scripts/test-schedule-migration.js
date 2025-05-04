'use strict';

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const db = require('../server/sequelize/models');
const scheduleAdapter = require('../server/sequelize/adapters/schedule-adapter');

const prisma = new PrismaClient();
const TENANT_ID = '9e68e27a-f0da-4bf0-8086-7c123ac10d31';

/**
 * Script untuk menguji migrasi modul Schedule dari Prisma ke Sequelize
 * Memvalidasi bahwa implementasi Sequelize dan Prisma memberikan hasil yang konsisten
 */

async function testScheduleMigration() {
  console.log('=== Memulai Test Migrasi Schedule ===\n');

  try {
    await testGetSchedules();
    await testGetScheduleById();
    await testGetUserSchedules();
    await testGetScheduleStatistics();
    await testCreateUpdateDeleteSchedule();

    console.log('\n=== Test Migrasi Schedule Selesai ===');
    console.log('Semua test berhasil dijalankan. Validasi kesesuaian output di log.');
  } catch (error) {
    console.error('Error menjalankan test:', error);
  } finally {
    await prisma.$disconnect();
    await db.sequelize.close();
  }
}

async function testGetSchedules() {
  console.log('\n--- Test: getSchedules ---');
  
  // Ambil data jadwal dari Prisma
  const prismaSchedules = await prisma.schedule.findMany({
    where: { tenantId: TENANT_ID },
    take: 5,
    include: {
      user: true,
      appointment: true,
      participants: {
        include: {
          user: true
        }
      },
      creator: true
    }
  });
  
  console.log(`Prisma: ${prismaSchedules.length} schedules found`);
  
  // Ambil data jadwal dari Sequelize
  const { schedules: sequelizeSchedules } = await scheduleAdapter.getSchedules(TENANT_ID, null, null, null, null, 5, 0);
  
  console.log(`Sequelize: ${sequelizeSchedules.length} schedules found`);
  
  // Bandingkan jumlah data
  if (prismaSchedules.length === sequelizeSchedules.length) {
    console.log('✅ Jumlah jadwal sama');
  } else {
    console.log('❌ Jumlah jadwal berbeda');
  }
  
  // Contoh validasi data pertama jika ada
  if (prismaSchedules.length > 0 && sequelizeSchedules.length > 0) {
    console.log('\nSample schedule data comparison:');
    console.log('Prisma first schedule title:', prismaSchedules[0].title);
    console.log('Sequelize first schedule title:', sequelizeSchedules[0].title);
    
    if (prismaSchedules[0].title === sequelizeSchedules[0].title) {
      console.log('✅ Data jadwal pertama sesuai');
    } else {
      console.log('❌ Data jadwal pertama berbeda');
    }
  }
}

async function testGetScheduleById() {
  console.log('\n--- Test: getScheduleById ---');
  
  // Ambil ID jadwal yang ada (menggunakan Prisma)
  const scheduleIds = await prisma.schedule.findMany({
    where: { tenantId: TENANT_ID },
    select: { id: true },
    take: 1
  });
  
  if (scheduleIds.length === 0) {
    console.log('⚠️ Tidak ada jadwal untuk diuji');
    return;
  }
  
  const scheduleId = scheduleIds[0].id;
  
  // Ambil data dari Prisma
  const prismaSchedule = await prisma.schedule.findUnique({
    where: { id: scheduleId },
    include: {
      user: true,
      appointment: true,
      participants: {
        include: {
          user: true
        }
      },
      creator: true
    }
  });
  
  console.log(`Prisma schedule with ID ${scheduleId} found:`, !!prismaSchedule);
  
  // Ambil data dari Sequelize
  const sequelizeSchedule = await scheduleAdapter.getScheduleById(scheduleId, TENANT_ID);
  
  console.log(`Sequelize schedule with ID ${scheduleId} found:`, !!sequelizeSchedule);
  
  // Bandingkan data
  if (prismaSchedule && sequelizeSchedule) {
    if (prismaSchedule.title === sequelizeSchedule.title) {
      console.log('✅ Judul jadwal sesuai:', prismaSchedule.title);
    } else {
      console.log('❌ Judul jadwal berbeda');
      console.log('Prisma:', prismaSchedule.title);
      console.log('Sequelize:', sequelizeSchedule.title);
    }
    
    if (prismaSchedule.startTime.getTime() === new Date(sequelizeSchedule.startTime).getTime()) {
      console.log('✅ Waktu mulai sesuai');
    } else {
      console.log('❌ Waktu mulai berbeda');
      console.log('Prisma:', prismaSchedule.startTime);
      console.log('Sequelize:', sequelizeSchedule.startTime);
    }
  }
}

async function testGetUserSchedules() {
  console.log('\n--- Test: getUserSchedules ---');
  
  // Ambil user ID yang memiliki jadwal (menggunakan Prisma)
  const scheduleWithUser = await prisma.schedule.findFirst({
    where: { 
      tenantId: TENANT_ID,
      userId: { not: null }
    },
    select: { userId: true }
  });
  
  if (!scheduleWithUser) {
    console.log('⚠️ Tidak ada jadwal dengan user untuk diuji');
    return;
  }
  
  const userId = scheduleWithUser.userId;
  
  // Ambil jadwal user dari Prisma
  const prismaUserSchedules = await prisma.schedule.findMany({
    where: { 
      tenantId: TENANT_ID,
      OR: [
        { userId },
        {
          participants: {
            some: {
              userId
            }
          }
        }
      ]
    },
    take: 5,
    include: {
      user: true,
      appointment: true,
      participants: {
        include: {
          user: true
        }
      },
      creator: true
    }
  });
  
  console.log(`Prisma: ${prismaUserSchedules.length} jadwal ditemukan untuk user ${userId}`);
  
  // Ambil jadwal user dari Sequelize
  const { schedules: sequelizeUserSchedules } = await scheduleAdapter.getUserSchedules(userId, TENANT_ID, null, null, 5, 0);
  
  console.log(`Sequelize: ${sequelizeUserSchedules.length} jadwal ditemukan untuk user ${userId}`);
  
  // Bandingkan jumlah data
  if (prismaUserSchedules.length === sequelizeUserSchedules.length) {
    console.log('✅ Jumlah jadwal user sama');
  } else {
    console.log('❌ Jumlah jadwal user berbeda');
  }
}

async function testGetScheduleStatistics() {
  console.log('\n--- Test: getScheduleStatistics ---');
  
  // Ambil statistik dari Prisma
  const now = new Date();
  const startOfWeek = new Date();
  startOfWeek.setDate(now.getDate() - 7);
  
  const totalSchedulesQuery = prisma.schedule.count({
    where: {
      tenantId: TENANT_ID,
      startTime: {
        gte: startOfWeek
      }
    }
  });
  
  const upcomingSchedulesQuery = prisma.schedule.count({
    where: {
      tenantId: TENANT_ID,
      startTime: {
        gte: now
      }
    }
  });
  
  const upcomingAppointmentsQuery = prisma.appointment.count({
    where: {
      tenantId: TENANT_ID,
      schedule: {
        startTime: {
          gte: now
        }
      }
    }
  });
  
  const [
    prismaTotalSchedules,
    prismaUpcomingSchedules,
    prismaUpcomingAppointments
  ] = await Promise.all([
    totalSchedulesQuery,
    upcomingSchedulesQuery,
    upcomingAppointmentsQuery
  ]);
  
  console.log('Prisma Statistics:');
  console.log('- Total schedules (week):', prismaTotalSchedules);
  console.log('- Upcoming schedules:', prismaUpcomingSchedules);
  console.log('- Upcoming appointments:', prismaUpcomingAppointments);
  
  // Ambil statistik dari Sequelize
  const sequelizeStats = await scheduleAdapter.getScheduleStatistics(TENANT_ID, 'week');
  
  console.log('\nSequelize Statistics:');
  console.log('- Total schedules (week):', sequelizeStats.totalSchedules);
  console.log('- Upcoming schedules:', sequelizeStats.upcomingSchedules);
  console.log('- Upcoming appointments:', sequelizeStats.upcomingAppointments);
  
  // Bandingkan statistik
  if (prismaTotalSchedules === sequelizeStats.totalSchedules) {
    console.log('✅ Total jadwal minggu ini sesuai');
  } else {
    console.log('❌ Total jadwal minggu ini berbeda');
  }
  
  if (prismaUpcomingSchedules === sequelizeStats.upcomingSchedules) {
    console.log('✅ Jadwal akan datang sesuai');
  } else {
    console.log('❌ Jadwal akan datang berbeda');
  }
  
  if (prismaUpcomingAppointments === sequelizeStats.upcomingAppointments) {
    console.log('✅ Janji temu akan datang sesuai');
  } else {
    console.log('❌ Janji temu akan datang berbeda');
  }
}

async function testCreateUpdateDeleteSchedule() {
  console.log('\n--- Test: createUpdateDeleteSchedule ---');
  
  // Data uji untuk membuat jadwal baru
  const testScheduleData = {
    title: 'Test Schedule - ' + Date.now(),
    description: 'Test schedule for migration validation',
    startTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Besok
    endTime: new Date(Date.now() + 25 * 60 * 60 * 1000), // Besok + 1 jam
    type: 'TEST',
    status: 'SCHEDULED',
    location: 'Test Location',
    allDay: false,
    color: '#ef4444',
    tenantId: TENANT_ID,
    createdBy: '9e68e27a-f0da-4bf0-8086-7c123ac10d32', // Contoh user ID
    participants: [
      {
        userId: '9e68e27a-f0da-4bf0-8086-7c123ac10d32',
        role: 'ORGANIZER',
        status: 'ACCEPTED',
        tenantId: TENANT_ID
      }
    ]
  };
  
  // Buat jadwal menggunakan Sequelize
  const createdSchedule = await scheduleAdapter.createSchedule(testScheduleData);
  
  console.log(`Schedule created with ID: ${createdSchedule.id}`);
  console.log('- Title:', createdSchedule.title);
  
  // Periksa apakah jadwal berhasil dibuat di Prisma
  const prismaSchedule = await prisma.schedule.findUnique({
    where: { id: createdSchedule.id },
    include: { participants: true }
  });
  
  if (prismaSchedule) {
    console.log('✅ Jadwal ditemukan di Prisma');
    
    if (prismaSchedule.title === createdSchedule.title) {
      console.log('✅ Judul jadwal di Prisma sesuai');
    } else {
      console.log('❌ Judul jadwal di Prisma berbeda');
    }
    
    if (prismaSchedule.participants.length === createdSchedule.participants.length) {
      console.log('✅ Jumlah peserta di Prisma sesuai');
    } else {
      console.log('❌ Jumlah peserta di Prisma berbeda');
    }
  } else {
    console.log('❌ Jadwal tidak ditemukan di Prisma');
  }
  
  // Update jadwal menggunakan Sequelize
  const updateData = {
    title: 'Updated Test Schedule - ' + Date.now(),
    description: 'Updated test description'
  };
  
  const updatedSchedule = await scheduleAdapter.updateSchedule(createdSchedule.id, updateData, TENANT_ID);
  
  console.log('\nSchedule updated:');
  console.log('- New title:', updatedSchedule.title);
  
  // Periksa apakah jadwal berhasil diupdate di Prisma
  const updatedPrismaSchedule = await prisma.schedule.findUnique({
    where: { id: createdSchedule.id }
  });
  
  if (updatedPrismaSchedule) {
    if (updatedPrismaSchedule.title === updatedSchedule.title) {
      console.log('✅ Judul jadwal yang diupdate di Prisma sesuai');
    } else {
      console.log('❌ Judul jadwal yang diupdate di Prisma berbeda');
      console.log('Prisma:', updatedPrismaSchedule.title);
      console.log('Sequelize:', updatedSchedule.title);
    }
  }
  
  // Hapus jadwal menggunakan Sequelize
  await scheduleAdapter.deleteSchedule(createdSchedule.id, TENANT_ID);
  
  console.log('\nJadwal dihapus');
  
  // Periksa apakah jadwal berhasil dihapus di Prisma
  const deletedPrismaSchedule = await prisma.schedule.findUnique({
    where: { id: createdSchedule.id }
  });
  
  if (!deletedPrismaSchedule) {
    console.log('✅ Jadwal berhasil dihapus dari Prisma');
  } else {
    console.log('❌ Jadwal masih ada di Prisma');
  }
}

// Jalankan test
testScheduleMigration();
