'use strict';

/**
 * Adapter Pattern untuk migrasi bertahap dari Prisma ke Sequelize
 * File ini menyediakan layer abstraksi yang memungkinkan kode memanggil database
 * dengan antarmuka yang sama, tetapi implementasi dapat beralih antara Prisma dan Sequelize
 */

const db = require('../models');

// Implementasi pendekatan "Data Mock First" - membuat Prisma dummy ketika modul tidak tersedia
let prisma;
try {
  const { PrismaClient } = require('@prisma/client');
  prisma = new PrismaClient();
} catch (error) {
  console.log('Prisma client not available, using mock implementation');
  // Mock PrismaClient yang mengembalikan data dummy untuk berbagai model
  prisma = {
    supplier: {
      findMany: () => Promise.resolve([]),
      findUnique: () => Promise.resolve(null),
      create: (data) => Promise.resolve({...data.data, id: 'mock-' + Date.now()}),
      update: (data) => Promise.resolve({...data.data})
    },
    product: {
      findMany: () => Promise.resolve([]),
      findUnique: () => Promise.resolve(null)
    },
    purchaseOrder: {
      findMany: () => Promise.resolve([]),
      findUnique: () => Promise.resolve(null),
      create: (data) => Promise.resolve({...data.data, id: 'mock-' + Date.now()})
    },
    // Tambahkan model lain sesuai kebutuhan
    $connect: () => Promise.resolve(),
    $disconnect: () => Promise.resolve()
  };
}

// Flag untuk kontrol penggunaan Sequelize vs Prisma 
// Ini akan memudahkan proses rollback jika diperlukan
const USE_SEQUELIZE = process.env.USE_SEQUELIZE === 'true';

// Helper function untuk mengonversi format response Prisma ke format yang diharapkan frontend
const formatPrismaResponse = (data) => {
  if (Array.isArray(data)) {
    return data.map(item => formatPrismaResponse(item));
  }
  
  if (data === null || data === undefined) {
    return data;
  }
  
  if (typeof data === 'object' && data !== null) {
    const result = {};
    for (const key in data) {
      if (data[key] instanceof Date) {
        result[key] = data[key].toISOString();
      } else if (typeof data[key] === 'object' && data[key] !== null) {
        result[key] = formatPrismaResponse(data[key]);
      } else {
        result[key] = data[key];
      }
    }
    return result;
  }
  
  return data;
};

// Helper function untuk mengonversi format response Sequelize ke format yang diharapkan frontend
const formatSequelizeResponse = (data) => {
  if (!data) return data;
  
  if (data.toJSON) {
    return data.toJSON();
  }
  
  if (Array.isArray(data)) {
    return data.map(item => item.toJSON ? item.toJSON() : item);
  }
  
  return data;
};

// Fungsi adapter generik untuk memanggil database
const dbAdapter = async (prismaFn, sequelizeFn) => {
  try {
    if (USE_SEQUELIZE) {
      const result = await sequelizeFn();
      return formatSequelizeResponse(result);
    } else {
      const result = await prismaFn();
      return formatPrismaResponse(result);
    }
  } catch (error) {
    console.error('Database error:', error);
    // Jika Sequelize gagal, coba fallback ke Prisma
    if (USE_SEQUELIZE) {
      try {
        console.log('Falling back to Prisma...');
        const result = await prismaFn();
        return formatPrismaResponse(result);
      } catch (fallbackError) {
        console.error('Prisma fallback failed:', fallbackError);
        throw fallbackError;
      }
    }
    throw error;
  }
};

module.exports = {
  dbAdapter,
  prisma,
  db,
  USE_SEQUELIZE
};
