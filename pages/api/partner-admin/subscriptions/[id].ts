import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Import the logger as a CommonJS module since it's JS not TS
const logger = require('@/server/monitoring/logger');

// Import sequelize with a dynamic import for compatibility
let sequelize, models;
try {
  const sequelizeModule = require('@/server/sequelize');
  sequelize = sequelizeModule.sequelize;
  models = sequelizeModule.models;
} catch (error) {
  logger.warn('Failed to import sequelize module, using mock data only', { error });
}

// Dummy data - same as in index.ts
const MOCK_SUBSCRIPTION_PACKAGES = [
  {
    id: '1',
    name: 'Basic',
    description: 'Paket dasar untuk apotek kecil',
    price: 499000,
    billingCycle: 'monthly',
    features: [
      { id: '1', name: 'Manajemen Kasir', included: true },
      { id: '2', name: 'Manajemen Persediaan', included: true },
      { id: '3', name: 'Laporan Keuangan Basic', included: true },
      { id: '4', name: 'Manajemen Karyawan', included: false },
      { id: '5', name: 'Modul Pembelian', included: false },
      { id: '6', name: 'Modul Resep', included: false },
      { id: '7', name: 'Analisis Bisnis', included: false },
      { id: '8', name: 'Integrasi e-Commerce', included: false },
    ],
    isPopular: false,
    maxUsers: 3,
    maxBranches: 1,
    active: true,
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Pro',
    description: 'Paket untuk apotek menengah dengan fitur tambahan',
    price: 899000,
    billingCycle: 'monthly',
    features: [
      { id: '1', name: 'Manajemen Kasir', included: true },
      { id: '2', name: 'Manajemen Persediaan', included: true },
      { id: '3', name: 'Laporan Keuangan Basic', included: true },
      { id: '4', name: 'Manajemen Karyawan', included: true },
      { id: '5', name: 'Modul Pembelian', included: true },
      { id: '6', name: 'Modul Resep', included: true },
      { id: '7', name: 'Analisis Bisnis', included: false },
      { id: '8', name: 'Integrasi e-Commerce', included: false },
    ],
    isPopular: true,
    maxUsers: 10,
    maxBranches: 3,
    active: true,
    createdAt: '2025-01-05T00:00:00Z',
  },
  {
    id: '3',
    name: 'Enterprise',
    description: 'Paket lengkap untuk jaringan apotek',
    price: 1999000,
    billingCycle: 'monthly',
    features: [
      { id: '1', name: 'Manajemen Kasir', included: true },
      { id: '2', name: 'Manajemen Persediaan', included: true },
      { id: '3', name: 'Laporan Keuangan Basic', included: true },
      { id: '4', name: 'Manajemen Karyawan', included: true },
      { id: '5', name: 'Modul Pembelian', included: true },
      { id: '6', name: 'Modul Resep', included: true },
      { id: '7', name: 'Analisis Bisnis', included: true },
      { id: '8', name: 'Integrasi e-Commerce', included: true },
    ],
    isPopular: false,
    maxUsers: 50,
    maxBranches: 10,
    active: true,
    createdAt: '2025-01-10T00:00:00Z',
  },
  {
    id: '4',
    name: 'Basic Annual',
    description: 'Paket dasar dengan pembayaran tahunan, hemat 10%',
    price: 5390000,
    billingCycle: 'annual',
    features: [
      { id: '1', name: 'Manajemen Kasir', included: true },
      { id: '2', name: 'Manajemen Persediaan', included: true },
      { id: '3', name: 'Laporan Keuangan Basic', included: true },
      { id: '4', name: 'Manajemen Karyawan', included: false },
      { id: '5', name: 'Modul Pembelian', included: false },
      { id: '6', name: 'Modul Resep', included: false },
      { id: '7', name: 'Analisis Bisnis', included: false },
      { id: '8', name: 'Integrasi e-Commerce', included: false },
    ],
    isPopular: false,
    maxUsers: 3,
    maxBranches: 1,
    active: true,
    createdAt: '2025-02-01T00:00:00Z',
  },
];

// Helper function to get a specific subscription package
async function getSubscriptionPackageById(id: string) {
  try {
    // Once the model is created, uncomment this code
    // const package = await models.SubscriptionPackage.findByPk(id, {
    //   include: [{ model: models.SubscriptionFeature, as: 'features' }],
    // });
    // return package;
    
    // For now, use mock data
    const foundPackage = MOCK_SUBSCRIPTION_PACKAGES.find(pkg => pkg.id === id);
    return foundPackage || null;
  } catch (error) {
    logger.error(`Error fetching subscription package with id ${id}`, { error });
    return null;
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Check authentication
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Only allow Super Admin to access
  if (!session?.user?.role || session.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { id } = req.query;
  
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ 
      success: false, 
      error: 'ID paket langganan tidak valid' 
    });
  }

  // Get the subscription package
  const subscriptionPackage = await getSubscriptionPackageById(id);
  
  if (!subscriptionPackage) {
    return res.status(404).json({ 
      success: false, 
      error: 'Paket langganan tidak ditemukan' 
    });
  }

  switch (req.method) {
    case 'GET':
      return res.status(200).json({ 
        success: true, 
        data: subscriptionPackage 
      });
      
    case 'PUT':
      try {
        const { body } = req;
        
        // Validate required fields
        if (!body.name || !body.price || !body.billingCycle) {
          return res.status(400).json({ 
            success: false, 
            error: 'Nama, harga, dan siklus penagihan wajib diisi' 
          });
        }
        
        // Once the model is created, uncomment this code
        // await models.SubscriptionPackage.update({
        //   name: body.name,
        //   description: body.description,
        //   price: parseFloat(body.price),
        //   billingCycle: body.billingCycle,
        //   isPopular: body.isPopular,
        //   maxUsers: parseInt(body.maxUsers),
        //   maxBranches: parseInt(body.maxBranches),
        //   active: body.active,
        // }, {
        //   where: { id }
        // });
        
        // // Update features
        // if (body.features && Array.isArray(body.features)) {
        //   // Delete existing features first
        //   await models.SubscriptionFeature.destroy({
        //     where: { subscriptionPackageId: id }
        //   });
          
        //   // Create new features
        //   await Promise.all(body.features.map(feature => {
        //     if (feature.included) {
        //       return models.SubscriptionFeature.create({
        //         subscriptionPackageId: id,
        //         moduleId: feature.id,
        //         included: true,
        //       });
        //     }
        //   }));
        // }
        
        // const updatedPackage = await models.SubscriptionPackage.findByPk(id, {
        //   include: [{ model: models.SubscriptionFeature, as: 'features' }],
        // });
        
        return res.status(200).json({ 
          success: true, 
          message: 'Paket langganan berhasil diperbarui',
          // data: updatedPackage 
        });
      } catch (error) {
        logger.error(`Error updating subscription package with id ${id}`, { error });
        return res.status(500).json({ 
          success: false, 
          error: 'Terjadi kesalahan saat memperbarui paket langganan' 
        });
      }
      
    case 'DELETE':
      try {
        // Once the model is created, uncomment this code
        // await models.SubscriptionFeature.destroy({
        //   where: { subscriptionPackageId: id }
        // });
        
        // await models.SubscriptionPackage.destroy({
        //   where: { id }
        // });
        
        return res.status(200).json({ 
          success: true, 
          message: 'Paket langganan berhasil dihapus'
        });
      } catch (error) {
        logger.error(`Error deleting subscription package with id ${id}`, { error });
        return res.status(500).json({ 
          success: false, 
          error: 'Terjadi kesalahan saat menghapus paket langganan' 
        });
      }
      
    default:
      res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
