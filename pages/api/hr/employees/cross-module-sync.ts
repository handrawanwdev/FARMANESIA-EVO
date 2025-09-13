import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import crossModuleIntegrationService from '../../../../services/hr/cross-module-integration';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Check authentication
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Check admin role
  if (session.user?.role !== 'ADMIN' && session.user?.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Forbidden - Admin access required' });
  }

  if (req.method === 'POST') {
    const { employeeId, action, module } = req.body;

    if (!employeeId || !action) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing employeeId or action' 
      });
    }

    try {
      let result;

      switch (action) {
        case 'sync_all':
          result = await crossModuleIntegrationService.updateEmployeeInAllModules(employeeId, req.body.updateData);
          break;

        case 'sync_pos':
          result = await crossModuleIntegrationService.syncEmployeeWithPOS(employeeId);
          break;

        case 'sync_finance':
          result = await crossModuleIntegrationService.syncEmployeeWithFinance(employeeId);
          break;

        case 'sync_inventory':
          result = await crossModuleIntegrationService.syncEmployeeWithInventory(employeeId);
          break;

        case 'get_usage':
          result = await crossModuleIntegrationService.getEmployeeModuleUsage(employeeId);
          break;

        default:
          return res.status(400).json({
            success: false,
            error: 'Invalid action. Supported actions: sync_all, sync_pos, sync_finance, sync_inventory, get_usage'
          });
      }

      return res.status(200).json({
        success: true,
        data: result,
        message: `Employee ${action} completed successfully`
      });

    } catch (error: any) {
      console.error('Cross-module sync error:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  }

  if (req.method === 'GET') {
    const { employeeId } = req.query;

    if (!employeeId) {
      return res.status(400).json({
        success: false,
        error: 'Missing employeeId parameter'
      });
    }

    try {
      const usage = await crossModuleIntegrationService.getEmployeeModuleUsage(employeeId as string);
      
      return res.status(200).json({
        success: true,
        data: usage
      });
    } catch (error: any) {
      console.error('Module usage query error:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
