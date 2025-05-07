/**
 * Free Trial Pharmacies API Endpoint
 * Provides CRUD operations for free trial pharmacies
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { withApiMiddleware, ApiResponse, ApiError } from '@/middleware/api-middleware';
import prismaClient from '@/lib/prismaClient';
import { logger } from '@/server/monitoring';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { db } from '@/models';
import { Op } from 'sequelize';

const apiLogger = logger.child({ service: 'free-trials-api' });

// Mock data for development and fallback
const MOCK_FREE_TRIAL_PHARMACIES = [
  {
    id: 'TRIAL-001',
    name: 'Apotek Sehat Sentosa',
    startDate: '2025-04-20T00:00:00.000Z',
    endDate: '2025-05-20T00:00:00.000Z', 
    daysLeft: 14,
    planType: 'Premium',
    modules: ['Inventory', 'POS', 'Finance', 'CRM'],
    location: 'Jakarta Selatan',
    contactPerson: 'Budi Santoso',
    phoneNumber: '08123456789',
    email: 'budi@sehatsentosa.com'
  },
  {
    id: 'TRIAL-002',
    name: 'Apotek Farma Utama',
    startDate: '2025-04-25T00:00:00.000Z',
    endDate: '2025-05-25T00:00:00.000Z',
    daysLeft: 19,
    planType: 'Basic',
    modules: ['Inventory', 'POS'],
    location: 'Bandung',
    contactPerson: 'Siti Aminah',
    phoneNumber: '08765432100',
    email: 'siti@farmautama.com'
  },
  {
    id: 'TRIAL-003',
    name: 'Apotek Medika Jaya',
    startDate: '2025-05-01T00:00:00.000Z',
    endDate: '2025-06-01T00:00:00.000Z',
    daysLeft: 25,
    planType: 'Pro',
    modules: ['Inventory', 'POS', 'Finance'],
    location: 'Surabaya',
    contactPerson: 'Ahmad Junaedi',
    phoneNumber: '08234567891',
    email: 'ahmad@medikajaya.com'
  },
  {
    id: 'TRIAL-004',
    name: 'Apotek Delta Farma',
    startDate: '2025-05-05T00:00:00.000Z',
    endDate: '2025-06-05T00:00:00.000Z',
    daysLeft: 29,
    planType: 'Enterprise',
    modules: ['Inventory', 'POS', 'Finance', 'CRM', 'HRM'],
    location: 'Medan',
    contactPerson: 'Diana Kusuma',
    phoneNumber: '08345678912',
    email: 'diana@deltafarma.com'
  }
];

// Calculate days left from today to endDate
const calculateDaysLeft = (endDate: string) => {
  const end = new Date(endDate);
  const today = new Date();
  const diffTime = end.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Handler function
const handler = async (req: NextApiRequest, res: NextApiResponse, session: any) => {
  const { method } = req;

  try {
    // Check admin role
    if (session.user.role !== 'ADMIN') {
      throw ApiError.forbidden('Akses ditolak. Hanya administrator yang dapat mengakses API ini.');
    }

    switch (method) {
      case 'GET':
        return handleGetFreeTrials(req, res);
      case 'POST':
        return handleCreateFreeTrial(req, res);
      case 'PUT':
        return handleUpdateFreeTrial(req, res);
      default:
        return ApiResponse.error(res, { message: 'Method not allowed' }, 405);
    }
  } catch (error: any) {
    apiLogger.error('Error in free trials API', { error: error.message });
    return ApiResponse.error(res, error, error.statusCode || 500);
  }
};

// GET - Retrieve free trial pharmacies
const handleGetFreeTrials = async (req: NextApiRequest, res: NextApiResponse) => {
  const { query = '', status, sort, limit = '50', page = '1' } = req.query;

  try {
    // In a real implementation, this would query the database
    // For now, we'll use the mock data
    let data = [...MOCK_FREE_TRIAL_PHARMACIES];

    // Apply search filter if provided
    if (query && typeof query === 'string') {
      const searchQuery = query.toLowerCase();
      data = data.filter(pharmacy => 
        pharmacy.name.toLowerCase().includes(searchQuery) ||
        pharmacy.location.toLowerCase().includes(searchQuery) ||
        pharmacy.contactPerson.toLowerCase().includes(searchQuery) ||
        pharmacy.email.toLowerCase().includes(searchQuery)
      );
    }

    // Apply status filter if provided
    if (status && typeof status === 'string') {
      if (status === 'ending-soon') {
        data = data.filter(pharmacy => pharmacy.daysLeft <= 7);
      } else if (status === 'active') {
        data = data.filter(pharmacy => pharmacy.daysLeft > 7);
      } else if (status === 'expired') {
        data = data.filter(pharmacy => pharmacy.daysLeft <= 0);
      }
    }

    // Apply sorting if provided
    if (sort && typeof sort === 'string') {
      const [field, order] = sort.split(':');
      data.sort((a: any, b: any) => {
        if (order === 'desc') {
          return a[field] > b[field] ? -1 : 1;
        } else {
          return a[field] > b[field] ? 1 : -1;
        }
      });
    } else {
      // Default sorting: trials ending soonest first
      data.sort((a, b) => a.daysLeft - b.daysLeft);
    }

    // Pagination
    const pageNumber = parseInt(page as string, 10);
    const pageSize = parseInt(limit as string, 10);
    const startIndex = (pageNumber - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedData = data.slice(startIndex, endIndex);

    // Compile analytics data
    const analytics = {
      total: data.length,
      endingSoon: data.filter(p => p.daysLeft <= 7).length,
      expired: data.filter(p => p.daysLeft <= 0).length,
      planDistribution: {
        Basic: data.filter(p => p.planType === 'Basic').length,
        Pro: data.filter(p => p.planType === 'Pro').length,
        Premium: data.filter(p => p.planType === 'Premium').length,
        Enterprise: data.filter(p => p.planType === 'Enterprise').length
      }
    };

    return ApiResponse.success(res, {
      data: paginatedData,
      pagination: {
        total: data.length,
        page: pageNumber,
        pageSize,
        pageCount: Math.ceil(data.length / pageSize)
      },
      analytics
    });
  } catch (error: any) {
    apiLogger.error('Error getting free trial pharmacies', { error: error.message });
    return ApiResponse.error(res, error, 500);
  }
};

// POST - Create a new free trial pharmacy
const handleCreateFreeTrial = async (req: NextApiRequest, res: NextApiResponse) => {
  try {
    const {
      name,
      planType,
      modules,
      location,
      contactPerson,
      phoneNumber,
      email,
      durationDays = 30 // Default 30 days trial
    } = req.body;

    // Validate required fields
    if (!name || !planType || !location || !contactPerson || !phoneNumber || !email) {
      throw ApiError.badRequest('Harap lengkapi semua field yang diperlukan.');
    }

    // In a real implementation, this would create a record in the database
    // For now, we'll simulate creation
    const today = new Date();
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + durationDays);

    const newTrial = {
      id: `TRIAL-${Date.now().toString().substring(9)}`,
      name,
      startDate: today.toISOString(),
      endDate: endDate.toISOString(),
      daysLeft: durationDays,
      planType,
      modules: modules || [],
      location,
      contactPerson,
      phoneNumber,
      email
    };

    return ApiResponse.created(res, newTrial, 'Free trial berhasil dibuat');
  } catch (error: any) {
    apiLogger.error('Error creating free trial pharmacy', { error: error.message });
    return ApiResponse.error(res, error, error.statusCode || 500);
  }
};

// PUT - Update a free trial pharmacy
const handleUpdateFreeTrial = async (req: NextApiRequest, res: NextApiResponse) => {
  try {
    const { id } = req.query;
    
    if (!id || typeof id !== 'string') {
      throw ApiError.badRequest('ID pharmacy trial diperlukan');
    }

    const {
      name,
      planType,
      modules,
      endDate,
      extendDays,
      location,
      contactPerson,
      phoneNumber,
      email
    } = req.body;

    // In a real implementation, this would update a record in the database
    // For now, we'll simulate the update
    const pharmacy = MOCK_FREE_TRIAL_PHARMACIES.find(p => p.id === id);
    
    if (!pharmacy) {
      throw ApiError.notFound('Pharmacy trial tidak ditemukan');
    }

    // Update the pharmacy data
    const updatedPharmacy = { ...pharmacy };
    
    if (name) updatedPharmacy.name = name;
    if (planType) updatedPharmacy.planType = planType;
    if (modules) updatedPharmacy.modules = modules;
    if (location) updatedPharmacy.location = location;
    if (contactPerson) updatedPharmacy.contactPerson = contactPerson;
    if (phoneNumber) updatedPharmacy.phoneNumber = phoneNumber;
    if (email) updatedPharmacy.email = email;

    // Handle trial extension
    if (extendDays && typeof extendDays === 'number') {
      const currentEndDate = new Date(updatedPharmacy.endDate);
      currentEndDate.setDate(currentEndDate.getDate() + extendDays);
      updatedPharmacy.endDate = currentEndDate.toISOString();
      updatedPharmacy.daysLeft = calculateDaysLeft(updatedPharmacy.endDate);
    } else if (endDate) {
      updatedPharmacy.endDate = new Date(endDate).toISOString();
      updatedPharmacy.daysLeft = calculateDaysLeft(updatedPharmacy.endDate);
    }

    return ApiResponse.success(res, updatedPharmacy, 'Free trial berhasil diperbarui');
  } catch (error: any) {
    apiLogger.error('Error updating free trial pharmacy', { error: error.message });
    return ApiResponse.error(res, error, error.statusCode || 500);
  }
};

export default withApiMiddleware(handler, {
  requireAuth: true,
  requiredRoles: ['ADMIN'],
  mockData: { data: MOCK_FREE_TRIAL_PHARMACIES }
});
