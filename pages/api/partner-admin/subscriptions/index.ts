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

// Dummy data while database integration is completed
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

// Available modules
const AVAILABLE_MODULES = [
  { id: '1', name: 'Manajemen Kasir', description: 'Modul untuk transaksi kasir dan pembayaran' },
  { id: '2', name: 'Manajemen Persediaan', description: 'Modul untuk mengelola stok barang apotek' },
  { id: '3', name: 'Laporan Keuangan Basic', description: 'Laporan keuangan dasar untuk apotek' },
  { id: '4', name: 'Manajemen Karyawan', description: 'Modul untuk mengelola karyawan dan shift' },
  { id: '5', name: 'Modul Pembelian', description: 'Modul untuk manajemen order dan pembelian' },
  { id: '6', name: 'Modul Resep', description: 'Modul untuk mengelola resep dokter' },
  { id: '7', name: 'Analisis Bisnis', description: 'Analisis dan dashboard bisnis advanced' },
  { id: '8', name: 'Integrasi e-Commerce', description: 'Integrasi dengan platform e-commerce' },
  { id: '9', name: 'Manajemen Loyalty Program', description: 'Modul untuk loyalty dan membership' },
  { id: '10', name: 'Sistem Pelaporan BPOM', description: 'Integrasi dengan sistem pelaporan BPOM' },
  { id: '11', name: 'Akuntansi Advanced', description: 'Fitur akuntansi lanjutan dan pajak' },
  { id: '12', name: 'Business Intelligence', description: 'Dashboard dan analitik tingkat lanjut' },
];

// Helper function to get subscription packages from database
async function getSubscriptionPackagesFromDatabase() {
  try {
    // Once the model is created, uncomment this code
    // const subscriptionPackages = await models.SubscriptionPackage.findAll({
    //   include: [{ model: models.SubscriptionFeature, as: 'features' }],
    //   order: [['createdAt', 'DESC']],
    // });
    // return subscriptionPackages;
    
    // For now, return mock data
    return MOCK_SUBSCRIPTION_PACKAGES;
  } catch (error) {
    logger.error('Error fetching subscription packages from database', { error });
    return MOCK_SUBSCRIPTION_PACKAGES; // Fallback to mock data
  }
}

async function getAvailableModulesFromDatabase() {
  try {
    // Once the model is created, uncomment this code
    // const modules = await models.Module.findAll({
    //   order: [['name', 'ASC']],
    // });
    // return modules;
    
    // For now, return mock data
    return AVAILABLE_MODULES;
  } catch (error) {
    logger.error('Error fetching available modules from database', { error });
    return AVAILABLE_MODULES; // Fallback to mock data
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

  switch (req.method) {
    case 'GET':
      try {
        const subscriptionPackages = await getSubscriptionPackagesFromDatabase();
        return res.status(200).json({ 
          success: true, 
          data: subscriptionPackages 
        });
      } catch (error) {
        logger.error('Error in GET /api/partner-admin/subscriptions', { error });
        return res.status(500).json({ 
          success: false, 
          error: 'Terjadi kesalahan saat mengambil data paket langganan' 
        });
      }
      
    case 'POST':
      try {
        const { body } = req;
        
        // Validate required fields
        if (!body.name || !body.price || !body.billingCycle) {
          return res.status(400).json({ 
            success: false, 
            error: 'Nama, harga, dan siklus penagihan wajib diisi' 
          });
        }
        
        // Simulate creating a new subscription package
        // Once the model is created, uncomment this code
        // const newPackage = await models.SubscriptionPackage.create({
        //   name: body.name,
        //   description: body.description || '',
        //   price: parseFloat(body.price),
        //   billingCycle: body.billingCycle,
        //   isPopular: body.isPopular || false,
        //   maxUsers: parseInt(body.maxUsers) || 1,
        //   maxBranches: parseInt(body.maxBranches) || 1,
        //   active: body.active || true,
        //   createdAt: new Date(),
        // });
        
        // // Create features for the package
        // if (body.features && Array.isArray(body.features)) {
        //   await Promise.all(body.features.map(feature => {
        //     if (feature.included) {
        //       return models.SubscriptionFeature.create({
        //         subscriptionPackageId: newPackage.id,
        //         moduleId: feature.id,
        //         included: true,
        //       });
        //     }
        //   }));
        // }
        
        return res.status(201).json({ 
          success: true, 
          message: 'Paket langganan berhasil dibuat',
          // data: newPackage 
        });
      } catch (error) {
        logger.error('Error in POST /api/partner-admin/subscriptions', { error });
        return res.status(500).json({ 
          success: false, 
          error: 'Terjadi kesalahan saat membuat paket langganan' 
        });
      }
      
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
