import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { getUsers } from '@/server/sequelize/adapters/user-adapter';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'api-users' });

// Mock data untuk fallback
const defaultMockUsers = [
  { id: '1', name: 'Budi Santoso', email: 'budi@farmanesia.com', role: 'Apoteker', department: 'Farmasi' },
  { id: '2', name: 'Sinta Dewi', email: 'sinta@farmanesia.com', role: 'Asisten Apoteker', department: 'Farmasi' },
  { id: '3', name: 'Rudi Hermawan', email: 'rudi@farmanesia.com', role: 'Kasir', department: 'Penjualan' },
  { id: '4', name: 'Anita Wijaya', email: 'anita@farmanesia.com', role: 'Admin', department: 'Administrasi' },
  { id: '5', name: 'Denny Pratama', email: 'denny@farmanesia.com', role: 'Kurir', department: 'Pengiriman' },
  { id: '6', name: 'Hendra Kusuma', email: 'hendra@farmanesia.com', role: 'Manager', department: 'Manajemen' },
  { id: '7', name: 'Tika Mulyani', email: 'tika@farmanesia.com', role: 'Asisten Apoteker', department: 'Farmasi' },
  { id: '8', name: 'Agus Nugroho', email: 'agus@farmanesia.com', role: 'Kasir', department: 'Penjualan' },
  { id: '9', name: 'Rika Purnama', email: 'rika@farmanesia.com', role: 'Admin', department: 'Administrasi' },
  { id: '10', name: 'Anto Widodo', email: 'anto@farmanesia.com', role: 'Apoteker', department: 'Farmasi' },
];

/**
 * Generates filtered mock user data based on role, department, and search parameters
 */
function generateMockUsers(role?: string, department?: string, search?: string): any[] {
  // Start with default mock data
  let filteredUsers = [...defaultMockUsers];
  
  // Filter by role if provided
  if (role) {
    filteredUsers = filteredUsers.filter(user => 
      user.role.toLowerCase() === role.toLowerCase()
    );
  }
  
  // Filter by department if provided
  if (department) {
    filteredUsers = filteredUsers.filter(user => 
      user.department.toLowerCase() === department.toLowerCase()
    );
  }
  
  // Filter by search term if provided (searches name and email)
  if (search) {
    const searchLower = search.toLowerCase();
    filteredUsers = filteredUsers.filter(user => 
      user.name.toLowerCase().includes(searchLower) || 
      user.email.toLowerCase().includes(searchLower)
    );
  }
  
  return filteredUsers;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  // Allow anonymous access in development
  const isProduction = process.env.NODE_ENV === 'production';
  
  if (!session || !session.user) {
    if (isProduction) {
      return res.status(401).json({ error: 'Unauthorized' });
    } else {
      apiLogger.warn('Anonymous access to users API in development mode');
      // Gunakan tenant default untuk development
    }
  }

  // Pastikan ada tenantId
  const tenantId = (session?.user as any)?.tenantId || 'default';

  try {
    // Setup timeout promise untuk memastikan API tidak blocking terlalu lama
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('API timeout after 10 seconds')), 10000)
    );

    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }
    
    // Log the API request
    apiLogger.info('GET /api/users request received', { 
      tenantId,
      query: req.query,
      isAuthenticated: !!session 
    });
    
    // Parameter tambahan dengan default yang lebih aman
    const { 
      role, 
      department,
      search,
      limit = '100', 
      offset = '0' 
    } = req.query;
    
    // Konversi parameter ke format yang benar dengan validasi
    const limitNum = Math.min(200, Math.max(1, parseInt(limit as string) || 100));
    const offsetNum = Math.max(0, parseInt(offset as string) || 0);
    
    try {
      // Race antara query dan timeout
      const getUsersPromise = getUsers(
        tenantId,
        (role as string) || null,
        (department as string) || null,
        (search as string) || null,
        limitNum,
        offsetNum
      );

      // Ambil daftar users dari adapter dengan timeout protection
      const result = await Promise.race([getUsersPromise, timeoutPromise]) as any;
      
      // Log the success response
      apiLogger.info('Successfully retrieved users', { 
        userCount: result.users.length,
        total: result.total,
        hasMore: result.hasMore,
        isFromMock: !!result.isFromMock
      });
      
      // Return response dengan informasi apakah data berasal dari mock
      return res.status(200).json({
        users: result.users,
        meta: {
          total: result.total || result.users.length,
          offset: offsetNum,
          limit: limitNum,
          hasMore: result.hasMore || false,
          isFromMock: !!result.isFromMock
        }
      });
    } catch (error: any) {
      apiLogger.error('Error fetching users from adapter:', {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      
      // Generate mock data based on possible filters
      const mockUsers = generateMockUsers(role as string, department as string, search as string);
      
      apiLogger.info('Returning mock users data as fallback');
      return res.status(200).json({
        users: mockUsers,
        meta: {
          total: mockUsers.length,
          offset: offsetNum,
          limit: limitNum,
          hasMore: false,
          isFromMock: true
        }
      });
    }
  } catch (error: any) {
    apiLogger.error('Unexpected error in users API:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    
    // Return mock data as fallback on any unexpected error with error info
    const mockUsers = [
      { id: '1', name: 'Budi Santoso', email: 'budi@farmanesia.com', role: 'Apoteker', department: 'Farmasi' },
      { id: '2', name: 'Sinta Dewi', email: 'sinta@farmanesia.com', role: 'Asisten Apoteker', department: 'Farmasi' },
      { id: '3', name: 'Rudi Hermawan', email: 'rudi@farmanesia.com', role: 'Kasir', department: 'Penjualan' },
      { id: '4', name: 'Anita Wijaya', email: 'anita@farmanesia.com', role: 'Admin', department: 'Administrasi' },
      { id: '5', name: 'Denny Pratama', email: 'denny@farmanesia.com', role: 'Kurir', department: 'Pengiriman' },
    ];
    
    apiLogger.info('Returning mock users data after unexpected error');
    return res.status(200).json({
      users: mockUsers,
      meta: {
        total: mockUsers.length,
        offset: 0,
        limit: 100,
        hasMore: false,
        isFromMock: true,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
}
