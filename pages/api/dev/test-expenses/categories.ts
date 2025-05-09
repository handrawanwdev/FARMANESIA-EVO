import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * DEVELOPMENT ONLY - Test endpoint for Expenses Categories API
 * DO NOT USE IN PRODUCTION
 * 
 * This endpoint provides mock expense categories data for testing
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only available in development
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({ error: 'Not found' });
  }
  
  try {
    console.log(`[DEV TEST] ${req.method} request to test-expenses/categories`);
    
    // Handle based on HTTP method
    switch (req.method) {
      case 'GET':
        return res.status(200).json({
          success: true,
          data: getMockCategories(),
          isFromMock: true,
          message: 'Test mock expense categories data'
        });
      
      case 'POST':
        const newCategory = {
          id: `cat_${Date.now().toString().slice(-5)}`,
          ...req.body,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        return res.status(201).json({
          success: true,
          data: newCategory,
          isFromMock: true,
          message: 'Expense category created successfully'
        });
      
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    console.error(`[DEV TEST] Error in test endpoint: ${error.message}`, error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      details: error.message
    });
  }
}

/**
 * Get mock categories
 */
function getMockCategories() {
  return [
    { 
      id: 'cat_supplies', 
      name: 'Persediaan & Inventori', 
      description: 'Pembelian obat, alat medis, dan perlengkapan klinik',
      isGlobal: true,
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z'
    },
    { 
      id: 'cat_utilities', 
      name: 'Utilitas', 
      description: 'Listrik, air, internet, telepon',
      isGlobal: true,
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z'
    },
    { 
      id: 'cat_rent', 
      name: 'Sewa & Aset', 
      description: 'Sewa gedung, peralatan, dan pemeliharaan aset',
      isGlobal: true,
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z'
    },
    { 
      id: 'cat_salary', 
      name: 'Gaji & Bonus', 
      description: 'Gaji karyawan, bonus, tunjangan',
      isGlobal: true,
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z'
    },
    { 
      id: 'cat_taxes', 
      name: 'Pajak & Perizinan', 
      description: 'Pajak, biaya perizinan, dan legal',
      isGlobal: true,
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z'
    },
    { 
      id: 'cat_marketing', 
      name: 'Marketing', 
      description: 'Iklan, promosi, dan kegiatan marketing',
      isGlobal: true,
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z'
    },
    { 
      id: 'cat_services', 
      name: 'Jasa Profesional', 
      description: 'Konsultan, akuntan, dan jasa profesional lainnya',
      isGlobal: true,
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z'
    },
    { 
      id: 'cat_others', 
      name: 'Lainnya', 
      description: 'Pengeluaran lain yang tidak masuk kategori di atas',
      isGlobal: true,
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z'
    },
    {
      id: 'cat_custom_123',
      name: 'Transportasi',
      description: 'Biaya transportasi dan perjalanan',
      isGlobal: false,
      tenantId: 'default-tenant',
      createdAt: '2025-04-15T08:30:00.000Z',
      updatedAt: '2025-04-15T08:30:00.000Z'
    }
  ];
}
