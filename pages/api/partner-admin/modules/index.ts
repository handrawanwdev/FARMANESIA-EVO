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

// Dummy data for modules
const MOCK_MODULES = [
  { id: '1', name: 'Manajemen Kasir', description: 'Modul untuk transaksi kasir dan pembayaran', isCore: true, category: 'operation' },
  { id: '2', name: 'Manajemen Persediaan', description: 'Modul untuk mengelola stok barang apotek', isCore: true, category: 'inventory' },
  { id: '3', name: 'Laporan Keuangan Basic', description: 'Laporan keuangan dasar untuk apotek', isCore: true, category: 'finance' },
  { id: '4', name: 'Manajemen Karyawan', description: 'Modul untuk mengelola karyawan dan shift', isCore: false, category: 'hr' },
  { id: '5', name: 'Modul Pembelian', description: 'Modul untuk manajemen order dan pembelian', isCore: false, category: 'purchasing' },
  { id: '6', name: 'Modul Resep', description: 'Modul untuk mengelola resep dokter', isCore: false, category: 'clinical' },
  { id: '7', name: 'Analisis Bisnis', description: 'Analisis dan dashboard bisnis advanced', isCore: false, category: 'analytics' },
  { id: '8', name: 'Integrasi e-Commerce', description: 'Integrasi dengan platform e-commerce', isCore: false, category: 'integration' },
  { id: '9', name: 'Manajemen Loyalty Program', description: 'Modul untuk loyalty dan membership', isCore: false, category: 'marketing' },
  { id: '10', name: 'Sistem Pelaporan BPOM', description: 'Integrasi dengan sistem pelaporan BPOM', isCore: false, category: 'compliance' },
  { id: '11', name: 'Akuntansi Advanced', description: 'Fitur akuntansi lanjutan dan pajak', isCore: false, category: 'finance' },
  { id: '12', name: 'Business Intelligence', description: 'Dashboard dan analitik tingkat lanjut', isCore: false, category: 'analytics' },
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions);
  
  // Check if user is authenticated
  if (!session) {
    return res.status(401).json({ error: 'Unauthenticated' });
  }

  // Only allow Super Admin to access
  if (!session?.user?.role || session.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  switch (req.method) {
    case 'GET':
      return getModules(req, res);
    case 'POST':
      return createModule(req, res);
    default:
      return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function getModules(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Try to fetch modules from database
    let modules;
    
    if (models?.Module) {
      modules = await models.Module.findAll({
        order: [['name', 'ASC']]
      });
      
      logger.info('Modules fetched from database', { count: modules.length });
    } else {
      // Use mock data if database is not available
      modules = MOCK_MODULES;
      logger.info('Using mock modules data');
    }
    
    return res.status(200).json({ modules });
  } catch (error) {
    logger.error('Error fetching modules', { error });
    return res.status(500).json({ 
      error: 'Failed to fetch modules',
      modules: MOCK_MODULES // Return mock data as fallback
    });
  }
}

async function createModule(req: NextApiRequest, res: NextApiResponse) {
  const { name, description, isCore, category } = req.body;
  
  if (!name || !description || isCore === undefined || !category) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    let module;
    
    if (models?.Module) {
      module = await models.Module.create({
        name,
        description,
        isCore,
        category
      });
      
      logger.info('New module created', { moduleId: module.id });
    } else {
      // Return mock response if database is not available
      module = { 
        id: String(MOCK_MODULES.length + 1),
        name, 
        description, 
        isCore, 
        category,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      logger.warn('Created mock module (database not available)');
    }
    
    return res.status(201).json({ module });
  } catch (error) {
    logger.error('Error creating module', { error });
    return res.status(500).json({ error: 'Failed to create module' });
  }
}
