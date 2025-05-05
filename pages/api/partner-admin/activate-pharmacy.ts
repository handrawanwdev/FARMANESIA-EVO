import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { activatePartnerPharmacy } from '@/services/partnerActivationService';
import { logger } from '@/server/monitoring';
import { handleApiError } from '@/utils/errorHandler';

/**
 * API endpoint to activate a partner pharmacy
 * This endpoint handles the pharmacy activation process
 * It creates a new partner cluster with appropriate services based on subscription
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const serviceLogger = logger.child({ service: 'partner-admin-api' });

  try {
    // Check if method is POST
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method Not Allowed' });
    }

    // Check authentication and permissions
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return res.status(401).json({ error: 'Unauthorized - Only admins can activate partner pharmacies' });
    }

    // Extract partner data from request body
    const { 
      partnerId, 
      name, 
      subscriptionPlan, 
      modules 
    } = req.body;

    if (!partnerId || !subscriptionPlan) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Log activation attempt
    serviceLogger.info(`Activating pharmacy partner: ${name}`, {
      partnerId,
      subscriptionPlan,
      requestId: req.headers['x-request-id']
    });

    // Process activation
    const result = await activatePartnerPharmacy({
      partnerId,
      name,
      subscriptionPlan,
      modules: modules || [], // Custom modules if specified, otherwise default for subscription
    });

    // Return success response
    return res.status(200).json({
      success: true,
      message: 'Partner pharmacy activated successfully',
      data: {
        partnerId: result.partnerId,
        clusterId: result.clusterId,
        activatedModules: result.modules,
        dashboardUrl: result.dashboardUrl
      }
    });
  } catch (error) {
    return handleApiError(error, res, serviceLogger);
  }
}
