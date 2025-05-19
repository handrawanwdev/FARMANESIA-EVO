'use strict';

const { Op, fn, col, literal } = require('sequelize');
const db = require('../../../models');
const logger = require('../../monitoring').logger.child({ service: 'approval-adapter' });

/**
 * Mendapatkan approval yang menunggu persetujuan (pending)
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @param {string} [params.type] - Tipe approval (stock_opname, purchase_order, etc)
 * @param {string} [params.urgency] - Tingkat urgensi approval (low, medium, high)
 * @param {number} [params.limit=10] - Limit jumlah data
 * @returns {Promise<Array>} Daftar approval pending
 */
const getPendingApprovals = async (params = {}) => {
  try {
    const { tenantId, type, urgency, limit = 10 } = params;
    
    // Menyiapkan filter berdasarkan parameter
    const whereClause = {
      status: 'pending'
    };
    
    if (tenantId) {
      whereClause.tenantId = tenantId;
    }
    
    if (type) {
      whereClause.type = type;
    }
    
    if (urgency) {
      whereClause.urgency = urgency;
    }
    
    // @ts-ignore
    const pendingApprovals = await db.Approval.findAll({
      where: whereClause,
      order: [['submittedAt', 'DESC']],
      limit: parseInt(limit),
      include: [
        {
          model: db.User,
          as: 'submitter',
          attributes: ['id', 'name', 'role']
        }
      ]
    });
    
    return pendingApprovals.map(approval => approval.toJSON());
  } catch (error) {
    logger.error('Error fetching pending approvals:', error);
    throw error;
  }
};

/**
 * Mendapatkan approval yang sudah diproses (approved atau rejected)
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @param {string} [params.type] - Tipe approval (stock_opname, purchase_order, etc)
 * @param {string} [params.status] - Status approval (approved, rejected, atau keduanya jika tidak diisi)
 * @param {number} [params.limit=10] - Limit jumlah data
 * @returns {Promise<Array>} Daftar approval yang sudah diproses
 */
const getProcessedApprovals = async (params = {}) => {
  try {
    const { tenantId, type, status, limit = 10 } = params;
    
    // Menyiapkan filter berdasarkan parameter
    const whereClause = {
      status: { [Op.in]: ['approved', 'rejected'] }
    };
    
    if (tenantId) {
      whereClause.tenantId = tenantId;
    }
    
    if (type) {
      whereClause.type = type;
    }
    
    if (status && (status === 'approved' || status === 'rejected')) {
      whereClause.status = status;
    }
    
    // @ts-ignore
    const processedApprovals = await db.Approval.findAll({
      where: whereClause,
      order: [['approvedAt', 'DESC']],
      limit: parseInt(limit),
      include: [
        {
          model: db.User,
          as: 'submitter',
          attributes: ['id', 'name', 'role']
        },
        {
          model: db.User,
          as: 'approver',
          attributes: ['id', 'name', 'role']
        }
      ]
    });
    
    return processedApprovals.map(approval => approval.toJSON());
  } catch (error) {
    logger.error('Error fetching processed approvals:', error);
    throw error;
  }
};

/**
 * Mendapatkan detail approval berdasarkan ID
 * @param {Object} params - Parameter untuk query
 * @param {string} params.id - ID approval
 * @param {string} [params.tenantId] - ID tenant
 * @returns {Promise<Object>} Detail approval
 */
const getApprovalById = async (params = {}) => {
  try {
    const { id, tenantId } = params;
    
    if (!id) {
      throw new Error('Approval ID is required');
    }
    
    const whereClause = { id };
    
    if (tenantId) {
      whereClause.tenantId = tenantId;
    }
    
    // @ts-ignore
    const approval = await db.Approval.findOne({
      where: whereClause,
      include: [
        {
          model: db.User,
          as: 'submitter',
          attributes: ['id', 'name', 'role', 'email']
        },
        {
          model: db.User,
          as: 'approver',
          attributes: ['id', 'name', 'role', 'email']
        }
      ]
    });
    
    if (!approval) {
      throw new Error(`Approval with ID ${id} not found`);
    }
    
    return approval.toJSON();
  } catch (error) {
    logger.error(`Error fetching approval by ID ${params.id}:`, error);
    throw error;
  }
};

/**
 * Membuat approval baru
 * @param {Object} data - Data approval yang akan dibuat
 * @returns {Promise<Object>} Approval yang baru dibuat
 */
const createApproval = async (data) => {
  try {
    // Validasi input
    if (!data.type || !data.name || !data.submittedBy || !data.submitterRole || !data.tenantId) {
      throw new Error('Missing required fields: type, name, submittedBy, submitterRole, tenantId');
    }
    
    // Tentukan warna berdasarkan urgency untuk konsistensi visual
    let urgencyColor = '#f97316'; // Default orange untuk medium urgency
    if (data.urgency === 'high') {
      urgencyColor = '#ef4444'; // Red untuk high urgency
    } else if (data.urgency === 'low') {
      urgencyColor = '#fb923c'; // Light orange untuk low urgency
    }
    
    // @ts-ignore
    const approval = await db.Approval.create({
      type: data.type,
      name: data.name,
      submittedBy: data.submittedBy,
      submittedById: data.submittedById,
      submitterRole: data.submitterRole,
      submittedAt: new Date(),
      status: 'pending',
      statusColor: '#f97316', // Orange untuk pending
      urgency: data.urgency || 'medium',
      urgencyColor,
      notes: data.notes,
      summary: data.summary,
      relatedDataId: data.relatedDataId,
      relatedDataType: data.relatedDataType,
      metadata: data.metadata || {},
      tenantId: data.tenantId
    });
    
    return approval.toJSON();
  } catch (error) {
    logger.error('Error creating approval:', error);
    throw error;
  }
};

/**
 * Memperbarui status approval
 * @param {Object} params - Parameter untuk update
 * @param {string} params.id - ID approval yang akan diupdate
 * @param {string} params.tenantId - ID tenant
 * @param {string} params.status - Status baru (approved/rejected)
 * @param {string} [params.approvedBy] - Nama yang melakukan approval/rejection
 * @param {string} [params.approvedById] - ID yang melakukan approval/rejection
 * @param {string} [params.notes] - Catatan tambahan
 * @returns {Promise<Object>} Approval yang sudah diupdate
 */
const updateApprovalStatus = async (params) => {
  try {
    const { id, tenantId, status, approvedBy, approvedById, notes } = params;
    
    if (!id || !tenantId || !status) {
      throw new Error('Missing required fields: id, tenantId, status');
    }
    
    if (status !== 'approved' && status !== 'rejected') {
      throw new Error('Status must be either "approved" or "rejected"');
    }
    
    // @ts-ignore
    const approval = await db.Approval.findOne({
      where: {
        id,
        tenantId
      }
    });
    
    if (!approval) {
      throw new Error(`Approval with ID ${id} not found`);
    }
    
    // Tentukan warna status berdasarkan theme yang konsisten
    let statusColor = '#22c55e'; // Green untuk approved
    if (status === 'rejected') {
      statusColor = '#ef4444'; // Red untuk rejected
    }
    
    // Persiapkan notes
    let updatedNotes = approval.notes || '';
    if (notes) {
      updatedNotes = updatedNotes ? `${updatedNotes}\n\n${notes}` : notes;
    }
    
    await approval.update({
      status: status,
      statusColor,
      notes: updatedNotes,
      approvedBy: approvedBy || 'Unknown',
      approvedById: approvedById,
      approvedAt: new Date()
    });
    
    return approval.toJSON();
  } catch (error) {
    logger.error(`Error updating approval status for ID ${params.id}:`, error);
    throw error;
  }
};

/**
 * Mendapatkan ringkasan statistik approval
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @param {Date} [params.startDate] - Tanggal awal periode
 * @param {Date} [params.endDate] - Tanggal akhir periode
 * @returns {Promise<Object>} Statistik approval
 */
const getApprovalStats = async (params = {}) => {
  try {
    const { tenantId, startDate, endDate } = params;
    
    const whereClause = {};
    
    if (tenantId) {
      whereClause.tenantId = tenantId;
    }
    
    if (startDate && endDate) {
      whereClause.submittedAt = {
        [Op.between]: [
          new Date(startDate),
          new Date(endDate)
        ]
      };
    } else if (startDate) {
      whereClause.submittedAt = {
        [Op.gte]: new Date(startDate)
      };
    } else if (endDate) {
      whereClause.submittedAt = {
        [Op.lte]: new Date(endDate)
      };
    }
    
    // @ts-ignore
    const totalApprovals = await db.Approval.count({
      where: whereClause
    });
    
    // Hitung berdasarkan status
    // @ts-ignore
    const approvalsByStatus = await db.Approval.findAll({
      attributes: [
        'status',
        [fn('COUNT', col('id')), 'count']
      ],
      where: whereClause,
      group: ['status'],
      raw: true
    });
    
    // Hitung berdasarkan tipe
    // @ts-ignore
    const approvalsByType = await db.Approval.findAll({
      attributes: [
        'type',
        [fn('COUNT', col('id')), 'count']
      ],
      where: whereClause,
      group: ['type'],
      raw: true
    });
    
    // Hitung berdasarkan urgensi
    // @ts-ignore
    const approvalsByUrgency = await db.Approval.findAll({
      attributes: [
        'urgency',
        [fn('COUNT', col('id')), 'count']
      ],
      where: whereClause,
      group: ['urgency'],
      raw: true
    });
    
    // Format hasil untuk memudahkan penggunaan di frontend
    const formattedByStatus = {};
    approvalsByStatus.forEach(item => {
      formattedByStatus[item.status] = parseInt(item.count);
    });
    
    const formattedByType = {};
    approvalsByType.forEach(item => {
      formattedByType[item.type] = parseInt(item.count);
    });
    
    const formattedByUrgency = {};
    approvalsByUrgency.forEach(item => {
      formattedByUrgency[item.urgency] = parseInt(item.count);
    });
    
    return {
      total: totalApprovals,
      byStatus: formattedByStatus,
      byType: formattedByType,
      byUrgency: formattedByUrgency
    };
  } catch (error) {
    logger.error('Error fetching approval statistics:', error);
    throw error;
  }
};

module.exports = {
  getPendingApprovals,
  getProcessedApprovals,
  getApprovalById,
  createApproval,
  updateApprovalStatus,
  getApprovalStats
};
