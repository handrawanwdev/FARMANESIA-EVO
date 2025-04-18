import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import prisma from '@/lib/prismaClient';

/**
 * API endpoint to check the status of a cashier's shift
 * GET /api/pos/shifts/status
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

    // Check permissions - allow CASHIER, ADMIN, and MANAGER roles
    if (!isAuthorized(user, ['CASHIER', 'ADMIN', 'MANAGER', 'PHARMACIST'])) {
      return error(res, 'Unauthorized access to shift status', 403);
    }

    // Get query parameters
    const { userId, branchId } = req.query;
    const targetUserId = userId as string || user.id;
    const targetBranchId = branchId as string || user.branchId;

    // In a real implementation, you would query your database to check the active shift
    try {
      // Check for an active shift in the database
      const activeShift = await findActiveShift(targetUserId, targetBranchId);
      
      if (activeShift) {
        return success(res, {
          isActive: true,
          message: 'Active shift found',
          shiftData: activeShift
        });
      } else {
        return success(res, {
          isActive: false,
          message: 'No active shift found',
          shiftData: null
        });
      }
    } catch (dbError) {
      console.error('Database error checking shift status:', dbError);
      // Return mock data for now
      return getMockShiftResponse(targetUserId, res);
    }
  } catch (err) {
    console.error('Error in shift status API:', err);
    return error(res, 'Failed to check shift status', 500);
  }
}

/**
 * Find an active shift for the user in the database
 */
async function findActiveShift(userId: string, branchId: string) {
  try {
    // This is where you would query your database to find an active shift
    // For now, we'll use a mock response
    // In a real implementation, you might use Prisma like this:
    /*
    const shift = await prisma.cashierShift.findFirst({
      where: {
        userId,
        branchId,
        endTime: null,  // No end time means the shift is still active
        status: 'ACTIVE'
      }
    });
    return shift;
    */
    
    // For testing, we'll return null to indicate no active shift
    // Comment this out when you have actual database integration
    return null;
  } catch (error) {
    console.error('Error finding active shift:', error);
    throw error;
  }
}

/**
 * Generate a mock shift response for testing
 */
function getMockShiftResponse(userId: string, res: NextApiResponse) {
  // For testing purposes, return a mock response
  // This should be replaced with actual database queries in production
  
  // Mock data - 25% chance of having an active shift
  const hasActiveShift = Math.random() < 0.25;
  
  if (hasActiveShift) {
    const mockShift = {
      id: `shift-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      startTime: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
      expectedEndTime: new Date(Date.now() + 28800000).toISOString(), // 8 hours from now
      startingCash: 500000,
      status: 'ACTIVE',
      transactions: 23,
      totalSales: 3450000
    };
    
    return success(res, {
      isActive: true,
      message: 'Active shift found',
      shiftData: mockShift
    });
  } else {
    return success(res, {
      isActive: false,
      message: 'No active shift found',
      shiftData: null
    });
  }
}

export default withApiHandler(handler);
