import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { authenticateUser } from '@/middleware/auth';
import prisma from '@/lib/prismaClient';

/**
 * API endpoint to get branch information
 * GET /api/branch/info
 */
async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return error(res, 'Method Not Allowed', 405);
  }

  try {
    // Authenticate user
    const user = await authenticateUser(req);
    if (!user) {
      return error(res, 'Unauthenticated', 401);
    }

    const { branchId } = req.query;
    const targetBranchId = (branchId as string) || user.branchId;

    try {
      // Try to fetch branch info from database
      const branchInfo = await getBranchInfo(user.tenantId, targetBranchId);
      
      return success(res, {
        success: true,
        branchInfo
      });
    } catch (dbError) {
      console.error('Database error fetching branch info:', dbError);
      // Return mock data for now
      return getMockBranchInfo(user.tenantId, targetBranchId, res);
    }
  } catch (err) {
    console.error('Error in branch info API:', err);
    return error(res, 'Failed to retrieve branch information', 500);
  }
}

/**
 * Retrieve branch information from the database
 */
async function getBranchInfo(tenantId: string, branchId: string) {
  try {
    // In a real implementation, you would query your database to get branch info
    // For example using Prisma:
    /*
    const branch = await prisma.branch.findFirst({
      where: {
        id: branchId,
        tenantId
      }
    });
    return branch;
    */
    
    // For testing, throw an error to trigger the mock response
    throw new Error('Database connection not fully implemented');
  } catch (error) {
    console.error('Error fetching branch info:', error);
    throw error;
  }
}

/**
 * Generate mock branch info for testing
 */
function getMockBranchInfo(tenantId: string, branchId: string, res: NextApiResponse) {
  // Mock branch data based on tenant and branch IDs
  const mockBranches = {
    'tenant-1': {
      'branch-1': { name: 'FARMAX Central', type: 'Apotek & Retail Farmasi', address: 'Jl. Sudirman No. 123' },
      'branch-2': { name: 'FARMAX Selatan', type: 'Apotek & Retail Farmasi', address: 'Jl. Gatot Subroto No. 45' }
    },
    'tenant-2': {
      'branch-1': { name: 'Apotek Sehat', type: 'Apotek & Retail Farmasi', address: 'Jl. Merdeka No. 78' }
    },
    'default': { name: 'FARMAX', type: 'Apotek & Retail Farmasi', address: 'Jl. Utama No. 1' }
  };
  
  // Get branch based on tenant and branch ID, or use default
  const tenantBranches = mockBranches[tenantId] || {};
  const branchInfo = tenantBranches[branchId] || mockBranches.default;
  
  return success(res, {
    success: true,
    branchInfo
  });
}

export default withApiHandler(handler);
