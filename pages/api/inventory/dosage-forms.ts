import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../middleware/auth';
import { withApiHandler, success, error, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import { DatabaseService } from '@/services/database-service';

// Extend ApiContext to include session
interface ExtendedApiContext extends ApiContext {
  session?: {
    user?: {
      tenantId?: string;
    };
  };
}

// Utilizamos una solución temporal para tipos
type DosageFormModel = {
  findAll: (options: any) => Promise<any[]>;
  create: (data: any) => Promise<any>;
  update: (data: any, options: any) => Promise<[number, any[]]>;
  destroy: (options: any) => Promise<number>;
};

// Extend DatabaseService para nuestro uso
interface DatabaseWithModels extends DatabaseService {
  models?: {
    DosageForm: DosageFormModel;
    [key: string]: any;
  };
}

// Mock data untuk bentuk sediaan dengan skema warna merah-oranye
const mockDosageForms = [
  {
    id: '1',
    name: 'Tablet',
    description: 'Bentuk sediaan padat yang mengandung bahan obat dengan atau tanpa bahan pengisi',
    productCount: 15,
    createdAt: new Date('2025-01-10'),
    updatedAt: new Date('2025-03-15')
  },
  {
    id: '2',
    name: 'Kapsul',
    description: 'Sediaan padat yang terdiri dari obat dalam cangkang keras atau lunak yang dapat larut',
    productCount: 23,
    createdAt: new Date('2025-01-15'),
    updatedAt: new Date('2025-04-10')
  },
  {
    id: '3',
    name: 'Sirup',
    description: 'Sediaan cair yang mengandung sukrosa atau gula lain yang berasa manis',
    productCount: 8,
    createdAt: new Date('2025-02-20'),
    updatedAt: new Date('2025-04-05')
  },
  {
    id: '4',
    name: 'Suspensi',
    description: 'Sediaan cair yang mengandung partikel padat tidak larut yang terdispersi dalam fase cair',
    productCount: 12,
    createdAt: new Date('2025-02-15'),
    updatedAt: new Date('2025-04-18')
  },
  {
    id: '5',
    name: 'Salep',
    description: 'Sediaan setengah padat yang digunakan untuk aplikasi eksternal pada kulit atau selaput lendir',
    productCount: 5,
    createdAt: new Date('2025-03-10'),
    updatedAt: new Date('2025-04-25')
  }
];

/**
 * Handle dosage forms requests
 */
async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ExtendedApiContext
) {
  // Authenticate user for all requests
  const user = await authenticateUser(req);
  
  // Ensure user is authorized for inventory module
  if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST', 'CASHIER', 'STAFF'])) {
    throw new ApiError(403, 'Anda tidak memiliki akses ke modul inventory', 'FORBIDDEN');
  }
  
  // Deny write operations for read-only users
  const isReadOnlyUser = user.role === 'CASHIER' || user.role === 'STAFF';
  if (isReadOnlyUser && req.method !== 'GET') {
    throw new ApiError(403, 'Anda hanya memiliki akses baca untuk modul ini', 'FORBIDDEN');
  }
  
  // Handle different HTTP methods
  switch (req.method) {
    case 'GET':
      return getDosageForms(req, res, context);
    case 'POST':
      return createDosageForm(req, res, context);
    case 'PUT':
      return updateDosageForm(req, res, context);
    case 'DELETE':
      return deleteDosageForm(req, res, context);
    default:
      throw new ApiError(405, 'Metode tidak diperbolehkan', 'METHOD_NOT_ALLOWED');
  }
}

/**
 * GET - get all dosage forms
 */
async function getDosageForms(req: NextApiRequest, res: NextApiResponse, context: ExtendedApiContext) {
  try {
    // Attempt to fetch from database
    const result = await fetchDosageFormsFromDatabase(context);
    
    return success(res, {
      message: result.isFromMock ? 'Data bentuk sediaan (simulasi)' : 'Data bentuk sediaan',
      data: result.dosageForms,
      isFromMock: result.isFromMock
    });
  } catch (err) {
    console.error('Error fetching dosage forms:', err);
    return error(res, 'Terjadi kesalahan saat mengambil data bentuk sediaan', 500);
  }
}

/**
 * POST - create a new dosage form
 */
async function createDosageForm(req: NextApiRequest, res: NextApiResponse, context: ExtendedApiContext) {
  try {
    const dosageFormData = req.body;
    
    if (!dosageFormData.name) {
      throw new ApiError(400, 'Nama bentuk sediaan tidak boleh kosong', 'VALIDATION_ERROR');
    }
    
    // Create in database
    const result = await createDosageFormInDatabase(context, dosageFormData);
    
    return success(res, {
      message: result.isFromMock ? 'Bentuk sediaan berhasil ditambahkan (simulasi)' : 'Bentuk sediaan berhasil ditambahkan',
      data: result.data,
      isFromMock: result.isFromMock
    });
  } catch (err) {
    console.error('Error creating dosage form:', err);
    const statusCode = err instanceof ApiError ? err.statusCode : 500;
    return error(res, 'Terjadi kesalahan saat menambahkan bentuk sediaan', statusCode);
  }
}

/**
 * PUT - update an existing dosage form
 */
async function updateDosageForm(req: NextApiRequest, res: NextApiResponse, context: ExtendedApiContext) {
  try {
    const dosageFormData = req.body;
    
    if (!dosageFormData.id) {
      throw new ApiError(400, 'ID bentuk sediaan diperlukan', 'VALIDATION_ERROR');
    }
    
    if (!dosageFormData.name) {
      throw new ApiError(400, 'Nama bentuk sediaan tidak boleh kosong', 'VALIDATION_ERROR');
    }
    
    // Update in database
    const result = await updateDosageFormInDatabase(context, dosageFormData);
    
    return success(res, {
      message: result.isFromMock ? 'Bentuk sediaan berhasil diperbarui (simulasi)' : 'Bentuk sediaan berhasil diperbarui',
      data: result.data,
      isFromMock: result.isFromMock
    });
  } catch (err) {
    console.error('Error updating dosage form:', err);
    const statusCode = err instanceof ApiError ? err.statusCode : 500;
    return error(res, 'Terjadi kesalahan saat memperbarui bentuk sediaan', statusCode);
  }
}

/**
 * DELETE - delete a dosage form
 */
async function deleteDosageForm(req: NextApiRequest, res: NextApiResponse, context: ExtendedApiContext) {
  try {
    const { id } = req.query;
    
    if (!id) {
      throw new ApiError(400, 'ID bentuk sediaan diperlukan', 'VALIDATION_ERROR');
    }
    
    // Delete from database
    const result = await deleteDosageFormFromDatabase(context, id as string);
    
    return success(res, {
      message: result.isFromMock ? 'Bentuk sediaan berhasil dihapus (simulasi)' : 'Bentuk sediaan berhasil dihapus',
      data: { id },
      isFromMock: result.isFromMock
    });
  } catch (err) {
    console.error('Error deleting dosage form:', err);
    const statusCode = err instanceof ApiError ? err.statusCode : 500;
    return error(res, 'Terjadi kesalahan saat menghapus bentuk sediaan', statusCode);
  }
}

/**
 * Fetch dosage forms from database with fallback to mock data
 */
async function fetchDosageFormsFromDatabase(context: ExtendedApiContext) {
  try {
    const { db } = context;
    const tenantId = context.session?.user?.tenantId || 'default-tenant';
    const dbWithModels = db as DatabaseWithModels;
    
    if (!dbWithModels || !dbWithModels.models) {
      console.warn('Database connection not available, falling back to mock dosage forms data');
      return { dosageForms: mockDosageForms, isFromMock: true };
    }
    
    // Create timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database query timeout')), 5000);
    });
    
    // Race between DB query and timeout
    let result;
    try {
      result = await Promise.race([
        dbWithModels.models.DosageForm.findAll({
          where: { tenantId },
          order: [['updatedAt', 'DESC']]
        }),
        timeoutPromise
      ]);
      
      return { dosageForms: result, isFromMock: false };
    } catch (error) {
      throw new Error(`Database query failed: ${(error as Error).message}`);
    }
  } catch (err) {
    console.error('Error fetching dosage forms from database:', err);
    return { dosageForms: mockDosageForms, isFromMock: true };
  }
}

/**
 * Create a new dosage form in the database with fallback to mock data
 */
async function createDosageFormInDatabase(context: ExtendedApiContext, dosageFormData: any) {
  try {
    const { db } = context;
    const tenantId = context.session?.user?.tenantId || 'default-tenant';
    const dbWithModels = db as DatabaseWithModels;
    
    if (!dbWithModels || !dbWithModels.models) {
      console.warn('Database connection not available, using mock dosage form data');
      // Generate mock data with id
      const mockData = {
        id: `${mockDosageForms.length + 1}`,
        ...dosageFormData,
        productCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      mockDosageForms.push(mockData);
      return { data: mockData, isFromMock: true };
    }
    
    // Create timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database operation timeout')), 5000);
    });
    
    // Add tenant ID
    dosageFormData.tenantId = tenantId;
    
    // Race between DB operation and timeout
    let result;
    try {
      result = await Promise.race([
        dbWithModels.models.DosageForm.create(dosageFormData),
        timeoutPromise
      ]);
      return { data: result, isFromMock: false };
    } catch (error) {
      throw new Error(`Database operation failed: ${(error as Error).message}`);
    }
  } catch (err) {
    console.error('Error creating dosage form in database:', err);
    // Fallback to mock data
    const mockData = {
      id: `${mockDosageForms.length + 1}`,
      ...dosageFormData,
      productCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    mockDosageForms.push(mockData);
    return { data: mockData, isFromMock: true, error: (err as Error).message };
  }
}

/**
 * Update a dosage form in the database with fallback to mock data
 */
async function updateDosageFormInDatabase(context: ExtendedApiContext, dosageFormData: any) {
  try {
    const { db } = context;
    const dbWithModels = db as DatabaseWithModels;
    
    if (!dbWithModels || !dbWithModels.models) {
      console.warn('Database connection not available, using mock dosage form data');
      // Update in mock data
      const index = mockDosageForms.findIndex(df => df.id === dosageFormData.id);
      if (index === -1) {
        throw new ApiError(404, 'Bentuk sediaan tidak ditemukan', 'NOT_FOUND');
      }
      
      mockDosageForms[index] = {
        ...mockDosageForms[index],
        ...dosageFormData,
        updatedAt: new Date()
      };
      
      return { data: mockDosageForms[index], isFromMock: true };
    }
    
    // Create timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database operation timeout')), 5000);
    });
    
    // Race between DB operation and timeout
    let result;
    try {
      const [updateCount, updatedDosageForms] = await Promise.race([
        dbWithModels.models.DosageForm.update(dosageFormData, {
          where: { id: dosageFormData.id },
          returning: true
        }),
        timeoutPromise
      ]);
      
      if (updateCount === 0) {
        throw new ApiError(404, 'Bentuk sediaan tidak ditemukan', 'NOT_FOUND');
      }
      
      return { data: updatedDosageForms[0], isFromMock: false };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error(`Database operation failed: ${(error as Error).message}`);
    }
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    
    console.error('Error updating dosage form in database:', err);
    
    // Fallback to mock data
    const index = mockDosageForms.findIndex(df => df.id === dosageFormData.id);
    if (index === -1) {
      throw new ApiError(404, 'Bentuk sediaan tidak ditemukan', 'NOT_FOUND');
    }
    
    mockDosageForms[index] = {
      ...mockDosageForms[index],
      ...dosageFormData,
      updatedAt: new Date()
    };
    
    return { data: mockDosageForms[index], isFromMock: true, error: (err as Error).message };
  }
}

/**
 * Delete a dosage form from the database with fallback to mock data
 */
async function deleteDosageFormFromDatabase(context: ExtendedApiContext, id: string) {
  try {
    const { db } = context;
    const dbWithModels = db as DatabaseWithModels;
    
    if (!dbWithModels || !dbWithModels.models) {
      console.warn('Database connection not available, using mock dosage form data');
      // Delete from mock data
      const index = mockDosageForms.findIndex(df => df.id === id);
      if (index === -1) {
        throw new ApiError(404, 'Bentuk sediaan tidak ditemukan', 'NOT_FOUND');
      }
      
      mockDosageForms.splice(index, 1);
      return { isFromMock: true };
    }
    
    // Create timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database operation timeout')), 5000);
    });
    
    // Race between DB operation and timeout
    let result;
    try {
      result = await Promise.race([
        dbWithModels.models.DosageForm.destroy({
          where: { id }
        }),
        timeoutPromise
      ]);
      
      if (result === 0) {
        throw new ApiError(404, 'Bentuk sediaan tidak ditemukan', 'NOT_FOUND');
      }
      
      return { isFromMock: false };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error(`Database operation failed: ${(error as Error).message}`);
    }
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    
    console.error('Error deleting dosage form from database:', err);
    
    // Fallback to mock data
    const index = mockDosageForms.findIndex(df => df.id === id);
    if (index === -1) {
      throw new ApiError(404, 'Bentuk sediaan tidak ditemukan', 'NOT_FOUND');
    }
    
    mockDosageForms.splice(index, 1);
    return { isFromMock: true, error: (err as Error).message };
  }
}

// Export the handler with API utilities
export default withApiHandler(handler);
