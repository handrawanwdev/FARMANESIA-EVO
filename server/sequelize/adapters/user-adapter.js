const { User, sequelize } = require('../models');
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

/**
 * Mengambil daftar user berdasarkan kriteria
 * @param {string} tenantId - ID tenant
 * @param {string|null} role - Filter berdasarkan role
 * @param {string|null} department - Filter berdasarkan department
 * @param {string|null} search - Kata kunci pencarian untuk nama atau email
 * @param {number} limit - Jumlah maksimum hasil yang dikembalikan
 * @param {number} offset - Offset untuk pagination
 * @returns {Promise<{users: Array, total: number, hasMore: boolean}>}
 */
async function getUsers(tenantId, role = null, department = null, search = null, limit = 100, offset = 0) {
  try {
    // Buat kondisi filter
    const whereConditions = {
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
      users: users.map(user => user.toJSON()),
      total,
      hasMore: offset + users.length < total
    };
  } catch (error) {
    console.error('Error fetching users from Sequelize:', error);
    throw error;
  }
}

/**
 * Mengambil user berdasarkan ID
 * @param {string} id - ID user
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object|null>}
 */
async function getUserById(id, tenantId) {
  try {
    const user = await User.findOne({
      where: { id, tenantId },
      attributes: ['id', 'name', 'email', 'role', 'department', 'image']
    });

    return user ? user.toJSON() : null;
  } catch (error) {
    console.error('Error fetching user by ID from Sequelize:', error);
    throw error;
  }
}

/**
 * Mencari user berdasarkan email
 * @param {string} email - Email user
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object|null>}
 */
async function getUserByEmail(email, tenantId) {
  try {
    const user = await User.findOne({
      where: { email, tenantId },
      attributes: ['id', 'name', 'email', 'role', 'department', 'image']
    });

    return user ? user.toJSON() : null;
  } catch (error) {
    console.error('Error fetching user by email from Sequelize:', error);
    throw error;
  }
}

module.exports = {
  getUsers,
  getUserById,
  getUserByEmail
};
