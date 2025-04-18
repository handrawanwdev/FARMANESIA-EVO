import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../middleware/auth';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';

// Sample approvals data with red-orange theme color indicators for statuses (used as fallback when database is unavailable)
const mockApprovals = {
  pending: [
    { 
      id: 'STCK-20250408-001', 
      type: 'stock_opname', 
      name: 'Stock Opname Apotek Utama', 
      submittedBy: 'Joko Susilo', 
      submitterRole: 'Apoteker',
      submittedAt: '2025-04-07T14:35:22',
      status: 'pending',
      statusColor: '#f97316', // Orange for pending items
      urgency: 'medium',
      urgencyColor: '#f97316', // Orange for medium urgency
      notes: 'Penyesuaian stok rutin bulan April 2025',
      summary: '120 produk, 5 dengan perbedaan signifikan'
    },
    { 
      id: 'PO-20250408-005', 
      type: 'purchase_order', 
      name: 'Order PT Kimia Farma #005', 
      submittedBy: 'Sinta Wijaya', 
      submitterRole: 'Staff Purchasing',
      submittedAt: '2025-04-08T09:17:45',
      status: 'pending',
      statusColor: '#f97316', // Orange for pending items
      urgency: 'high',
      urgencyColor: '#ef4444', // Red for high urgency
      notes: 'Pemesanan stok obat khusus pasien BPJS',
      summary: '15 produk, total Rp. 12.500.000'
    },
    { 
      id: 'SCH-20250407-002', 
      type: 'schedule_change', 
      name: 'Perubahan Jadwal Shift Mei 2025', 
      submittedBy: 'Rani Kartika', 
      submitterRole: 'HRD Assistant',
      submittedAt: '2025-04-06T16:45:12',
      status: 'pending',
      statusColor: '#f97316', // Orange for pending items
      urgency: 'low',
      urgencyColor: '#fb923c', // Light orange for low urgency
      notes: 'Penyesuaian shift karena permintaan cuti beberapa pegawai',
      summary: '4 perubahan jadwal, 2 staff pengganti'
    },
    { 
      id: 'DISC-20250408-003', 
      type: 'discount_program', 
      name: 'Program Diskon Ramadhan', 
      submittedBy: 'Rudi Hartono', 
      submitterRole: 'Marketing Staff',
      submittedAt: '2025-04-08T11:22:08',
      status: 'pending',
      statusColor: '#f97316', // Orange for pending items
      urgency: 'medium',
      urgencyColor: '#f97316', // Orange for medium urgency
      notes: 'Program diskon spesial selama bulan Ramadhan',
      summary: '55 produk, diskon 5-20%'
    },
    { 
      id: 'RET-20250407-008', 
      type: 'product_return', 
      name: 'Retur Produk Cacat Batch #KF882', 
      submittedBy: 'Dewi Lestari', 
      submitterRole: 'Apoteker',
      submittedAt: '2025-04-07T13:40:28',
      status: 'pending',
      statusColor: '#f97316', // Orange for pending items
      urgency: 'high',
      urgencyColor: '#ef4444', // Red for high urgency
      notes: 'Beberapa produk ditemukan rusak packaging',
      summary: '2 produk, 25 unit, nilai Rp. 1.875.000'
    }
  ],
  recent: [
    { 
      id: 'STCK-20250405-045', 
      type: 'stock_opname', 
      name: 'Stock Opname Gudang Utama', 
      submittedBy: 'Ahmad Ridwan', 
      submitterRole: 'Kepala Gudang',
      submittedAt: '2025-04-05T10:15:22',
      approvedBy: 'Sarah Tanaka',
      approvedAt: '2025-04-05T14:30:12',
      status: 'approved',
      statusColor: '#ef4444', // Red for approved to match theme preference
      notes: 'Stock opname rutin bulan April 2025',
      summary: '230 produk, 8 dengan perbedaan signifikan'
    },
    { 
      id: 'PO-20250406-012', 
      type: 'purchase_order', 
      name: 'Order PT Kalbe Farma #012', 
      submittedBy: 'Maya Silvia', 
      submitterRole: 'Staff Purchasing',
      submittedAt: '2025-04-06T08:45:33',
      approvedBy: 'Budi Santoso',
      approvedAt: '2025-04-06T09:30:27',
      status: 'approved',
      statusColor: '#ef4444', // Red for approved to match theme preference
      notes: 'Pemesanan stok antibiotik',
      summary: '8 produk, total Rp. 8.750.000'
    },
    { 
      id: 'PRICE-20250405-021', 
      type: 'price_change', 
      name: 'Perubahan Harga Produk Obat Diabetes', 
      submittedBy: 'Indra Wijaya', 
      submitterRole: 'Staff Pricing',
      submittedAt: '2025-04-05T13:22:15',
      approvedBy: 'Budi Santoso',
      approvedAt: '2025-04-05T16:17:05',
      status: 'approved',
      statusColor: '#ef4444', // Red for approved to match theme preference
      notes: 'Penyesuaian harga karena kenaikan HPP',
      summary: '12 produk, rata-rata kenaikan 5.2%'
    },
    { 
      id: 'SCH-20250404-018', 
      type: 'schedule_change', 
      name: 'Penambahan Shift Weekend April 2025', 
      submittedBy: 'Laras Puspita', 
      submitterRole: 'HRD Officer',
      submittedAt: '2025-04-04T11:40:20',
      approvedBy: 'Sarah Tanaka',
      approvedAt: '2025-04-04T13:15:42',
      status: 'approved',
      statusColor: '#ef4444', // Red for approved to match theme preference
      notes: 'Penambahan shift untuk antisipasi kenaikan kunjungan di weekend',
      summary: '6 staff tambahan, 3 hari weekend'
    },
    { 
      id: 'DISC-20250403-032', 
      type: 'discount_rejection', 
      name: 'Program Diskon Bulan Maret', 
      submittedBy: 'Anton Wijaya', 
      submitterRole: 'Marketing Staff',
      submittedAt: '2025-04-03T16:12:37',
      approvedBy: 'Budi Santoso',
      approvedAt: '2025-04-03T17:05:22',
      status: 'rejected',
      statusColor: '#b91c1c', // Dark red for rejected to match theme preference
      notes: 'Margin terlalu kecil dan timing kurang tepat',
      summary: '45 produk, diskon 10-25%'
    }
  ]
};

/**
 * API handler for approvals endpoints
 */
async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  // Authenticate user
  const user = await authenticateUser(req, res);
  
  // Check authorization for approvals
  if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST'])) {
    throw new ApiError(403, 'Unauthorized access to approvals', 'PERMISSION_ERROR');
  }
  
  if (req.method === 'GET') {
    return handleGetApprovals(req, res, context);
  } else if (req.method === 'POST') {
    return handleCreateApproval(req, res, context);
  } else if (req.method === 'PUT') {
    return handleUpdateApproval(req, res, context);
  } else {
    throw new ApiError(405, 'Method not allowed', 'METHOD_NOT_ALLOWED');
  }
}

/**
 * Handle GET requests for approvals
 */
async function handleGetApprovals(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  // Parse query parameters with validation
  const params = parseQueryParams<{
    type: string;
    status: string;
    urgency: string;
    startDate: string;
    endDate: string;
    limit: number;
    page: number;
  }>(req, {
    type: { type: 'string' },
    status: { type: 'string' },
    urgency: { type: 'string' },
    startDate: { type: 'string' },
    endDate: { type: 'string' },
    limit: { type: 'number', default: 50 },
    page: { type: 'number', default: 1 }
  });
  
  try {
    // Get approvals from database
    const approvalsData = await getApprovals(context, params);
    return success(res, approvalsData);
  } catch (dbError) {
    console.error('Database error fetching approvals:', dbError);
    
    // Fall back to mock data when database is unavailable
    console.warn('Falling back to mock approvals data');
    res.setHeader('X-Data-Source', 'fallback');
    
    // Filter mock data based on query parameters if provided
    let pendingItems = [...mockApprovals.pending];
    let recentItems = [...mockApprovals.recent];
    
    // Apply type filter
    if (params.type) {
      pendingItems = pendingItems.filter(a => a.type === params.type);
      recentItems = recentItems.filter(a => a.type === params.type);
    }
    
    // Apply urgency filter (for pending items only)
    if (params.urgency) {
      pendingItems = pendingItems.filter(a => a.urgency === params.urgency);
    }
    
    // Apply status filter (for recent items)
    if (params.status && params.status !== 'pending') {
      recentItems = recentItems.filter(a => a.status === params.status);
    }
    
    // Apply date filtering if specified
    if (params.startDate && params.endDate) {
      const startDate = new Date(params.startDate);
      const endDate = new Date(params.endDate);
      
      pendingItems = pendingItems.filter(a => {
        const submittedDate = new Date(a.submittedAt);
        return submittedDate >= startDate && submittedDate <= endDate;
      });
      
      recentItems = recentItems.filter(a => {
        const submittedDate = new Date(a.submittedAt);
        return submittedDate >= startDate && submittedDate <= endDate;
      });
    }
    
    // Return filtered fallback data with indicator
    return success(res, {
      pending: pendingItems,
      recent: recentItems,
      isFallback: true
    });
  }
}

/**
 * Handle POST requests to create new approval
 */
async function handleCreateApproval(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  // Validate request body
  const { type, name, summary, notes, urgency } = req.body;
  
  if (!type || !name || !summary) {
    throw new ApiError(400, 'Missing required fields: type, name, and summary are required', 'VALIDATION_ERROR');
  }
  
  try {
    // Create approval in database
    const approval = await createApproval(context, req.body);
    return success(res, approval, 201);
  } catch (dbError) {
    console.error('Database error creating approval:', dbError);
    
    // Fall back to mock creation when database is unavailable
    console.warn('Falling back to mock approval creation');
    res.setHeader('X-Data-Source', 'fallback');
    
    // Set color based on urgency - maintaining the red-orange color scheme
    let urgencyColor = '#f97316'; // Default to orange (medium urgency)
    if (urgency === 'high') {
      urgencyColor = '#ef4444'; // Red for high urgency
    } else if (urgency === 'low') {
      urgencyColor = '#fb923c'; // Light orange for low urgency
    }
    
    // Generate a unique ID
    const date = new Date();
    const formattedDate = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const typePrefix = type.substring(0, 4).toUpperCase();
    const id = `${typePrefix}-${formattedDate}-${String(mockApprovals.pending.length + mockApprovals.recent.length + 1).padStart(3, '0')}`;
    
    // Create mock approval
    const newApproval = {
      id,
      type,
      name,
      submittedBy: context.user?.name || 'System User',
      submitterRole: context.user?.role || 'Staff',
      submittedAt: new Date().toISOString(),
      status: 'pending',
      statusColor: '#f97316', // Orange for pending
      urgency: urgency || 'medium',
      urgencyColor,
      notes: notes || '',
      summary
    };
    
    // Add to mock data
    mockApprovals.pending.push(newApproval);
    
    // Return mock approval with fallback indicator
    return success(res, { ...newApproval, isFallback: true }, 201);
  }
}

/**
 * Handle PUT requests to update approval status
 */
async function handleUpdateApproval(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  const { id, status, notes } = req.body;
  
  if (!id || !status) {
    throw new ApiError(400, 'Missing required fields: id and status are required', 'VALIDATION_ERROR');
  }
  
  if (!['approved', 'rejected', 'pending'].includes(status)) {
    throw new ApiError(400, 'Invalid status. Must be one of: approved, rejected, pending', 'VALIDATION_ERROR');
  }
  
  try {
    // Update approval in database
    const updatedApproval = await updateApproval(context, id, { status, notes });
    if (!updatedApproval) {
      throw new ApiError(404, 'Approval not found', 'NOT_FOUND');
    }
    
    return success(res, updatedApproval);
  } catch (dbError) {
    console.error('Database error updating approval:', dbError);
    
    // Fall back to mock update when database is unavailable
    console.warn('Falling back to mock approval update');
    res.setHeader('X-Data-Source', 'fallback');
    
    // Find the approval in mock data
    let foundApproval = null;
    let isPending = false;
    
    // Check in pending items
    const pendingIndex = mockApprovals.pending.findIndex(a => a.id === id);
    if (pendingIndex !== -1) {
      foundApproval = mockApprovals.pending[pendingIndex];
      isPending = true;
    }
    
    // Check in recent items if not found in pending
    if (!foundApproval) {
      const recentIndex = mockApprovals.recent.findIndex(a => a.id === id);
      if (recentIndex !== -1) {
        foundApproval = mockApprovals.recent[recentIndex];
        isPending = false;
      }
    }
    
    if (!foundApproval) {
      throw new ApiError(404, 'Approval not found', 'NOT_FOUND');
    }
    
    // Prepare status color - maintaining red-orange theme
    let statusColor;
    if (status === 'approved') {
      statusColor = '#ef4444'; // Red for approved to match theme preference
    } else if (status === 'rejected') {
      statusColor = '#b91c1c'; // Dark red for rejected to match theme
    } else {
      statusColor = '#f97316'; // Orange for pending
    }
    
    // Update the approval
    const updatedApproval = {
      ...foundApproval,
      status,
      statusColor,
      notes: notes || foundApproval.notes
    };
    
    // Add approver information if status changed from pending
    if (status !== 'pending' && foundApproval.status === 'pending') {
      updatedApproval.approvedBy = context.user?.name || 'System User';
      updatedApproval.approvedAt = new Date().toISOString();
    }
    
    // Remove from old array and add to appropriate array
    if (isPending) {
      mockApprovals.pending.splice(pendingIndex, 1);
    } else {
      mockApprovals.recent.splice(mockApprovals.recent.findIndex(a => a.id === id), 1);
    }
    
    // If the status changed from/to pending, move to appropriate array
    if (status === 'pending') {
      mockApprovals.pending.push(updatedApproval);
    } else {
      mockApprovals.recent.push(updatedApproval);
    }
    
    // Return updated approval with fallback indicator
    return success(res, { ...updatedApproval, isFallback: true });
  }
}

/**
 * Get approvals from database with filters
 */
async function getApprovals(context: ApiContext, params: any) {
  const { type, status, urgency, startDate, endDate, limit, page } = params;
  const tenantId = context.tenantId;
  
  // Define date filters
  const dateFilter: Record<string, any> = {};
  if (startDate && endDate) {
    dateFilter.submitted_at = { gte: startDate, lte: endDate };
  }
  
  // Query database for pending approvals
  const pendingFilters: Record<string, any> = {
    status: 'pending',
    tenant_id: tenantId,
    ...dateFilter
  };
  
  if (type) pendingFilters.type = type;
  if (urgency) pendingFilters.urgency = urgency;
  
  const pendingApprovals = await context.db.query<any>(
    'approvals',
    (q) => q.select('*')
      .match(pendingFilters)
      .order('submitted_at', { ascending: false })
      .limit(limit)
  );
  
  // Query database for recent approvals (approved/rejected)
  const recentFilters: Record<string, any> = {
    status: { neq: 'pending' },
    tenant_id: tenantId,
    ...dateFilter
  };
  
  if (type) recentFilters.type = type;
  if (status && status !== 'pending') recentFilters.status = status;
  
  const recentApprovals = await context.db.query<any>(
    'approvals',
    (q) => q.select('*')
      .match(recentFilters)
      .order('approved_at', { ascending: false })
      .limit(limit)
  );
  
  // Format results to match the expected structure, with the red-orange color scheme
  const formattedPending = pendingApprovals.map((approval: any) => ({
    id: approval.id,
    type: approval.type,
    name: approval.name,
    submittedBy: approval.submitted_by,
    submitterRole: approval.submitter_role,
    submittedAt: approval.submitted_at,
    status: 'pending',
    statusColor: '#f97316', // Orange for pending items
    urgency: approval.urgency,
    urgencyColor: getUrgencyColor(approval.urgency),
    notes: approval.notes,
    summary: approval.summary
  }));
  
  const formattedRecent = recentApprovals.map((approval: any) => ({
    id: approval.id,
    type: approval.type,
    name: approval.name,
    submittedBy: approval.submitted_by,
    submitterRole: approval.submitter_role,
    submittedAt: approval.submitted_at,
    approvedBy: approval.approved_by,
    approvedAt: approval.approved_at,
    status: approval.status,
    statusColor: getStatusColor(approval.status),
    notes: approval.notes,
    summary: approval.summary
  }));
  
  return {
    pending: formattedPending,
    recent: formattedRecent
  };
}

/**
 * Create a new approval request in the database
 */
async function createApproval(context: ApiContext, approvalData: any) {
  const { type, name, summary, notes, urgency = 'medium' } = approvalData;
  const tenantId = context.tenantId;
  const userId = context.userId;
  
  // Generate unique ID
  const date = new Date();
  const formattedDate = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const typePrefix = type.substring(0, 4).toUpperCase();
  
  // Get next ID counter
  const lastApproval = await context.db.query<any>(
    'approvals',
    (q) => q.select('id')
      .order('created_at', { ascending: false })
      .limit(1)
  );
  
  let counter = 1;
  if (lastApproval && lastApproval.length > 0) {
    const lastId = lastApproval[0].id;
    const lastCounter = parseInt(lastId.split('-').pop());
    if (!isNaN(lastCounter)) {
      counter = lastCounter + 1;
    }
  }
  
  const id = `${typePrefix}-${formattedDate}-${String(counter).padStart(3, '0')}`;
  
  // Get user information
  const user = await context.db.getById('users', userId);
  
  // Prepare data for database insert
  const approvalRecord = {
    id,
    type,
    name,
    summary,
    notes: notes || '',
    urgency,
    status: 'pending',
    tenant_id: tenantId,
    submitted_by: user ? user.name : 'System User',
    submitter_role: user ? user.role : 'Staff',
    submitted_at: date.toISOString(),
    created_at: date.toISOString(),
    updated_at: date.toISOString()
  };
  
  // Insert into database
  const insertedApproval = await context.db.insert('approvals', approvalRecord);
  
  // Format the response, with the red-orange color scheme
  return {
    id: insertedApproval.id,
    type: insertedApproval.type,
    name: insertedApproval.name,
    submittedBy: insertedApproval.submitted_by,
    submitterRole: insertedApproval.submitter_role,
    submittedAt: insertedApproval.submitted_at,
    status: 'pending',
    statusColor: '#f97316', // Orange for pending
    urgency: insertedApproval.urgency,
    urgencyColor: getUrgencyColor(insertedApproval.urgency),
    notes: insertedApproval.notes,
    summary: insertedApproval.summary
  };
}

/**
 * Update an approval status in the database
 */
async function updateApproval(context: ApiContext, id: string, updateData: any) {
  const { status, notes } = updateData;
  
  // First check if approval exists
  const existingApproval = await context.db.getById('approvals', id);
  if (!existingApproval) {
    return null;
  }
  
  // Prepare update data
  const updateRecord: Record<string, any> = {
    status,
    updated_at: new Date().toISOString()
  };
  
  // Add notes if provided
  if (notes) {
    updateRecord.notes = notes;
  }
  
  // Add approver information if changing from pending
  if (status !== 'pending' && existingApproval.status === 'pending') {
    const userId = context.userId;
    const user = await context.db.getById('users', userId);
    
    updateRecord.approved_by = user ? user.name : 'System User';
    updateRecord.approved_at = new Date().toISOString();
  }
  
  // Update approval in database
  await context.db.update('approvals', id, updateRecord);
  
  // Get updated approval
  const updatedApproval = await context.db.getById('approvals', id);
  
  // Format response, with the red-orange color scheme
  return {
    id: updatedApproval.id,
    type: updatedApproval.type,
    name: updatedApproval.name,
    submittedBy: updatedApproval.submitted_by,
    submitterRole: updatedApproval.submitter_role,
    submittedAt: updatedApproval.submitted_at,
    approvedBy: updatedApproval.approved_by,
    approvedAt: updatedApproval.approved_at,
    status: updatedApproval.status,
    statusColor: getStatusColor(updatedApproval.status),
    notes: updatedApproval.notes,
    summary: updatedApproval.summary
  };
}

/**
 * Helper function to get status color based on the red-orange theme
 */
function getStatusColor(status: string): string {
  switch (status) {
    case 'approved':
      return '#ef4444'; // Red for approved to match theme preference
    case 'rejected':
      return '#b91c1c'; // Dark red for rejected to match theme
    case 'pending':
    default:
      return '#f97316'; // Orange for pending
  }
}

/**
 * Helper function to get urgency color based on the red-orange theme
 */
function getUrgencyColor(urgency: string): string {
  switch (urgency) {
    case 'high':
      return '#ef4444'; // Red for high urgency
    case 'low':
      return '#fb923c'; // Light orange for low urgency
    case 'medium':
    default:
      return '#f97316'; // Orange for medium urgency
  }
}

// Export the handler with API utilities
export default withApiHandler(handler);
