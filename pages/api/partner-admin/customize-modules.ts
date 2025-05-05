import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import { partnerActivationService } from '@/services/partnerActivationService';
import db from '@/models';
import { logger } from '@/server/monitoring';

// Konfigurasi logger untuk API
const apiLogger = logger.child({ service: 'api-customize-modules' });

/**
 * API endpoint to customize modules for a partner
 * 
 * @param req - Next.js API request
 * @param res - Next.js API response
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      message: 'Method not allowed' 
    });
  }

  try {
    // Get session for authentication
    const session = await getSession({ req });
    
    // Check if user is authenticated
    if (!session || !session.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized access' 
      });
    }
    
    // Check if user has admin permission
    if (!(session.user.role === 'ADMIN' || session.user.role === 'SUPER_ADMIN')) {
      return res.status(403).json({ 
        success: false, 
        message: 'Insufficient permissions' 
      });
    }
    
    // Get request body
    const { partnerId, customizations } = req.body;
    
    // Validate required fields
    if (!partnerId || !customizations) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields: partnerId, customizations' 
      });
    }
    
    // Check if partner exists using Sequelize
    const partner = await db.Partner.findByPk(partnerId, {
      include: [{
        model: db.Subscription,
        as: 'subscription'
      }]
    });
    
    if (!partner) {
      return res.status(404).json({ 
        success: false, 
        message: `Partner with ID ${partnerId} not found` 
      });
    }
    
    // Format customizations for service
    const formattedCustomizations = Object.entries(customizations).map(([id, value]) => ({
      id,
      value: value as string
    }));
    
    // Call service to customize modules
    await partnerActivationService.customizePartner(
      partnerId,
      formattedCustomizations
    );
    
    // Return success response
    return res.status(200).json({
      success: true,
      message: 'Partner customizations updated successfully',
      data: {
        partnerId,
        customizations: formattedCustomizations
      }
    });
    
  } catch (error: unknown) {
    // Log error
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    apiLogger.error('Error customizing modules', { 
      error: errorMessage, 
      stack: errorStack 
    });
    
    // Return error response
    return res.status(500).json({ 
      success: false, 
      message: 'Error customizing modules', 
      error: errorMessage 
    });
  }
}
