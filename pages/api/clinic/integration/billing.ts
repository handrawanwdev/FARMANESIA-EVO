import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import logger from '@/server/monitoring/logger';
import { getClinicBillingData, mockBillingData } from '@/server/sequelize/adapters/clinic-billing-adapter';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  isFromMock?: boolean;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<any>>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      success: false,
      error: 'Method not allowed',
      isFromMock: false
    });
  }

  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    
    // Only skip authentication in development
    if (!session?.user && process.env.NODE_ENV === 'production') {
      logger.warn('Unauthorized access attempt to clinic billing API');
      return res.status(401).json({ 
        success: false, 
        error: 'Unauthorized',
        isFromMock: false
      });
    }

    const tenantId = session?.user?.tenantId || 'default-tenant';
    
    try {
      logger.info(`Fetching billing data for clinic integration (tenant: ${tenantId})`);
      
      // Get data from database using Sequelize adapter
      const billingData = await getClinicBillingData(tenantId);
      
      return res.status(200).json({
        success: true,
        ...billingData,
        isFromMock: false
      });
      
    } catch (dbError) {
      logger.error('Error fetching billing data from database', { 
        error: dbError,
        tenantId
      });
      
      // Fallback to mock data if database is not available
      logger.warn('Falling back to mock billing data');
      return res.status(200).json({
        success: true,
        ...mockBillingData,
        isFromMock: true
      });
    }
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error('Error in clinic billing integration API', { 
      error: errorMessage,
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error',
      message: errorMessage,
      isFromMock: false
    });
  }
}
