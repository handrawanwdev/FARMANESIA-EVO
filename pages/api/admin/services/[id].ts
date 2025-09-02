import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { adminServicesAdapter } from '@/server/sequelize/adapters/admin-services-adapter';

// Define session type locally
interface ExtendedSession {
  user?: {
    id?: string;
    name?: string;
    email?: string;
    role?: string;
    tenantId?: string;
  };
  expires: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Method validation
  if (!['GET', 'PUT', 'DELETE'].includes(req.method!)) {
    return res.status(405).json({ 
      success: false, 
      error: 'Method not allowed',
      message: 'Only GET, PUT, and DELETE methods are allowed'
    });
  }
  
  try {
    // Authentication check
    const session = await getServerSession(req, res, authOptions) as ExtendedSession;
    if (!session?.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }
    
    // Authorization check
    const allowedRoles = ['ADMIN', 'MANAGER'];
    if (!allowedRoles.includes(session.user.role as string)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Forbidden',
        message: 'Insufficient permissions'
      });
    }
    
    const { id } = req.query;
    const tenantId = session.user.tenantId;
    
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid ID',
        message: 'Service ID is required'
      });
    }
    
    // Handle GET request - Get service by ID
    if (req.method === 'GET') {
      console.log('[admin-services] Fetching service by ID', { 
        id, 
        userId: session.user.id, 
        tenantId 
      });
      
      const result = await adminServicesAdapter.getServiceById(id, tenantId);
      
      if (!result.data) {
        return res.status(404).json({ 
          success: false, 
          error: 'Service not found',
          message: `Service with ID ${id} not found`,
          isFromMock: result.isFromMock
        });
      }
      
      return res.status(200).json({
        success: true,
        data: result.data,
        isFromMock: result.isFromMock,
        timestamp: new Date().toISOString()
      });
    }
    
    // Handle PUT request - Update service
    if (req.method === 'PUT') {
      console.log('[admin-services] Updating service', { 
        id, 
        userId: session.user.id, 
        tenantId 
      });
      
      const { 
        name, 
        description, 
        category, 
        price, 
        duration, 
        requiredRole,
        isActive 
      } = req.body;
      
      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (category !== undefined) updateData.category = category;
      if (price !== undefined) updateData.price = Number(price);
      if (duration !== undefined) updateData.duration = duration ? Number(duration) : null;
      if (requiredRole !== undefined) updateData.requiredRole = requiredRole;
      if (isActive !== undefined) updateData.isActive = Boolean(isActive);
      
      const result = await adminServicesAdapter.updateService(id, updateData, tenantId);
      
      if (!result.data) {
        return res.status(404).json({ 
          success: false, 
          error: 'Service not found',
          message: `Service with ID ${id} not found`,
          isFromMock: result.isFromMock
        });
      }
      
      return res.status(200).json({
        success: true,
        data: result.data,
        isFromMock: result.isFromMock,
        timestamp: new Date().toISOString()
      });
    }
    
    // Handle DELETE request - Delete service
    if (req.method === 'DELETE') {
      console.log('[admin-services] Deleting service', { 
        id, 
        userId: session.user.id, 
        tenantId 
      });
      
      const result = await adminServicesAdapter.deleteService(id, tenantId);
      
      return res.status(200).json({
        success: true,
        message: 'Service deleted successfully',
        isFromMock: result.isFromMock,
        timestamp: new Date().toISOString()
      });
    }
    
  } catch (error: any) {
    console.error('[admin-services] Error in service endpoint', { 
      error: error.message,
      stack: error.stack,
      id: req.query.id
    });
    
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to process request',
      isFromMock: false,
      timestamp: new Date().toISOString()
    });
  }
}
