import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Bridge handler untuk API Supplier
 * Mengalihkan request ke implementasi Prisma atau Sequelize berdasarkan flag USE_SEQUELIZE
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const tenantId = (session?.user as any)?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }

    // Parameter untuk pagination dan filtering
    const { 
      limit = 100, 
      offset = 0, 
      search = '', 
      status = '',
      id = '' 
    } = req.query;

    // Cek penggunaan Sequelize
    const useSequelize = process.env.USE_SEQUELIZE === 'true';
    
    if (useSequelize) {
      // Arahkan ke implementasi Sequelize
      console.log('[Suppliers API] Menggunakan Sequelize Adapter');
      
      const { getSuppliers, getSupplierById } = require('../../../../server/sequelize/adapters/purchasing-adapter');
      
      // Jika ID disediakan, dapatkan supplier berdasarkan ID
      if (id) {
        const supplier = await getSupplierById(id, tenantId);
        
        return res.status(200).json({
          supplier,
          success: true,
          adapter: 'sequelize'
        });
      }
      
      // Jika tidak, dapatkan semua supplier dengan filter
      const suppliers = await getSuppliers(
        tenantId, 
        Number(limit), 
        Number(offset), 
        { 
          search: search as string, 
          status: status as string 
        }
      );
      
      return res.status(200).json({
        suppliers,
        success: true,
        adapter: 'sequelize',
        total: suppliers.length,
        pagination: {
          limit: Number(limit),
          offset: Number(offset),
          hasMore: suppliers.length === Number(limit)
        }
      });
    } else {
      // Arahkan ke implementasi Prisma (default)
      console.log('[Suppliers API] Menggunakan Prisma');
      const prismaHandler = require('../suppliers').default;
      return prismaHandler(req, res);
    }
  } catch (err: any) {
    console.error('Error handling suppliers request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false,
      suppliers: []
    });
  }
}
