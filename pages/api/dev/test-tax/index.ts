import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * DEVELOPMENT ONLY - Test endpoint for Tax API
 * DO NOT USE IN PRODUCTION
 * 
 * This endpoint provides information about available Tax API test endpoints
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only available in development
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({ error: 'Not found' });
  }
  
  // Only allow GET requests
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({
      success: false,
      error: `Method ${req.method} Not Allowed`
    });
  }
  
  // Return information about available test endpoints
  return res.status(200).json({
    success: true,
    message: 'Tax API test endpoints',
    endpoints: [
      {
        path: '/api/dev/test-tax/employees',
        description: 'Tax Employees API - Mock data for employee tax transactions',
        methods: ['GET', 'POST']
      },
      {
        path: '/api/dev/test-tax/payments',
        description: 'Tax Payments API - Mock data for tax payments',
        methods: ['GET', 'POST']
      },
      {
        path: '/api/dev/test-tax/transactions',
        description: 'Tax Transactions API - Mock data for all tax transactions',
        methods: ['GET', 'POST']
      },
      {
        path: '/api/dev/test-tax/summary',
        description: 'Tax Summary API - Mock data for tax summary',
        methods: ['GET']
      }
    ],
    note: 'These endpoints are for development testing only and bypass authentication'
  });
}
