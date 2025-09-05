import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import createLogger from '../../../lib/logger-factory';
import {
  createSupplier,
  getSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier
} from '../../../server/sequelize/adapters/purchasing-adapter';

const logger = createLogger('api/purchasing/suppliers');

// Mock suppliers data for fallback
const mockSuppliers = [
  {
    id: 'S001',
    name: 'PT Pharma Indonesia',
    code: 'PHARIND',
    contactPerson: 'Budi Dharma',
    email: 'budi.dharma@pharmaindonesia.com',
    phone: '021-5551234',
    address: 'Jl. Industri Farmasi No. 45, Jakarta Timur',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '13950',
    country: 'Indonesia',
    website: 'https://www.pharmaindonesia.com',
    taxId: '15.555.612.3-017.000',
    status: 'active',
    statusColor: '#ef4444',
    paymentTerms: 'NET 30',
    bankName: 'Bank Mandiri',
    bankAccount: '1234567890',
    bankAccountName: 'PT Pharma Indonesia',
    notes: 'Pemasok utama obat-obatan',
    rating: 5,
    categories: ['Obat Bebas', 'Obat Resep', 'Suplemen'],
    registrationDate: '2024-01-10',
    lastOrder: '2025-04-10',
    totalOrders: 12,
    totalSpent: 156500000
  },
  {
    id: 'S002',
    name: 'PT Medika Farma',
    code: 'MEDFARM',
    contactPerson: 'Lina Wijaya',
    email: 'lina@medikafarma.co.id',
    phone: '021-6667890',
    address: 'Jl. Raya Bogor Km. 24, Jakarta Timur',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '13750',
    country: 'Indonesia',
    website: 'https://www.medikafarma.co.id',
    taxId: '15.666.432.3-017.000',
    status: 'active',
    statusColor: '#ef4444',
    paymentTerms: 'NET 15',
    bankName: 'BCA',
    bankAccount: '9876543210',
    bankAccountName: 'PT Medika Farma',
    notes: 'Pemasok antibiotik dan obat resep',
    rating: 4,
    categories: ['Obat Resep', 'Obat Keras'],
    registrationDate: '2024-02-15',
    lastOrder: '2025-04-16',
    totalOrders: 8,
    totalSpent: 92750000
  },
  {
    id: 'S003',
    name: 'PT Medical Supplies',
    code: 'MEDSUP',
    contactPerson: 'Hendro Santoso',
    email: 'hendro@medicalsupplies.co.id',
    phone: '021-7778901',
    address: 'Jl. Raya Serpong No. 88, Tangerang Selatan',
    city: 'Tangerang',
    province: 'Banten',
    postalCode: '15310',
    country: 'Indonesia',
    website: 'https://www.medicalsupplies.co.id',
    taxId: '15.777.321.3-017.000',
    status: 'active',
    statusColor: '#ef4444',
    paymentTerms: 'NET 45',
    bankName: 'BNI',
    bankAccount: '1122334455',
    bankAccountName: 'PT Medical Supplies',
    notes: 'Pemasok alat kesehatan',
    rating: 4,
    categories: ['Alat Kesehatan', 'Masker', 'Sarung Tangan'],
    registrationDate: '2024-03-20',
    lastOrder: '2025-04-18',
    totalOrders: 5,
    totalSpent: 45250000
  },
  {
    id: 'S004',
    name: 'PT Nutri Health',
    code: 'NUTRIH',
    contactPerson: 'Siti Maryam',
    email: 'siti@nutrihealth.com',
    phone: '021-8889012',
    address: 'Jl. MT Haryono No. 54, Jakarta Selatan',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '12780',
    country: 'Indonesia',
    website: 'https://www.nutrihealth.com',
    taxId: '15.888.542.3-017.000',
    status: 'active',
    statusColor: '#ef4444',
    paymentTerms: 'NET 30',
    bankName: 'BRI',
    bankAccount: '5544332211',
    bankAccountName: 'PT Nutri Health',
    notes: 'Pemasok vitamin dan suplemen',
    rating: 5,
    categories: ['Suplemen', 'Vitamin', 'Nutrisi'],
    registrationDate: '2024-01-25',
    lastOrder: '2025-04-05',
    totalOrders: 10,
    totalSpent: 78500000
  },
  {
    id: 'S005',
    name: 'PT Herbal Indonesia',
    code: 'HERBIND',
    contactPerson: 'Rudi Pratama',
    email: 'rudi@herbalindonesia.com',
    phone: '021-9990123',
    address: 'Jl. Teuku Umar No. 35, Bogor',
    city: 'Bogor',
    province: 'Jawa Barat',
    postalCode: '16132',
    country: 'Indonesia',
    website: 'https://www.herbalindonesia.com',
    taxId: '15.999.432.3-017.000',
    status: 'inactive',
    statusColor: '#a1a1aa',
    paymentTerms: 'NET 15',
    bankName: 'CIMB Niaga',
    bankAccount: '9988776655',
    bankAccountName: 'PT Herbal Indonesia',
    notes: 'Pemasok obat herbal tradisional',
    rating: 3,
    categories: ['Obat Herbal', 'Jamu'],
    registrationDate: '2024-02-10',
    lastOrder: '2024-12-15',
    totalOrders: 3,
    totalSpent: 12500000
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const childLogger = logger.child({ method: req.method, url: req.url });
  
  try {
    // Authentication check
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
      });
    }

    const { method } = req;
    const tenantId = req.headers['x-tenant-id'] as string || 'default';
    const userId = session.user.id;

    childLogger.info('Processing request', { method, tenantId, userId });

    switch (method) {
      case 'GET':
        return handleGetSuppliers(req, res, tenantId, childLogger);
      case 'POST':
        return handleCreateSupplier(req, res, tenantId, userId as string, childLogger);
      case 'PUT':
        return handleUpdateSupplier(req, res, tenantId, userId as string, childLogger);
      case 'DELETE':
        return handleDeleteSupplier(req, res, tenantId, userId as string, childLogger);
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({ 
          success: false, 
          message: `Method ${method} not allowed` 
        });
    }
  } catch (error: any) {
    childLogger.error('Suppliers API Error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleGetSuppliers(req: NextApiRequest, res: NextApiResponse, tenantId: string, logger: any) {
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Database operation timeout')), 10000)
  );

  try {
    const { 
      status,
      search,
      page = '1',
      limit = '20',
      sortBy = 'name',
      sortOrder = 'ASC'
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 20));

    const options = {
      page: pageNum,
      limit: limitNum,
      status: status as string,
      search: search as string,
      sortBy: sortBy as string,
      sortOrder: sortOrder as string
    };

    logger.info('Fetching suppliers', { options });

    const result = await Promise.race([
      getSuppliers(tenantId, options),
      timeoutPromise
    ]) as any;

    logger.info('Suppliers fetched successfully', { 
      count: result.suppliers?.length || 0,
      total: result.pagination?.total || 0
    });

    return res.status(200).json({
      success: true,
      data: result.suppliers || [],
      pagination: result.pagination || {
        page: pageNum,
        limit: limitNum,
        total: 0,
        totalPages: 0
      },
      message: 'Suppliers retrieved successfully',
      isFromMock: false
    });

  } catch (error: any) {
    logger.error('Get Suppliers Error:', error);
    
    // Fallback to mock data
    const mockData = generateMockSuppliers();
    
    return res.status(200).json({
      success: true,
      data: mockData.suppliers,
      pagination: mockData.pagination,
      message: 'Suppliers retrieved successfully (mock data)',
      isFromMock: true
    });
  }
}

async function handleCreateSupplier(req: NextApiRequest, res: NextApiResponse, tenantId: string, userId: string, logger: any) {
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Database operation timeout')), 10000)
  );

  try {
    const { 
      name, 
      company_name, 
      email, 
      phone, 
      address, 
      city, 
      province, 
      postal_code,
      country = 'Indonesia',
      tax_number,
      payment_terms,
      credit_limit,
      contacts = [],
      notes
    } = req.body;

    // Input validation
    const validationErrors = [];
    if (!name) validationErrors.push('Supplier name is required');
    if (!email) validationErrors.push('Email is required');
    if (!phone) validationErrors.push('Phone is required');
    if (!address) validationErrors.push('Address is required');

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      validationErrors.push('Invalid email format');
    }

    // Validate credit limit
    if (credit_limit && (isNaN(credit_limit) || credit_limit < 0)) {
      validationErrors.push('Credit limit must be a valid positive number');
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    const supplierData = {
      name,
      company_name: company_name || name,
      email,
      phone,
      address,
      city,
      province,
      postal_code,
      country,
      tax_number,
      payment_terms,
      credit_limit: credit_limit || 0,
      status: 'active',
      contacts,
      notes
    };

    logger.info('Creating supplier', { name, email });

    const result = await Promise.race([
      createSupplier(tenantId, supplierData, userId),
      timeoutPromise
    ]) as any;

    logger.info('Supplier created successfully', { supplierId: result?.id });

    return res.status(201).json({
      success: true,
      data: result,
      message: 'Supplier created successfully'
    });

  } catch (error: any) {
    logger.error('Create Supplier Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create supplier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleUpdateSupplier(req: NextApiRequest, res: NextApiResponse, tenantId: string, userId: string, logger: any) {
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Database operation timeout')), 10000)
  );

  try {
    const { id } = req.query;
    const { 
      name, 
      company_name, 
      email, 
      phone, 
      address, 
      city, 
      province, 
      postal_code,
      country,
      tax_number,
      payment_terms,
      credit_limit,
      status,
      contacts = [],
      notes
    } = req.body;

    // Input validation
    const validationErrors = [];
    if (!id) validationErrors.push('Supplier ID is required');
    if (name && typeof name !== 'string') validationErrors.push('Supplier name must be a string');
    if (email && typeof email !== 'string') validationErrors.push('Email must be a string');
    if (phone && typeof phone !== 'string') validationErrors.push('Phone must be a string');
    if (address && typeof address !== 'string') validationErrors.push('Address must be a string');

    // Validate email format if provided
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      validationErrors.push('Invalid email format');
    }

    // Validate credit limit if provided
    if (credit_limit !== undefined && (isNaN(credit_limit) || credit_limit < 0)) {
      validationErrors.push('Credit limit must be a valid positive number');
    }

    // Validate status if provided
    if (status && !['active', 'inactive', 'suspended'].includes(status)) {
      validationErrors.push('Status must be one of: active, inactive, suspended');
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    const updateData = {
      ...(name && { name }),
      ...(company_name && { company_name }),
      ...(email && { email }),
      ...(phone && { phone }),
      ...(address && { address }),
      ...(city && { city }),
      ...(province && { province }),
      ...(postal_code && { postal_code }),
      ...(country && { country }),
      ...(tax_number && { tax_number }),
      ...(payment_terms && { payment_terms }),
      ...(credit_limit !== undefined && { credit_limit }),
      ...(status && { status }),
      ...(contacts && { contacts }),
      ...(notes !== undefined && { notes })
    };

    logger.info('Updating supplier', { supplierId: id, updateFields: Object.keys(updateData) });

    const result = await Promise.race([
      updateSupplier(tenantId, id as string, updateData, userId),
      timeoutPromise
    ]) as any;

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found'
      });
    }

    logger.info('Supplier updated successfully', { supplierId: id });

    return res.status(200).json({
      success: true,
      data: result,
      message: 'Supplier updated successfully'
    });

  } catch (error: any) {
    logger.error('Update Supplier Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update supplier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleDeleteSupplier(req: NextApiRequest, res: NextApiResponse, tenantId: string, userId: string, logger: any) {
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Database operation timeout')), 10000)
  );

  try {
    const { id } = req.query;

    // Input validation
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Supplier ID is required'
      });
    }

    logger.info('Deleting supplier', { supplierId: id });

    const result = await Promise.race([
      deleteSupplier(tenantId, id as string, userId),
      timeoutPromise
    ]) as any;

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found'
      });
    }

    logger.info('Supplier deleted successfully', { supplierId: id });

    return res.status(200).json({
      success: true,
      message: 'Supplier deleted successfully'
    });

  } catch (error: any) {
    logger.error('Delete Supplier Error:', error);
    
    // Check if error is due to foreign key constraints
    if (error.message && error.message.includes('foreign key')) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete supplier: supplier has associated purchase orders',
        error: 'FOREIGN_KEY_CONSTRAINT'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to delete supplier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

function generateMockSuppliers() {
  return {
    suppliers: mockSuppliers,
    pagination: {
      page: 1,
      limit: 20,
      total: mockSuppliers.length,
      totalPages: Math.ceil(mockSuppliers.length / 20)
    }
  };
}
