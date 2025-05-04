import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Bridge handler central para el módulo Finance
 * Siempre usa implementación Sequelize
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Autenticación
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Validación de tenantId
    const tenantId = (session?.user as any)?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }
    
    // Direccionar al endpoint correspondiente en función del método y parámetros
    const { action } = req.query;
    
    if (req.method === 'GET') {
      // Siempre usar implementación Sequelize
      console.log('[Finance API] Usando Sequelize para', action || 'finanzas general');
      
      if (action === 'summary') {
        // Summary endpoint
        const summaryHandler = require('./summary-real-sequelize').default;
        return summaryHandler(req, res);
      } else if (action === 'expenses') {
        // Expenses endpoint
        const expensesHandler = require('./expenses-sequelize').default;
        return expensesHandler(req, res);
      } else if (action === 'income' || action === 'revenue') {
        // Income/revenue endpoint
        const revenueHandler = require('./revenue-sequelize').default;
        return revenueHandler(req, res);
      } else if (action === 'transfers') {
        // Transfers endpoint
        const transfersHandler = require('./transfers-sequelize').default;
        return transfersHandler(req, res);
      } else if (action === 'invoices') {
        // Invoices endpoint
        const invoicesHandler = require('./invoices-sequelize').default;
        return invoicesHandler(req, res);
      }
      
      // Default: summary
      const defaultHandler = require('./summary-real-sequelize').default;
      return defaultHandler(req, res);
    } else {
      return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (err: any) {
    console.error('Error handling finance request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message
    });
  }
}
