import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { partnerActivationService } from '../../../services/partnerActivationService';
import db from '../../../models';
import { logger } from '@/server/monitoring';

// Konfigurasi logger untuk API
const apiLogger = logger.child({ service: 'api-activate-modules' });

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Check if user is authenticated
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  // Verify the user has admin role
  const userRole = session?.user?.role;
  if (userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }
  
  // Handle POST request to activate modules for a partner
  if (req.method === 'POST') {
    try {
      const { partnerId, modules, customizations, subscriptionPackage } = req.body;
      
      if (!partnerId || !modules || !subscriptionPackage) {
        return res.status(400).json({ message: 'Missing required fields' });
      }
      
      // Verifikasi partner exists menggunakan Sequelize
      const partner = await db.Partner.findByPk(partnerId);
      if (!partner) {
        return res.status(404).json({ message: `Partner with ID ${partnerId} not found` });
      }
      
      const result = await partnerActivationService.activateModules(
        partnerId,
        subscriptionPackage,
        modules,
        customizations || []
      );
      
      return res.status(200).json(result);
    } catch (error) {
      apiLogger.error('Error activating modules:', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      
      return res.status(500).json({ 
        message: 'Error activating modules', 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }
  
  // Handle GET request to get enabled modules for a partner
  if (req.method === 'GET') {
    try {
      const { partnerId } = req.query;
      
      if (!partnerId || typeof partnerId !== 'string') {
        return res.status(400).json({ message: 'Missing or invalid partnerId' });
      }
      
      // Verifikasi partner exists menggunakan Sequelize
      const partner = await db.Partner.findByPk(partnerId);
      if (!partner) {
        return res.status(404).json({ message: `Partner with ID ${partnerId} not found` });
      }
      
      const enabledModules = await partnerActivationService.getEnabledModules(partnerId);
      
      return res.status(200).json({ modules: enabledModules });
    } catch (error) {
      apiLogger.error('Error getting enabled modules:', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      
      return res.status(500).json({ 
        message: 'Error getting enabled modules', 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}
