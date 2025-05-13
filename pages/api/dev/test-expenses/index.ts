import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * DEVELOPMENT ONLY - Test endpoint for Expenses API
 * DO NOT USE IN PRODUCTION
 * 
 * This endpoint provides information about available Expenses API test endpoints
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
    message: 'Expenses API test endpoints',
    endpoints: [
      {
        path: '/api/dev/test-expenses/list',
        description: 'Expenses List API - Get list of expenses with optional filters',
        methods: ['GET']
      },
      {
        path: '/api/dev/test-expenses/categories',
        description: 'Expense Categories API - Get and manage expense categories',
        methods: ['GET', 'POST']
      },
      {
        path: '/api/dev/test-expenses/create',
        description: 'Create Expense API - Create a new expense',
        methods: ['POST']
      }
    ],
    note: 'These endpoints are for development testing only and bypass authentication'
  });
}
