'use strict';

const { dbAdapter, prisma, db, USE_SEQUELIZE } = require('./index');
const { Op } = require('sequelize');

/**
 * Adapter untuk mengelola attachment di berbagai modul
 * Menyediakan fungsi-fungsi untuk mengakses dan memanipulasi data attachment
 */

// Mendapatkan daftar attachment berdasarkan reference type dan reference id
const getAttachments = async (referenceType, referenceId, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.attachment.findMany({
        where: { 
          referenceType,
          referenceId,
          tenantId
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.Attachment.findAll({
        where: { 
          referenceType,
          referenceId,
          tenantId
        },
        order: [['createdAt', 'DESC']]
      });
    }
  );
};

// Mendapatkan attachment berdasarkan ID
const getAttachmentById = async (id, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.attachment.findFirst({
        where: { 
          id,
          tenantId
        }
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.Attachment.findOne({
        where: { 
          id,
          tenantId
        }
      });
    }
  );
};

// Membuat attachment baru
const createAttachment = async (attachmentData) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.attachment.create({
        data: attachmentData
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.Attachment.create(attachmentData);
    }
  );
};

// Update attachment
const updateAttachment = async (id, updateData, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.attachment.update({
        where: { id, tenantId },
        data: updateData
      });
    },
    
    // Sequelize implementation
    async () => {
      await db.Attachment.update(updateData, {
        where: { id, tenantId }
      });
      
      return db.Attachment.findByPk(id);
    }
  );
};

// Menghapus attachment
const deleteAttachment = async (id, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.attachment.delete({
        where: { id, tenantId }
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.Attachment.destroy({
        where: { id, tenantId }
      });
    }
  );
};

// Menghasilkan mock data untuk attachments
const generateMockAttachments = (referenceId, referenceType, count = 3) => {
  const types = ['application/pdf', 'image/jpeg', 'image/png'];
  const names = ['Surat Jalan.pdf', 'Invoice.pdf', 'Foto Barang.jpg'];
  const urls = ['/mock/attachments/surat-jalan.pdf', '/mock/attachments/invoice.pdf', '/mock/attachments/foto-barang.jpg'];
  const sizes = [890000, 1250000, 3500000];
  
  const attachments = [];
  
  for (let i = 0; i < Math.min(count, names.length); i++) {
    attachments.push({
      id: `att-${referenceId}-${i}`,
      name: names[i],
      url: urls[i],
      type: types[i],
      size: sizes[i],
      referenceId,
      referenceType,
      uploadDate: new Date().toISOString(),
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  
  return attachments;
};

module.exports = {
  getAttachments,
  getAttachmentById,
  createAttachment,
  updateAttachment,
  deleteAttachment,
  generateMockAttachments
};
