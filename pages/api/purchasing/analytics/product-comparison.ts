import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]';
import createLoggerFactory from '../../../../lib/logger-factory';

const logger = createLoggerFactory().child({ module: 'purchasing-product-comparison-api' });

// Mock data for product comparison
const mockProductComparison = [
  {
    product_id: "prod001",
    product_name: "Paracetamol 500mg",
    generic_name: "Paracetamol",
    category: "Analgesik",
    suppliers: [
      {
        supplier_id: "sup001",
        supplier_name: "PT Kimia Farma",
        current_price: 1180,
        previous_price: 1200,
        price_change: -1.67,
        last_updated: "2025-03-05T00:00:00.000Z",
        minimum_order_qty: 100,
        lead_time_days: 3,
        availability_status: "available",
        quality_rating: 4.7,
        delivery_performance: 92.0
      },
      {
        supplier_id: "sup002",
        supplier_name: "PT Phapros",
        current_price: 1250,
        previous_price: 1250,
        price_change: 0,
        last_updated: "2025-02-15T00:00:00.000Z",
        minimum_order_qty: 50,
        lead_time_days: 5,
        availability_status: "available",
        quality_rating: 4.5,
        delivery_performance: 89.0
      },
      {
        supplier_id: "sup004",
        supplier_name: "PT Dexa Medica",
        current_price: 1220,
        previous_price: 1190,
        price_change: 2.52,
        last_updated: "2025-02-22T00:00:00.000Z",
        minimum_order_qty: 75,
        lead_time_days: 4,
        availability_status: "limited",
        quality_rating: 4.6,
        delivery_performance: 85.0
      }
    ]
  },
  {
    product_id: "prod002",
    product_name: "Amoxicillin 500mg",
    generic_name: "Amoxicillin",
    category: "Antibiotik",
    suppliers: [
      {
        supplier_id: "sup002",
        supplier_name: "PT Phapros",
        current_price: 2450,
        previous_price: 2450,
        price_change: 0,
        last_updated: "2025-02-10T00:00:00.000Z",
        minimum_order_qty: 30,
        lead_time_days: 5,
        availability_status: "available",
        quality_rating: 4.5,
        delivery_performance: 89.0
      },
      {
        supplier_id: "sup003",
        supplier_name: "PT Kalbe Farma",
        current_price: 2550,
        previous_price: 2500,
        price_change: 2.0,
        last_updated: "2025-03-15T00:00:00.000Z",
        minimum_order_qty: 25,
        lead_time_days: 2,
        availability_status: "available",
        quality_rating: 4.8,
        delivery_performance: 95.0
      },
      {
        supplier_id: "sup005",
        supplier_name: "PT Sanbe Farma",
        current_price: 2400,
        previous_price: 2380,
        price_change: 0.84,
        last_updated: "2025-03-01T00:00:00.000Z",
        minimum_order_qty: 40,
        lead_time_days: 3,
        availability_status: "available",
        quality_rating: 4.6,
        delivery_performance: 91.0
      }
    ]
  },
  {
    product_id: "prod003",
    product_name: "Omeprazole 20mg",
    generic_name: "Omeprazole",
    category: "Antasida",
    suppliers: [
      {
        supplier_id: "sup001",
        supplier_name: "PT Kimia Farma",
        current_price: 3250,
        previous_price: 3200,
        price_change: 1.56,
        last_updated: "2025-03-20T00:00:00.000Z",
        minimum_order_qty: 20,
        lead_time_days: 3,
        availability_status: "available",
        quality_rating: 4.7,
        delivery_performance: 92.0
      },
      {
        supplier_id: "sup004",
        supplier_name: "PT Dexa Medica",
        current_price: 3150,
        previous_price: 3200,
        price_change: -1.56,
        last_updated: "2025-02-25T00:00:00.000Z",
        minimum_order_qty: 15,
        lead_time_days: 4,
        availability_status: "available",
        quality_rating: 4.6,
        delivery_performance: 85.0
      },
      {
        supplier_id: "sup005",
        supplier_name: "PT Sanbe Farma",
        current_price: 3300,
        previous_price: 3300,
        price_change: 0,
        last_updated: "2025-02-18T00:00:00.000Z",
        minimum_order_qty: 25,
        lead_time_days: 3,
        availability_status: "available",
        quality_rating: 4.6,
        delivery_performance: 91.0
      }
    ]
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const childLogger = logger.child({ method: req.method, url: req.url });
  
  try {
    // Authentication check
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
      });
    }

    const { method } = req;
    const tenantId = req.headers['x-tenant-id'] as string || 'default';

    childLogger.info('Processing product comparison request', { method, tenantId });

    if (method === 'GET') {
      const { productId, search, category, minSuppliers = 2 } = req.query;
      
      try {
        // Try to get data from database using adapter
        const { getProductComparison } = require('../../../../server/sequelize/adapters/purchasing-adapter');
        
        // Set timeout for database operations
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Database operation timeout')), 10000);
        });

        const dbPromise = getProductComparison(
          tenantId,
          typeof productId === 'string' ? productId : undefined
        );

        const comparison = await Promise.race([dbPromise, timeoutPromise]);
        
        if (comparison && (Array.isArray(comparison) ? comparison.length > 0 : true)) {
          let filteredData = Array.isArray(comparison) ? comparison : [comparison];
          
          // Apply filters
          if (search && typeof search === 'string') {
            filteredData = filteredData.filter(item => 
              item.product_name.toLowerCase().includes(search.toLowerCase()) ||
              item.generic_name?.toLowerCase().includes(search.toLowerCase())
            );
          }
          
          if (category && typeof category === 'string') {
            filteredData = filteredData.filter(item => 
              item.category?.toLowerCase() === category.toLowerCase()
            );
          }
          
          // Filter by minimum suppliers
          const minSuppliersNum = parseInt(minSuppliers as string) || 2;
          filteredData = filteredData.filter(item => 
            Array.isArray(item.suppliers) && item.suppliers.length >= minSuppliersNum
          );

          childLogger.info('Product comparison data retrieved from database', { 
            count: filteredData.length,
            hasFilters: !!(search || category)
          });

          return res.status(200).json({
            success: true,
            data: filteredData,
            meta: {
              total: filteredData.length,
              filters: { search, category, minSuppliers: minSuppliersNum },
              source: 'database'
            }
          });
        }
      } catch (error: any) {
        childLogger.warn('Database query failed, using mock data', { error: error.message });
      }

      // Fallback to mock data
      let filteredMockData = [...mockProductComparison];
      
      // Apply filters to mock data
      if (productId && typeof productId === 'string') {
        filteredMockData = filteredMockData.filter(item => item.product_id === productId);
      }
      
      if (search && typeof search === 'string') {
        filteredMockData = filteredMockData.filter(item => 
          item.product_name.toLowerCase().includes(search.toLowerCase()) ||
          item.generic_name.toLowerCase().includes(search.toLowerCase())
        );
      }
      
      if (category && typeof category === 'string') {
        filteredMockData = filteredMockData.filter(item => 
          item.category.toLowerCase() === category.toLowerCase()
        );
      }
      
      // Filter by minimum suppliers
      const minSuppliersNum = parseInt(minSuppliers as string) || 2;
      filteredMockData = filteredMockData.filter(item => 
        item.suppliers.length >= minSuppliersNum
      );

      childLogger.info('Product comparison data retrieved from mock', { 
        count: filteredMockData.length,
        hasFilters: !!(search || category || productId)
      });

      return res.status(200).json({
        success: true,
        data: filteredMockData,
        meta: {
          total: filteredMockData.length,
          filters: { search, category, minSuppliers: minSuppliersNum },
          source: 'mock'
        },
        isMock: true
      });
    }

    // Method not allowed
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ 
      success: false, 
      message: `Method ${method} not allowed` 
    });

  } catch (error: any) {
    childLogger.error('Product comparison API error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
