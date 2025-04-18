import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../middleware/auth';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';

// Sample customer data with red-orange theme for status indicators (used as fallback when database is unavailable)
const mockCustomers = [
  {
    id: 'C001',
    name: 'Budi Santoso',
    memberNumber: 'FM-001-2025',
    gender: 'male',
    birthDate: '1985-06-12',
    email: 'budi.santoso@example.com',
    phone: '081234567890',
    address: 'Jl. Kemanggisan Raya No. 10, Jakarta Barat',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '11480',
    registrationDate: '2025-01-15',
    type: 'regular',
    statusColor: '#f97316', // Orange for regular customers
    points: 450,
    totalSpent: 1250000,
    lastVisit: '2025-04-10',
    medicalInfo: {
      allergies: ['Penisilin', 'Sulfa'],
      chronicConditions: ['Hipertensi'],
      currentMedications: ['Amlodipin 5mg'],
      notes: 'Pasien rutin kontrol tekanan darah setiap bulan'
    }
  },
  {
    id: 'C002',
    name: 'Siti Nurhayati',
    memberNumber: 'FM-002-2025',
    gender: 'female',
    birthDate: '1990-03-25',
    email: 'siti.nurhayati@example.com',
    phone: '081345678901',
    address: 'Jl. Sudirman No. 42, Jakarta Selatan',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '12190',
    registrationDate: '2025-01-20',
    type: 'premium',
    statusColor: '#ef4444', // Red for premium customers
    points: 1250,
    totalSpent: 4750000,
    lastVisit: '2025-04-15',
    medicalInfo: {
      allergies: [],
      chronicConditions: ['Diabetes Tipe 2'],
      currentMedications: ['Metformin 500mg', 'Glimepiride 2mg'],
      notes: 'Pasien rutin cek gula darah setiap minggu'
    }
  },
  {
    id: 'C003',
    name: 'Ahmad Rizki',
    memberNumber: 'FM-003-2025',
    gender: 'male',
    birthDate: '1978-11-17',
    email: 'ahmad.rizki@example.com',
    phone: '081456789012',
    address: 'Jl. Tebet Raya No. 15, Jakarta Selatan',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '12810',
    registrationDate: '2025-02-05',
    type: 'premium',
    statusColor: '#ef4444', // Red for premium customers
    points: 2100,
    totalSpent: 7800000,
    lastVisit: '2025-04-17',
    medicalInfo: {
      allergies: ['Aspirin'],
      chronicConditions: ['Asma'],
      currentMedications: ['Salbutamol Inhaler'],
      notes: 'Pasien memiliki riwayat serangan asma akut'
    }
  },
  {
    id: 'C004',
    name: 'Dewi Lestari',
    memberNumber: 'FM-004-2025',
    gender: 'female',
    birthDate: '1995-08-30',
    email: 'dewi.lestari@example.com',
    phone: '081567890123',
    address: 'Jl. Thamrin No. 5, Jakarta Pusat',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '10350',
    registrationDate: '2025-02-15',
    type: 'regular',
    statusColor: '#f97316', // Orange for regular customers
    points: 300,
    totalSpent: 850000,
    lastVisit: '2025-04-05',
    medicalInfo: {
      allergies: [],
      chronicConditions: [],
      currentMedications: [],
      notes: 'Pasien sehat tanpa riwayat penyakit kronis'
    }
  },
  {
    id: 'C005',
    name: 'Rudi Wijaya',
    memberNumber: 'FM-005-2025',
    gender: 'male',
    birthDate: '1982-04-03',
    email: 'rudi.wijaya@example.com',
    phone: '081678901234',
    address: 'Jl. Gatot Subroto No. 25, Jakarta Selatan',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '12950',
    registrationDate: '2025-03-10',
    type: 'corporate',
    statusColor: '#b91c1c', // Dark red for corporate customers
    points: 1600,
    totalSpent: 5500000,
    lastVisit: '2025-04-12',
    medicalInfo: {
      allergies: ['Seafood'],
      chronicConditions: ['Kolesterol Tinggi'],
      currentMedications: ['Simvastatin 20mg'],
      notes: 'Pasien perlu kontrol lipid darah secara berkala'
    },
    company: {
      name: 'PT Teknologi Maju',
      contactPerson: 'Hendra Setiawan',
      contactEmail: 'hendra@teknologimaju.com',
      contactPhone: '02155667788'
    }
  }
];

async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  // Authenticate user
  const user = await authenticateUser(req, res);
  
  // Check if user has permissions to access customer data
  if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'CASHIER', 'PHARMACIST'])) {
    throw new ApiError(403, 'Unauthorized access to customer data', 'PERMISSION_ERROR');
  }
  
  // Handle different HTTP methods
  if (req.method === 'GET') {
    // Parse query parameters with validation
    const params = parseQueryParams<{
      page: number;
      limit: number;
      search: string;
      id: string;
    }>(req, {
      page: { type: 'number', default: 1 },
      limit: { type: 'number', default: 10 },
      search: { type: 'string', default: '' },
      id: { type: 'string' }
    });
    
    try {
      // If specific customer ID is requested
      if (params.id) {
        const customer = await getCustomerById(context, params.id);
        if (!customer) {
          throw new ApiError(404, 'Customer not found', 'NOT_FOUND');
        }
        return success(res, customer);
      }
      
      // Otherwise get all customers with pagination
      const customersData = await getCustomers(context, params);
      return success(res, customersData);
    } catch (dbError) {
      console.error('Database error fetching customers:', dbError);
      
      // Fall back to mock data when database is unavailable
      console.warn('Falling back to mock customer data');
      
      // If specific customer ID is requested in offline mode
      if (params.id) {
        const customer = mockCustomers.find(c => c.id === params.id);
        if (!customer) {
          throw new ApiError(404, 'Customer not found', 'NOT_FOUND');
        }
        
        // Return response with fallback warning header
        res.setHeader('X-Data-Source', 'fallback');
        return success(res, { ...customer, isFallback: true });
      }
      
      // Filter customers based on search query
      let filteredCustomers = [...mockCustomers];
      
      if (params.search) {
        const searchLower = params.search.toLowerCase();
        filteredCustomers = filteredCustomers.filter(customer => 
          customer.name.toLowerCase().includes(searchLower) ||
          customer.email?.toLowerCase().includes(searchLower) ||
          customer.phone?.includes(params.search) ||
          customer.memberNumber?.toLowerCase().includes(searchLower)
        );
      }
      
      // Pagination logic
      const startIndex = (params.page - 1) * params.limit;
      const endIndex = params.page * params.limit;
      const paginatedCustomers = filteredCustomers.slice(startIndex, endIndex);
      
      // Return response with fallback warning header
      res.setHeader('X-Data-Source', 'fallback');
      return success(res, {
        customers: paginatedCustomers,
        pagination: {
          total: filteredCustomers.length,
          page: params.page,
          limit: params.limit,
          totalPages: Math.ceil(filteredCustomers.length / params.limit)
        },
        isFallback: true
      });
    }
  } else if (req.method === 'POST') {
    // Create a new customer
    const newCustomer = req.body;
    
    // Validate required fields
    const requiredFields = ['name', 'phone'];
    const missingFields = requiredFields.filter(field => !newCustomer[field]);
    
    if (missingFields.length > 0) {
      throw new ApiError(
        400, 
        `Missing required fields: ${missingFields.join(', ')}`,
        'VALIDATION_ERROR'
      );
    }
    
    try {
      // Create customer in database
      const customer = await createCustomer(context, newCustomer);
      return success(res, customer, 201);
    } catch (dbError) {
      console.error('Database error creating customer:', dbError);
      
      // Fallback for offline mode - create a mock customer
      console.warn('Falling back to mock customer creation');
      
      // Generate a unique customer ID and member number
      const customerId = `C${String(mockCustomers.length + 1).padStart(3, '0')}`;
      const memberNumber = `FM-${String(mockCustomers.length + 1).padStart(3, '0')}-${new Date().getFullYear()}`;
      
      // Create new customer object with default values including red-orange status color
      const customer = {
        id: customerId,
        memberNumber,
        registrationDate: new Date().toISOString().split('T')[0],
        type: 'regular',
        statusColor: '#f97316', // Orange for regular customers (maintaining color scheme)
        points: 0,
        totalSpent: 0,
        ...newCustomer
      };
      
      // Add to mock customers array
      mockCustomers.push(customer);
      
      // Return response with fallback warning header
      res.setHeader('X-Data-Source', 'fallback');
      return success(res, { ...customer, isFallback: true }, 201);
    }
  } else if (req.method === 'PUT') {
    // Update an existing customer
    const { id, ...updateData } = req.body;
    
    if (!id) {
      throw new ApiError(400, 'Customer ID is required', 'VALIDATION_ERROR');
    }
    
    try {
      // Update customer in database
      const updatedCustomer = await updateCustomer(context, id, updateData);
      if (!updatedCustomer) {
        throw new ApiError(404, 'Customer not found', 'NOT_FOUND');
      }
      
      return success(res, updatedCustomer);
    } catch (dbError) {
      console.error('Database error updating customer:', dbError);
      
      // Fallback for offline mode - update mock customer
      console.warn('Falling back to mock customer update');
      
      // Find the customer by ID
      const customerIndex = mockCustomers.findIndex(c => c.id === id);
      
      if (customerIndex === -1) {
        throw new ApiError(404, 'Customer not found', 'NOT_FOUND');
      }
      
      // Update customer data
      const updatedCustomer = {
        ...mockCustomers[customerIndex],
        ...updateData
      };
      
      // Update the array
      mockCustomers[customerIndex] = updatedCustomer;
      
      // Return response with fallback warning header
      res.setHeader('X-Data-Source', 'fallback');
      return success(res, { ...updatedCustomer, isFallback: true });
    }
  } else if (req.method === 'DELETE') {
    // Delete a customer
    const { id } = req.query;
    
    if (!id) {
      throw new ApiError(400, 'Customer ID is required', 'VALIDATION_ERROR');
    }
    
    try {
      // Delete customer from database
      await deleteCustomer(context, id);
      return success(res, { message: 'Customer deleted successfully' });
    } catch (dbError) {
      console.error('Database error deleting customer:', dbError);
      
      // Fallback for offline mode - delete mock customer
      console.warn('Falling back to mock customer deletion');
      
      // Find the customer by ID
      const customerIndex = mockCustomers.findIndex(c => c.id === id);
      
      if (customerIndex === -1) {
        throw new ApiError(404, 'Customer not found', 'NOT_FOUND');
      }
      
      // Remove the customer from the array
      mockCustomers.splice(customerIndex, 1);
      
      // Return response with fallback warning header
      res.setHeader('X-Data-Source', 'fallback');
      return success(res, { message: 'Customer deleted successfully', isFallback: true });
    }
  } else {
    throw new ApiError(405, 'Method not allowed', 'METHOD_NOT_ALLOWED');
  }
}

/**
 * Fetch a customer by ID from the database
 */
async function getCustomerById(context: ApiContext, id: string) {
  return context.db.getById('customers', id);
}

/**
 * Fetch customers from database with filtering and pagination
 */
async function getCustomers(context: ApiContext, params: any) {
  const { page, limit, search } = params;
  
  // Create base query
  const query = context.db.query<any>(
    'customers',
    (q) => {
      let query = q.select('*');
      
      // Apply search filter if provided
      if (search) {
        query = query.or(
          `name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%,member_number.ilike.%${search}%`
        );
      }
      
      // Apply sorting - sort by registration date descending by default
      query = query.order('registration_date', { ascending: false });
      
      // Apply pagination
      query = query.range((page - 1) * limit, page * limit - 1);
      
      return query;
    }
  );
  
  // Get total count for pagination
  const countResult = await context.db.query<{count: number}>(
    'customers',
    (q) => {
      let countQuery = q.select('count');
      
      // Apply same filters as main query
      if (search) {
        countQuery = countQuery.or(
          `name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%,member_number.ilike.%${search}%`
        );
      }
      
      return countQuery;
    }
  );
  
  const total = countResult[0]?.count || 0;
  
  // Return formatted response
  return {
    customers: query,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
}

/**
 * Create a new customer in the database
 */
async function createCustomer(context: ApiContext, customerData: any) {
  // Generate member number if not provided
  if (!customerData.member_number) {
    // Get current count to generate sequential number
    const countResult = await context.db.query<{count: number}>(
      'customers',
      (q) => q.select('count'),
      { bypassTenantFilter: false }
    );
    
    const count = countResult[0]?.count || 0;
    const memberNumber = `FM-${String(count + 1).padStart(3, '0')}-${new Date().getFullYear()}`;
    customerData.member_number = memberNumber;
  }
  
  // Set defaults for new customer
  const newCustomer = {
    registration_date: new Date().toISOString(),
    type: 'regular',
    status_color: '#f97316', // Orange for regular customers (maintaining color scheme)
    points: 0,
    total_spent: 0,
    ...customerData
  };
  
  // Insert into database
  return context.db.insert('customers', newCustomer);
}

/**
 * Update an existing customer in the database
 */
async function updateCustomer(context: ApiContext, id: string, updateData: any) {
  // First check if customer exists
  const existingCustomer = await context.db.getById('customers', id);
  if (!existingCustomer) {
    return null;
  }
  
  // Update customer
  return context.db.update('customers', id, updateData);
}

/**
 * Delete a customer from the database
 */
async function deleteCustomer(context: ApiContext, id: string) {
  // First check if customer exists
  const existingCustomer = await context.db.getById('customers', id);
  if (!existingCustomer) {
    throw new ApiError(404, 'Customer not found', 'NOT_FOUND');
  }
  
  // Delete customer
  return context.db.delete('customers', id);
}

// Export the handler with API utilities
export default withApiHandler(handler);
