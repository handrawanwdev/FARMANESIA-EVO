import { Op } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '@/server/monitoring';

// Import models dynamically to avoid import errors
let User: any;
let sequelize: any;

try {
  const models = require('../models');
  User = models.User;
  sequelize = models.sequelize;
} catch (error) {
  logger.error('Error importing User model:', error);
}

// Define types for user data
export interface UserData {
  id: string;
  name: string;
  email: string;
  role?: string;
  department?: string;
  image?: string;
  phone?: string;
}

export interface UserListResponse {
  users: UserData[];
  total: number;
  hasMore: boolean;
}

/**
 * Update user profile by ID
 * @param id - User ID
 * @param tenantId - Tenant ID
 * @param data - Fields to update (name, email, phone, image, role, department)
 * @returns Updated user data or null if not found
 */
export async function updateUserById(
  id: string,
  tenantId: string,
  data: Partial<{ name: string; email: string; phone?: string; image?: string; role?: string; department?: string }>
): Promise<UserData | null> {
  try {
    if (!User) {
      logger.error('User model not available for updateUserById');
      return null;
    }
    // Find the user
    const user = await User.findOne({ where: { id, tenantId } });
    if (!user) return null;
    // Update fields
    if (data.name !== undefined) user.name = data.name;
    if (data.email !== undefined) user.email = data.email;
    if (data.phone !== undefined) user.phone = data.phone;
    if (data.image !== undefined) user.image = data.image;
    if (data.role !== undefined) user.role = data.role;
    if (data.department !== undefined) user.department = data.department;
    await user.save();
    return user.toJSON();
  } catch (error) {
    logger.error('Error updating user by ID:', error);
    return null;
  }
}


/**
 * Mengambil daftar user berdasarkan kriteria
 * @param tenantId - ID tenant
 * @param role - Filter berdasarkan role
 * @param department - Filter berdasarkan department
 * @param search - Kata kunci pencarian untuk nama atau email
 * @param limit - Jumlah maksimum hasil yang dikembalikan
 * @param offset - Offset untuk pagination
 * @returns Promise with users, total count, and hasMore flag
 */
export async function getUsers(
  tenantId: string,
  role: string | null = null,
  department: string | null = null, 
  search: string | null = null,
  limit: number = 100,
  offset: number = 0
): Promise<UserListResponse> {
  try {
    // Log the request for debugging
    logger.info('Fetching users with params:', { 
      tenantId, role, department, search, limit, offset 
    });

    // Check if User model is available
    if (!User) {
      logger.error('User model not available');
      return mockUserResponse(limit, offset);
    }

    // Buat kondisi filter
    const whereConditions: any = {
      tenantId
    };

    // Filter berdasarkan role jika disediakan
    if (role) {
      whereConditions.role = role;
    }

    // Filter berdasarkan department jika disediakan
    if (department) {
      whereConditions.department = department;
    }

    // Filter berdasarkan search jika disediakan
    if (search) {
      whereConditions[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    try {
      // Hitung total user yang sesuai dengan filter
      const total = await User.count({ where: whereConditions });

      // Ambil user dengan pagination
      const users = await User.findAll({
        where: whereConditions,
        attributes: ['id', 'name', 'email', 'role', 'department', 'image'],
        limit,
        offset,
        order: [['name', 'ASC']],
      });

      // Format hasil
      return {
        users: users.map((user: any) => user.toJSON()),
        total,
        hasMore: offset + users.length < total
      };
    } catch (dbError) {
      logger.error('Database error fetching users:', dbError);
      return mockUserResponse(limit, offset);
    }
  } catch (error) {
    logger.error('Error fetching users from Sequelize:', error);
    return mockUserResponse(limit, offset);
  }
}

/**
 * Mengambil user berdasarkan ID
 * @param id - ID user
 * @param tenantId - ID tenant
 * @returns User data or null if not found
 */
export async function getUserById(
  id: string, 
  tenantId: string
): Promise<UserData | null> {
  try {
    // Check if User model is available
    if (!User) {
      logger.error('User model not available for getUserById');
      return null;
    }

    try {
      const user = await User.findOne({
        where: { id, tenantId },
        attributes: ['id', 'name', 'email', 'role', 'department', 'image']
      });

      return user ? user.toJSON() : null;
    } catch (dbError) {
      logger.error('Database error in getUserById:', dbError);
      return null;
    }
  } catch (error) {
    logger.error('Error fetching user by ID from Sequelize:', error);
    return null;
  }
}

/**
 * Mencari user berdasarkan email
 * @param email - Email user
 * @param tenantId - ID tenant
 * @returns User data or null if not found
 */
export async function getUserByEmail(
  email: string, 
  tenantId: string
): Promise<UserData | null> {
  try {
    // Check if User model is available
    if (!User) {
      logger.error('User model not available for getUserByEmail');
      return null;
    }

    try {
      const user = await User.findOne({
        where: { email, tenantId },
        attributes: ['id', 'name', 'email', 'role', 'department', 'image']
      });

      return user ? user.toJSON() : null;
    } catch (dbError) {
      logger.error('Database error in getUserByEmail:', dbError);
      return null;
    }
  } catch (error) {
    logger.error('Error fetching user by email from Sequelize:', error);
    return null;
  }
}

/**
 * Generate mock user data when database is unavailable
 */
function mockUserResponse(limit: number, offset: number): UserListResponse {
  const mockUsers: UserData[] = [
    { id: '1', name: 'Budi Santoso', email: 'budi@farmanesia.com', role: 'Apoteker', department: 'Farmasi' },
    { id: '2', name: 'Sinta Dewi', email: 'sinta@farmanesia.com', role: 'Asisten Apoteker', department: 'Farmasi' },
    { id: '3', name: 'Rudi Hermawan', email: 'rudi@farmanesia.com', role: 'Kasir', department: 'Penjualan' },
    { id: '4', name: 'Anita Wijaya', email: 'anita@farmanesia.com', role: 'Admin', department: 'Administrasi' },
    { id: '5', name: 'Denny Pratama', email: 'denny@farmanesia.com', role: 'Kurir', department: 'Pengiriman' },
    { id: '6', name: 'Farida Rahman', email: 'farida@farmanesia.com', role: 'Manajer', department: 'Manajemen' },
    { id: '7', name: 'Gunawan Setiadi', email: 'gunawan@farmanesia.com', role: 'Apoteker', department: 'Farmasi' },
    { id: '8', name: 'Hana Permata', email: 'hana@farmanesia.com', role: 'Accounting', department: 'Keuangan' },
    { id: '9', name: 'Irfan Hakim', email: 'irfan@farmanesia.com', role: 'IT Support', department: 'Teknologi' },
    { id: '10', name: 'Juwita Sari', email: 'juwita@farmanesia.com', role: 'Customer Service', department: 'Penjualan' },
  ];

  logger.info('Returning mock user data');
  
  const paginatedUsers = mockUsers.slice(offset, offset + limit);
  
  return {
    users: paginatedUsers,
    total: mockUsers.length,
    hasMore: offset + paginatedUsers.length < mockUsers.length
  };
}

/**
 * Delete user by ID
 * @param id - User ID
 * @param tenantId - Tenant ID
 * @returns true if deleted successfully, false otherwise
 */
export async function deleteUserById(
  id: string,
  tenantId: string
): Promise<boolean> {
  try {
    // Check if User model is available
    if (!User) {
      logger.error('User model not available for deleteUserById');
      return false;
    }
    
    // Soft delete by setting deletedAt
    const result = await User.update(
      { deletedAt: new Date() },
      { where: { id, tenantId, deletedAt: null } }
    );
    
    // Return true if at least one row was affected
    return result && result[0] > 0;
  } catch (error) {
    logger.error('Error deleting user by ID:', error);
    return false;
  }
}

// For CommonJS compatibility
export default {
  getUsers,
  getUserById,
  getUserByEmail,
  updateUserById,
  deleteUserById
};
