const { PrismaClient } = require('@prisma/client');

// Create a single PrismaClient instance and export it
// This ensures we don't have multiple instances throughout the app
let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  // In development, create a singleton instance
  if (!global.prisma) {
    global.prisma = new PrismaClient();
  }
  prisma = global.prisma;
}

module.exports = prisma;
