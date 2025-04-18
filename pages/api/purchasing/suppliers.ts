import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../middleware/auth';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';

// Sample suppliers data with red-orange theme for status indicators (used as fallback when database is unavailable)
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
    statusColor: '#ef4444', // Red for active suppliers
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
    statusColor: '#ef4444', // Red for active suppliers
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
    statusColor: '#ef4444', // Red for active suppliers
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
    statusColor: '#ef4444', // Red for active suppliers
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
    statusColor: '#a1a1aa', // Gray for inactive suppliers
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

async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  // Authenticate user
  const user = await authenticateUser(req, res);
  
  // Check if user has permissions to access suppliers data
  if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST'])) {
    throw new ApiError(403, 'Unauthorized access to suppliers data', 'PERMISSION_ERROR');
  }
  
  // Handle GET request to fetch suppliers
  if (req.method === 'GET') {
    // Parse query parameters with validation
    const params = parseQueryParams<{
      page: number;
      limit: number;
      search: string;
      id: string;
      status: string;
    }>(req, {
      page: { type: 'number', default: 1 },
      limit: { type: 'number', default: 10 },
      search: { type: 'string', default: '' },
      id: { type: 'string' },
      status: { type: 'string' }
    });
    
    try {
      // If specific supplier ID is requested
      if (params.id) {
        const supplier = await getSupplierById(context, params.id);
        if (!supplier) {
          throw new ApiError(404, 'Supplier not found', 'NOT_FOUND');
        }
        return success(res, supplier);
      }
      
      // Otherwise get all suppliers with pagination
      const suppliersData = await getSuppliers(context, params);
      return success(res, suppliersData);
    } catch (dbError) {
      console.error('Database error fetching suppliers:', dbError);
      
      // Fall back to mock data when database is unavailable
      console.warn('Falling back to mock supplier data');
      
      // If specific supplier ID is requested in offline mode
      if (params.id) {
        const supplier = mockSuppliers.find(s => s.id === params.id);
        if (!supplier) {
          throw new ApiError(404, 'Supplier not found', 'NOT_FOUND');
        }
        
        // Return response with fallback warning header
        res.setHeader('X-Data-Source', 'fallback');
        return success(res, { ...supplier, isFallback: true });
      }
      
      // Filter suppliers based on search query
      let filteredSuppliers = [...mockSuppliers];
      
      if (params.search) {
        const searchLower = params.search.toLowerCase();
        filteredSuppliers = filteredSuppliers.filter(supplier => 
          supplier.name.toLowerCase().includes(searchLower) ||
          supplier.code.toLowerCase().includes(searchLower) ||
          supplier.contactPerson?.toLowerCase().includes(searchLower) ||
          supplier.email?.toLowerCase().includes(searchLower) ||
          supplier.phone?.includes(params.search)
        );
      }
      
      // Filter by status if provided
      if (params.status) {
        filteredSuppliers = filteredSuppliers.filter(supplier => 
          supplier.status === params.status
        );
      }
      
      // Pagination logic
      const startIndex = (params.page - 1) * params.limit;
      const endIndex = params.page * params.limit;
      const paginatedSuppliers = filteredSuppliers.slice(startIndex, endIndex);
      
      // Return response with fallback warning header
      res.setHeader('X-Data-Source', 'fallback');
      return success(res, {
        suppliers: paginatedSuppliers,
        pagination: {
          total: filteredSuppliers.length,
          page: params.page,
          limit: params.limit,
          totalPages: Math.ceil(filteredSuppliers.length / params.limit)
        },
        isFallback: true
      });
    }
  }
  
  // Handle POST request to create/update supplier
  if (req.method === 'POST') {
    // Create a new supplier
    const newSupplier = req.body;
    
    // Validate required fields
    const requiredFields = ['name', 'code', 'phone'];
    const missingFields = requiredFields.filter(field => !newSupplier[field]);
    
    if (missingFields.length > 0) {
      throw new ApiError(
        400, 
        `Missing required fields: ${missingFields.join(', ')}`,
        'VALIDATION_ERROR'
      );
    }
    
    try {
      // Create supplier in database
      const supplier = await createSupplier(context, newSupplier);
      return success(res, supplier, 201);
    } catch (dbError) {
      console.error('Database error creating supplier:', dbError);
      
      // Fallback for offline mode - create a mock supplier
      console.warn('Falling back to mock supplier creation');
      
      // Generate a unique supplier ID
      const supplierId = `S${String(mockSuppliers.length + 1).padStart(3, '0')}`;
      
      // Create new supplier object with default values including red-orange status color
      const supplier = {
        id: supplierId,
        registrationDate: new Date().toISOString().split('T')[0],
        status: 'active',
        statusColor: '#ef4444', // Red for active suppliers (maintaining color scheme)
        totalOrders: 0,
        rating: 0,
        ...newSupplier
      };
      
      // Add to mock suppliers array
      mockSuppliers.push(supplier);
      
      // Return response with fallback warning header
      res.setHeader('X-Data-Source', 'fallback');
      return success(res, { ...supplier, isFallback: true }, 201);
    }
  }
  
  // Handle PUT request to update supplier status
  if (req.method === 'PUT') {
    // Update an existing supplier
    const { id, ...updateData } = req.body;
    
    if (!id) {
      throw new ApiError(400, 'Supplier ID is required', 'VALIDATION_ERROR');
    }
    
    try {
      // Update supplier in database
      const updatedSupplier = await updateSupplier(context, id, updateData);
      if (!updatedSupplier) {
        throw new ApiError(404, 'Supplier not found', 'NOT_FOUND');
      }
      
      return success(res, updatedSupplier);
    } catch (dbError) {
      console.error('Database error updating supplier:', dbError);
      
      // Fallback for offline mode - update mock supplier
      console.warn('Falling back to mock supplier update');
      
      // Find the supplier by ID
      const supplierIndex = mockSuppliers.findIndex(s => s.id === id);
      
      if (supplierIndex === -1) {
        throw new ApiError(404, 'Supplier not found', 'NOT_FOUND');
      }
      
      // Update supplier data
      const updatedSupplier = {
        ...mockSuppliers[supplierIndex],
        ...updateData
      };
      
      // Update the array
      mockSuppliers[supplierIndex] = updatedSupplier;
      
      // Return response with fallback warning header
      res.setHeader('X-Data-Source', 'fallback');
      return success(res, { ...updatedSupplier, isFallback: true });
    }
  }
  
  // Handle DELETE request
  if (req.method === 'DELETE') {
    const { id } = req.query;
    
    if (!id) {
      throw new ApiError(400, 'Supplier ID is required', 'VALIDATION_ERROR');
    }
    
    try {
      // Delete supplier from database
      await deleteSupplier(context, id);
      return success(res, { message: 'Supplier deleted successfully', id });
    } catch (dbError) {
      console.error('Database error deleting supplier:', dbError);
      
      // Fallback for offline mode - delete mock supplier
      console.warn('Falling back to mock supplier deletion');
      
      // Find the supplier by ID
      const supplierIndex = mockSuppliers.findIndex(s => s.id === id);
      
      if (supplierIndex === -1) {
        throw new ApiError(404, 'Supplier not found', 'NOT_FOUND');
      }
      
      // Remove supplier from array
      mockSuppliers.splice(supplierIndex, 1);
      
      // Return response with fallback warning header
      res.setHeader('X-Data-Source', 'fallback');
      return success(res, { message: 'Supplier deleted successfully', id, isFallback: true });
    }
  }
  
  // Method not allowed
  throw new ApiError(405, 'Method not allowed', 'METHOD_NOT_ALLOWED');
}

/**
 * Fetch a supplier by ID from the database
 */
async function getSupplierById(context: ApiContext, id: string) {
  return context.db.getById('suppliers', id);
}

/**
 * Fetch suppliers from database with filtering and pagination
 */
async function getSuppliers(context: ApiContext, params: any) {
  const { page, limit, search, status } = params;
  
  // Create base query
  const query = context.db.query<any>(
    'suppliers',
    (q) => {
      let query = q.select('*');
      
      // Apply search filter if provided
      if (search) {
        query = query.or(
          `name.ilike.%${search}%,code.ilike.%${search}%,contact_person.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`
        );
      }
      
      // Apply status filter if provided
      if (status) {
        query = query.eq('status', status);
      }
      
      // Apply sorting - sort by name ascending by default
      query = query.order('name', { ascending: true });
      
      // Apply pagination
      query = query.range((page - 1) * limit, page * limit - 1);
      
      return query;
    }
  );
  
  // Get total count for pagination
  const countResult = await context.db.query<{count: number}>(
    'suppliers',
    (q) => {
      let countQuery = q.select('count');
      
      // Apply same filters as main query
      if (search) {
        countQuery = countQuery.or(
          `name.ilike.%${search}%,code.ilike.%${search}%,contact_person.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`
        );
      }
      
      if (status) {
        countQuery = countQuery.eq('status', status);
      }
      
      return countQuery;
    }
  );
  
  const total = countResult[0]?.count || 0;
  
  // Return formatted response
  return {
    suppliers: query,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
}

/**
 * Create a new supplier in the database
 */
async function createSupplier(context: ApiContext, supplierData: any) {
  // Format supplier data for database - ensure snake_case for keys
  const formattedData = {
    name: supplierData.name,
    code: supplierData.code,
    contact_person: supplierData.contactPerson,
    email: supplierData.email,
    phone: supplierData.phone,
    address: supplierData.address,
    city: supplierData.city,
    province: supplierData.province,
    postal_code: supplierData.postalCode,
    country: supplierData.country || 'Indonesia',
    website: supplierData.website,
    tax_id: supplierData.taxId,
    status: supplierData.status || 'active',
    status_color: '#ef4444', // Red for active suppliers (maintaining color scheme)
    payment_terms: supplierData.paymentTerms,
    bank_name: supplierData.bankName,
    bank_account: supplierData.bankAccount,
    bank_account_name: supplierData.bankAccountName,
    notes: supplierData.notes,
    rating: supplierData.rating || 0,
    categories: supplierData.categories,
    registration_date: new Date().toISOString(),
    total_orders: 0
  };
  
  // Insert into database
  return context.db.insert('suppliers', formattedData);
}

/**
 * Update an existing supplier in the database
 */
async function updateSupplier(context: ApiContext, id: string, updateData: any) {
  // First check if supplier exists
  const existingSupplier = await context.db.getById('suppliers', id);
  if (!existingSupplier) {
    return null;
  }
  
  // Format update data for database - ensure snake_case for keys
  const formattedData: Record<string, any> = {};
  
  // Map camelCase to snake_case
  if (updateData.contactPerson) formattedData.contact_person = updateData.contactPerson;
  if (updateData.postalCode) formattedData.postal_code = updateData.postalCode;
  if (updateData.taxId) formattedData.tax_id = updateData.taxId;
  if (updateData.statusColor) formattedData.status_color = updateData.statusColor;
  if (updateData.paymentTerms) formattedData.payment_terms = updateData.paymentTerms;
  if (updateData.bankName) formattedData.bank_name = updateData.bankName;
  if (updateData.bankAccount) formattedData.bank_account = updateData.bankAccount;
  if (updateData.bankAccountName) formattedData.bank_account_name = updateData.bankAccountName;
  if (updateData.totalOrders) formattedData.total_orders = updateData.totalOrders;
  
  // Add the simple fields
  ['name', 'code', 'email', 'phone', 'address', 'city', 'province', 'country', 
   'website', 'status', 'notes', 'rating', 'categories'].forEach(field => {
    if (updateData[field] !== undefined) {
      formattedData[field] = updateData[field];
    }
  });
  
  // If status is changed, update status color accordingly (maintain red-orange color scheme)
  if (updateData.status && !updateData.statusColor) {
    if (updateData.status === 'active') {
      formattedData.status_color = '#ef4444'; // Red for active
    } else if (updateData.status === 'inactive') {
      formattedData.status_color = '#f97316'; // Orange for inactive
    }
  }
  
  // Update supplier in database
  return context.db.update('suppliers', id, formattedData);
}

/**
 * Delete a supplier from the database
 */
async function deleteSupplier(context: ApiContext, id: string) {
  return context.db.delete('suppliers', id);
}

// Export the handler with API utilities
export default withApiHandler(handler);
