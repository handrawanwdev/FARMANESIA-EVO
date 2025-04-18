import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../middleware/auth';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';

// Sample shifts data with red-orange theme status colors (used as fallback when database is unavailable)
const mockShifts = [
  {
    id: 'SH001',
    userId: 'U001',
    userName: 'Kasir 01',
    userRole: 'CASHIER',
    branchId: 'BR-001',
    branchName: 'Apotek Pusat - Jakarta',
    startTime: '2025-04-18T08:00:00',
    endTime: '2025-04-18T16:00:00',
    status: 'active',
    statusColor: '#ef4444', // Red for active shifts
    notes: 'Shift pagi',
    createdBy: 'manager@farmanesia.com',
    createdAt: '2025-04-15T14:30:00'
  },
  {
    id: 'SH002',
    userId: 'U002',
    userName: 'Admin Gudang',
    userRole: 'STAFF',
    branchId: 'BR-001',
    branchName: 'Apotek Pusat - Jakarta',
    startTime: '2025-04-18T16:00:00',
    endTime: '2025-04-19T00:00:00',
    status: 'scheduled',
    statusColor: '#f97316', // Orange for scheduled shifts
    notes: 'Shift sore',
    createdBy: 'manager@farmanesia.com',
    createdAt: '2025-04-15T14:30:00'
  },
  {
    id: 'SH003',
    userId: 'U003',
    userName: 'Kasir 02',
    userRole: 'CASHIER',
    branchId: 'BR-002',
    branchName: 'Apotek Cabang - Bandung',
    startTime: '2025-04-18T08:00:00',
    endTime: '2025-04-18T16:00:00',
    status: 'active',
    statusColor: '#ef4444', // Red for active shifts
    notes: 'Shift pagi',
    createdBy: 'manager@farmanesia.com',
    createdAt: '2025-04-15T14:30:00'
  },
  {
    id: 'SH004',
    userId: 'U001',
    userName: 'Kasir 01',
    userRole: 'CASHIER',
    branchId: 'BR-001',
    branchName: 'Apotek Pusat - Jakarta',
    startTime: '2025-04-19T08:00:00',
    endTime: '2025-04-19T16:00:00',
    status: 'scheduled',
    statusColor: '#f97316', // Orange for scheduled shifts
    notes: 'Shift pagi',
    createdBy: 'manager@farmanesia.com',
    createdAt: '2025-04-15T14:30:00'
  },
  {
    id: 'SH005',
    userId: 'U004',
    userName: 'Apoteker',
    userRole: 'PHARMACIST',
    branchId: 'BR-001',
    branchName: 'Apotek Pusat - Jakarta',
    startTime: '2025-04-17T08:00:00',
    endTime: '2025-04-17T16:00:00',
    status: 'completed',
    statusColor: '#a1a1aa', // Gray for completed shifts
    notes: 'Shift pagi',
    createdBy: 'manager@farmanesia.com',
    createdAt: '2025-04-15T14:30:00'
  }
];

async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  // Authenticate user
  const user = await authenticateUser(req, res);
  
  // Check if user has permissions to access shifts data
  if (!isAuthorized(user, ['ADMIN', 'MANAGER'])) {
    throw new ApiError(403, 'Unauthorized access to shifts data', 'PERMISSION_ERROR');
  }
  
  // Handle GET request to fetch shifts
  if (req.method === 'GET') {
    // Parse query parameters with validation
    const params = parseQueryParams<{
      page: number;
      limit: number;
      userId: string;
      status: string;
      branchId: string;
      date: string;
      active: boolean;
    }>(req, {
      page: { type: 'number', default: 1 },
      limit: { type: 'number', default: 10 },
      userId: { type: 'string' },
      status: { type: 'string' },
      branchId: { type: 'string' },
      date: { type: 'string' },
      active: { type: 'boolean' }
    });
    
    try {
      // Get shifts from database with filters
      const shiftsData = await getShifts(context, params);
      return success(res, shiftsData);
    } catch (dbError) {
      console.error('Database error fetching shifts:', dbError);
      
      // Fall back to mock data when database is unavailable
      console.warn('Falling back to mock shifts data');
      
      // Filter shifts based on query parameters
      let filteredShifts = [...mockShifts];
      
      if (params.userId) {
        filteredShifts = filteredShifts.filter(shift => shift.userId === params.userId);
      }
      
      if (params.status) {
        filteredShifts = filteredShifts.filter(shift => shift.status === params.status);
      }
      
      if (params.branchId) {
        filteredShifts = filteredShifts.filter(shift => shift.branchId === params.branchId);
      }
      
      if (params.date) {
        // Filter shifts on the specified date (YYYY-MM-DD)
        filteredShifts = filteredShifts.filter(shift => {
          const shiftDate = new Date(shift.startTime).toISOString().split('T')[0];
          return shiftDate === params.date;
        });
      }
      
      // Filter for active shifts if requested
      if (params.active) {
        const now = new Date().toISOString();
        filteredShifts = filteredShifts.filter(shift => {
          return shift.status === 'active' && 
                shift.startTime <= now && 
                (!shift.endTime || shift.endTime > now);
        });
      }
      
      // Sort shifts by start time (most recent first)
      filteredShifts.sort((a, b) => {
        return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
      });
      
      // Pagination
      const startIndex = (params.page - 1) * params.limit;
      const endIndex = params.page * params.limit;
      const paginatedShifts = filteredShifts.slice(startIndex, endIndex);
      
      // Return response with fallback warning header
      res.setHeader('X-Data-Source', 'fallback');
      return success(res, {
        shifts: paginatedShifts,
        pagination: {
          total: filteredShifts.length,
          page: params.page,
          limit: params.limit,
          totalPages: Math.ceil(filteredShifts.length / params.limit)
        },
        isFallback: true
      });
    }
  }
  
  // Handle POST request to create/update shift
  else if (req.method === 'POST') {
    // Create a new shift
    const newShift = req.body;
    
    // Validate required fields
    const requiredFields = ['userId', 'userName', 'branchId', 'branchName', 'startTime'];
    const missingFields = requiredFields.filter(field => !newShift[field]);
    
    if (missingFields.length > 0) {
      throw new ApiError(
        400, 
        `Missing required fields: ${missingFields.join(', ')}`,
        'VALIDATION_ERROR'
      );
    }
    
    try {
      // Create shift in database
      const shift = await createShift(context, newShift);
      return success(res, shift, 201);
    } catch (dbError) {
      console.error('Database error creating shift:', dbError);
      
      // Fallback for offline mode - create a mock shift
      console.warn('Falling back to mock shift creation');
      
      // Set color based on status - maintaining the red-orange color scheme
      let statusColor = '#f97316'; // Default to orange (scheduled)
      if (newShift.status === 'active') {
        statusColor = '#ef4444'; // Red for active
      } else if (newShift.status === 'completed') {
        statusColor = '#a86f3e'; // Brown-orange for completed (maintaining color scheme)
      } else if (newShift.status === 'cancelled') {
        statusColor = '#fb923c'; // Light orange for cancelled (maintaining color scheme)
      }
      
      // Generate a unique shift ID
      const shiftId = `SH${String(mockShifts.length + 1).padStart(3, '0')}`;
      
      // Create new shift object with default values
      const shift = {
        id: shiftId,
        status: newShift.status || 'scheduled',
        statusColor,
        createdAt: new Date().toISOString(),
        ...newShift
      };
      
      // Add to mock shifts array
      mockShifts.push(shift);
      
      // Return response with fallback warning header
      res.setHeader('X-Data-Source', 'fallback');
      return success(res, { ...shift, isFallback: true }, 201);
    }
  }
  
  // Method not allowed
  else {
    throw new ApiError(405, 'Method not allowed', 'METHOD_NOT_ALLOWED');
  }
}

/**
 * Fetch shifts from database with filtering and pagination
 */
async function getShifts(context: ApiContext, params: any) {
  const { page, limit, userId, status, branchId, date, active } = params;
  
  // Create base query
  const query = context.db.query<any>(
    'shifts',
    (q) => {
      let query = q.select('*');
      
      // Apply userId filter if provided
      if (userId) {
        query = query.eq('user_id', userId);
      }
      
      // Apply status filter if provided
      if (status) {
        query = query.eq('status', status);
      }
      
      // Apply branchId filter if provided
      if (branchId) {
        query = query.eq('branch_id', branchId);
      }
      
      // Apply date filter if provided
      if (date) {
        // Filter shifts that start on the given date
        query = query.gte('start_time', `${date}T00:00:00`)
                     .lt('start_time', `${date}T23:59:59`);
      }
      
      // Filter for active shifts if requested
      if (active) {
        const now = new Date().toISOString();
        query = query.eq('status', 'active')
                     .lte('start_time', now)
                     .or(`end_time.gt.${now},end_time.is.null`);
      }
      
      // Apply sorting - sort by start_time descending by default
      query = query.order('start_time', { ascending: false });
      
      // Apply pagination
      query = query.range((page - 1) * limit, page * limit - 1);
      
      return query;
    }
  );
  
  // Get total count for pagination
  const countResult = await context.db.query<{count: number}>(
    'shifts',
    (q) => {
      let countQuery = q.select('count');
      
      // Apply same filters as main query
      if (userId) {
        countQuery = countQuery.eq('user_id', userId);
      }
      
      if (status) {
        countQuery = countQuery.eq('status', status);
      }
      
      if (branchId) {
        countQuery = countQuery.eq('branch_id', branchId);
      }
      
      if (date) {
        countQuery = countQuery.gte('start_time', `${date}T00:00:00`)
                             .lt('start_time', `${date}T23:59:59`);
      }
      
      if (active) {
        const now = new Date().toISOString();
        countQuery = countQuery.eq('status', 'active')
                           .lte('start_time', now)
                           .or(`end_time.gt.${now},end_time.is.null`);
      }
      
      return countQuery;
    }
  );
  
  const total = countResult[0]?.count || 0;
  
  // Return formatted response
  return {
    shifts: query,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
}

/**
 * Create a new shift in the database
 */
async function createShift(context: ApiContext, shiftData: any) {
  // Format shift data for database - ensure snake_case for keys and proper colors
  const formattedData: Record<string, any> = {
    user_id: shiftData.userId,
    user_name: shiftData.userName,
    user_role: shiftData.userRole,
    branch_id: shiftData.branchId,
    branch_name: shiftData.branchName,
    start_time: shiftData.startTime,
    end_time: shiftData.endTime || null,
    notes: shiftData.notes || '',
    created_by: context.userId || 'system',
    created_at: new Date().toISOString(),
    status: shiftData.status || 'scheduled'
  };
  
  // Set status color based on status - maintaining the red-orange color scheme
  if (formattedData.status === 'active') {
    formattedData.status_color = '#ef4444'; // Red for active
  } else if (formattedData.status === 'completed') {
    formattedData.status_color = '#a86f3e'; // Brown-orange for completed
  } else if (formattedData.status === 'cancelled') {
    formattedData.status_color = '#fb923c'; // Light orange for cancelled
  } else {
    formattedData.status_color = '#f97316'; // Orange for scheduled
  }
  
  // Insert into database
  return context.db.insert('shifts', formattedData);
}

/**
 * Update an existing shift in the database
 */
async function updateShift(context: ApiContext, id: string, updateData: any) {
  // First check if shift exists
  const existingShift = await context.db.getById('shifts', id);
  if (!existingShift) {
    return null;
  }
  
  // Format update data for database - ensure snake_case for keys
  const formattedData: Record<string, any> = {};
  
  // Map camelCase to snake_case
  if (updateData.userId) formattedData.user_id = updateData.userId;
  if (updateData.userName) formattedData.user_name = updateData.userName;
  if (updateData.userRole) formattedData.user_role = updateData.userRole;
  if (updateData.branchId) formattedData.branch_id = updateData.branchId;
  if (updateData.branchName) formattedData.branch_name = updateData.branchName;
  if (updateData.startTime) formattedData.start_time = updateData.startTime;
  if (updateData.endTime) formattedData.end_time = updateData.endTime;
  if (updateData.createdBy) formattedData.created_by = updateData.createdBy;
  if (updateData.createdAt) formattedData.created_at = updateData.createdAt;
  
  // Add the simple fields
  ['notes', 'status'].forEach(field => {
    if (updateData[field] !== undefined) {
      formattedData[field] = updateData[field];
    }
  });
  
  // Update status color if status is changed - maintaining red-orange color scheme
  if (updateData.status) {
    if (updateData.status === 'active') {
      formattedData.status_color = '#ef4444'; // Red for active
    } else if (updateData.status === 'completed') {
      formattedData.status_color = '#a86f3e'; // Brown-orange for completed
    } else if (updateData.status === 'cancelled') {
      formattedData.status_color = '#fb923c'; // Light orange for cancelled
    } else {
      formattedData.status_color = '#f97316'; // Orange for scheduled
    }
  }
  
  // Update shift in database
  return context.db.update('shifts', id, formattedData);
}

/**
 * Verify if a user has an active shift
 */
async function verifyActiveShift(context: ApiContext, userId: string, branchId?: string) {
  try {
    // Check if the user has an active shift
    const now = new Date().toISOString();
    
    const query = context.db.query<any>(
      'shifts',
      (q) => {
        let query = q.select('*')
                     .eq('user_id', userId)
                     .eq('status', 'active')
                     .lte('start_time', now)
                     .or(`end_time.gt.${now},end_time.is.null`);
                     
        if (branchId) {
          query = query.eq('branch_id', branchId);
        }
        
        return query;
      }
    );
    
    if (query && query.length > 0) {
      return {
        hasActiveShift: true,
        shift: query[0],
        message: 'User has an active shift'
      };
    }
    
    return {
      hasActiveShift: false,
      shift: null,
      message: 'No active shift found for user'
    };
  } catch (error) {
    console.error('Error verifying active shift:', error);
    
    // Return fallback response
    return {
      hasActiveShift: false,
      shift: null,
      message: 'Error verifying shift status'
    };
  }
}

// Export the handler with API utilities
export default withApiHandler(handler);

// Export the verifyActiveShift function for use in other API endpoints
export { verifyActiveShift };
