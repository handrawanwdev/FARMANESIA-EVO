import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Bridge handler untuk API Supplier
 * Implementasi dengan Sequelize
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

    // Import function dari Sequelize adapter
    const { 
      getSuppliers, 
      getSupplierById,
      createSupplier,
      updateSupplier,
      deleteSupplier
    } = require('../../../../server/sequelize/adapters/purchasing-adapter');
    
    // Handle berbagai request berdasarkan HTTP method
    if (req.method === 'GET') {
      // Jika ID disediakan, dapatkan supplier berdasarkan ID
      if (id) {
        const supplier = await getSupplierById(id as string, tenantId);
        
        if (!supplier) {
          return res.status(404).json({ error: 'Supplier not found' });
        }
        
        return res.status(200).json({
          supplier,
          success: true,
          adapter: 'sequelize'
        });
      }
      
      // Jika tidak, dapatkan semua suppliers dengan filter
      const suppliers = await getSuppliers(
        tenantId, 
        Number(limit), 
        Number(offset), 
        { 
          search: search as string || undefined,
          status: status as string || undefined
        }
      );
      
      return res.status(200).json({
        ...suppliers,
        success: true,
        adapter: 'sequelize'
      });
    } else if (req.method === 'POST') {
      // Tambahkan tenantId ke data supplier
      const supplierData = {
        ...req.body,
        tenantId
      };
      
      // Buat supplier baru
      const supplier = await createSupplier(supplierData);
      
      return res.status(201).json({
        supplier,
        success: true,
        adapter: 'sequelize'
      });
    } else if (req.method === 'PUT') {
      // Update supplier yang ada
      if (!id) {
        return res.status(400).json({ error: 'Supplier ID is required' });
      }
      
      const updateData = req.body;
      
      const supplier = await updateSupplier(id as string, updateData, tenantId);
      
      return res.status(200).json({
        supplier,
        success: true,
        adapter: 'sequelize'
      });
    } else if (req.method === 'DELETE') {
      // Hapus supplier
      if (!id) {
        return res.status(400).json({ error: 'Supplier ID is required' });
      }
      
      await deleteSupplier(id as string, tenantId);
      
      return res.status(200).json({
        message: 'Supplier deleted successfully',
        success: true,
        adapter: 'sequelize'
      });
    } else {
      return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (err: any) {
    console.error('Error handling suppliers request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false
    });
  }
}
