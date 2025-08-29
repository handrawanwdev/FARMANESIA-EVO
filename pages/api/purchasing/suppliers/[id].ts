import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]';
import { 
  getSupplierById 
} from '../../../../server/sequelize/adapters/purchasing-adapter';
import logger from '../../../../lib/logger';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    
    if (!session?.user?.id) {
      return res.status(401).json({ 
        success: false, 
        error: 'Unauthorized' 
      });
    }

    const tenantId = session.user.tenant_id;
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Supplier ID is required'
      });
    }

    switch (req.method) {
      case 'GET':
        return await handleGetSupplier(req, res, tenantId, id);
      
      default:
        return res.status(405).json({ 
          success: false, 
          error: 'Method not allowed' 
        });
    }
  } catch (error) {
    logger.error('Supplier API error:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
}

async function handleGetSupplier(req: NextApiRequest, res: NextApiResponse, tenantId: string, supplierId: string) {
  try {
    const supplier = await getSupplierById(tenantId, supplierId);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        error: 'Supplier not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: supplier,
      message: 'Supplier retrieved successfully'
    });
  } catch (error) {
    logger.error('Error getting supplier:', error);
    
    // Mock response for development
    const mockSupplier = {
      id: supplierId,
      supplier_code: `SUP-${supplierId.slice(-6)}`,
      name: 'PT Kimia Farma',
      company_name: 'PT Kimia Farma Tbk',
      contact_person: 'John Doe',
      email: 'contact@kimiafarma.co.id',
      phone: '021-1234567',
      mobile: '08123456789',
      address: 'Jl. Veteran No. 9, Jakarta Pusat',
      city: 'Jakarta',
      state: 'DKI Jakarta',
      postal_code: '10110',
      country: 'Indonesia',
      tax_id: '01.000.000.1-017.000',
      bank_name: 'Bank Mandiri',
      bank_account_number: '1234567890',
      bank_account_name: 'PT Kimia Farma Tbk',
      payment_terms: 'Net 30',
      credit_limit: 50000000,
      currency: 'IDR',
      lead_time_days: 7,
      minimum_order_amount: 1000000,
      discount_percentage: 5,
      status: 'active',
      rating: 4.5,
      notes: 'Supplier utama untuk obat-obatan',
      total_orders: 25,
      total_amount: 125000000,
      last_order_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      contacts: [
        {
          id: '1',
          name: 'John Doe',
          title: 'Sales Manager',
          department: 'Sales',
          email: 'john.doe@kimiafarma.co.id',
          phone: '021-1234567',
          mobile: '08123456789',
          is_primary: true,
          is_active: true
        }
      ],
      supplierProducts: [
        {
          id: '1',
          product: {
            id: '1',
            name: 'Paracetamol 500mg',
            code: 'MED-001'
          },
          supplier_product_code: 'KF-PAR-500',
          unit_cost: 500,
          currency: 'IDR',
          minimum_order_quantity: 100,
          lead_time_days: 5,
          is_preferred: true,
          is_active: true
        }
      ],
      creator: {
        id: '1',
        name: 'Admin User',
        email: 'admin@farmanesia.com'
      }
    };

    return res.status(200).json({
      success: true,
      data: mockSupplier,
      message: 'Supplier retrieved successfully (mock data)',
      isMock: true
    });
  }
}
