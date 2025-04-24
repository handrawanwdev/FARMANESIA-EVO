import { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser } from '@/lib/auth';
import { ApiContext } from '@/types/api';
import { PromoStatistics } from '@/modules/pos/services/pos-api-service';

// Mocked statistics data for development (would come from database in production)
const mockStatistics: PromoStatistics = {
  totalDiscountAmount: 12500000,
  totalDiscountCount: 1567,
  popularVoucher: {
    code: 'WEEKEND10',
    usageCount: 498
  },
  conversionRate: 27.5,
  topProductCategory: 'obat-generik'
};

// Helper function for API responses
function success(res: NextApiResponse, data: any) {
  return res.status(200).json({ success: true, data });
}

function error(res: NextApiResponse, message: string, statusCode: number = 400) {
  return res.status(statusCode).json({ success: false, message });
}

// Main API handler
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Optional: Apply authentication here if required
    // const context = await authenticateUser(req);
    // if (!context.authenticated) {
    //   return error(res, 'Authentication required', 401);
    // }

    // For now, skip auth check in development
    const context = { authenticated: true, user: { id: 'dev-user', role: 'admin' } };

    if (req.method === 'GET') {
      return getStatistics(context, req, res);
    }

    return error(res, `Method ${req.method} not allowed`, 405);
  } catch (err: any) {
    console.error('Promotion Statistics API error:', err);
    return error(res, err.message || 'Internal server error', 500);
  }
}

// Get promotion and discount statistics
async function getStatistics(context: ApiContext, req: NextApiRequest, res: NextApiResponse) {
  // In a real implementation, this would query the database for actual statistics
  // For this demo, we'll return the mock data
  
  // Optional: You could add dynamic date range filtering here
  const { startDate, endDate } = req.query;
  
  // Apply any tenant filtering if needed
  const tenantId = req.query.tenantId as string || 'default-tenant';
  
  // Return the mock statistics
  return success(res, mockStatistics);
}
