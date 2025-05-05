import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { sequelize } from '@/lib/db';
import { Op } from 'sequelize';

/**
 * API untuk mengelola notifikasi invoice yang terintegrasi antara Billing dan Finance
 * Digunakan untuk pemberitahuan invoice yang akan jatuh tempo dan sudah jatuh tempo
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Check auth
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    // Ambil tenantId dari session
    const tenantId = (session.user as any).tenantId;
    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Missing tenant ID'
      });
    }

    // Route berdasarkan method
    switch (req.method) {
      case 'POST':
        return handleCreateNotification(req, res, session, tenantId);
      case 'GET':
        return handleGetNotifications(req, res, session, tenantId);
      default:
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} not allowed`
        });
    }
  } catch (error) {
    console.error('Error in invoice notifications API:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error'
    });
  }
}

/**
 * Handle pembuatan notifikasi invoice
 */
async function handleCreateNotification(
  req: NextApiRequest,
  res: NextApiResponse,
  session: any,
  tenantId: string
) {
  try {
    const {
      type,
      invoiceId,
      invoiceNumber,
      amount,
      dueDate,
      customerName,
      daysUntilDue,
      daysOverdue,
      notifyFinance = true
    } = req.body;

    // Validasi input
    if (!type || !invoiceId || !invoiceNumber || !amount) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: type, invoiceId, invoiceNumber, amount'
      });
    }

    // Notifikasi yang didukung: new_invoice, invoice_due, invoice_overdue, invoice_paid
    if (!['new_invoice', 'invoice_due', 'invoice_overdue', 'invoice_paid'].includes(type)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid notification type'
      });
    }

    // Mulai transaksi database
    const transaction = await sequelize.transaction();

    try {
      const Notification = require('@/models/notifications/Notification').default;
      const User = require('@/models/users/User').default;

      // Format jumlah dalam Rupiah
      const formattedAmount = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(amount);

      // Tentukan detail notifikasi berdasarkan tipe
      let notificationDetails = {
        title: '',
        message: '',
        priority: 'medium',
        icon: 'file-text',
        url: `/billing/invoices/${invoiceId}`,
        actionRequired: false
      };

      switch (type) {
        case 'new_invoice':
          notificationDetails = {
            title: `Faktur Baru Dibuat: ${invoiceNumber}`,
            message: `Faktur ${invoiceNumber} senilai ${formattedAmount} untuk ${customerName || 'pelanggan'} telah dibuat${dueDate ? ` dengan jatuh tempo ${new Date(dueDate).toLocaleDateString('id-ID')}` : ''}.`,
            priority: 'low',
            icon: 'file-text',
            url: `/billing/invoices/${invoiceId}`,
            actionRequired: false
          };
          break;

        case 'invoice_due':
          notificationDetails = {
            title: `Faktur ${invoiceNumber} Akan Jatuh Tempo`,
            message: `Faktur ${invoiceNumber} senilai ${formattedAmount} akan jatuh tempo dalam ${daysUntilDue || 'beberapa'} hari pada ${new Date(dueDate).toLocaleDateString('id-ID')}.`,
            priority: daysUntilDue && daysUntilDue <= 2 ? 'high' : daysUntilDue && daysUntilDue <= 7 ? 'medium' : 'low',
            icon: 'alert-circle',
            url: `/billing/invoices/${invoiceId}`,
            actionRequired: true
          };
          break;

        case 'invoice_overdue':
          notificationDetails = {
            title: `Faktur ${invoiceNumber} Telah Jatuh Tempo`,
            message: `Faktur ${invoiceNumber} senilai ${formattedAmount} telah jatuh tempo sejak ${daysOverdue || 'beberapa'} hari yang lalu (${new Date(dueDate).toLocaleDateString('id-ID')}).`,
            priority: 'high',
            icon: 'alert-triangle',
            url: `/billing/invoices/${invoiceId}`,
            actionRequired: true
          };
          break;

        case 'invoice_paid':
          notificationDetails = {
            title: `Faktur ${invoiceNumber} Telah Dibayar`,
            message: `Faktur ${invoiceNumber} senilai ${formattedAmount} telah dibayar lunas.`,
            priority: 'medium',
            icon: 'check-circle',
            url: `/billing/invoices/${invoiceId}`,
            actionRequired: false
          };
          break;
      }

      // Buat notifikasi untuk admin atau billing manager
      const billingUsers = await User.findAll({
        attributes: ['id'],
        where: {
          tenantId,
          roles: {
            [Op.or]: [
              { [Op.like]: '%admin%' },
              { [Op.like]: '%billing%' }
            ]
          }
        },
        transaction
      });

      // Tambahkan notifikasi untuk setiap user billing
      const notifications = [];
      for (const user of billingUsers) {
        const notification = await Notification.create({
          userId: user.id,
          tenantId,
          type: 'billing',
          subType: type,
          title: notificationDetails.title,
          message: notificationDetails.message,
          status: 'unread',
          priority: notificationDetails.priority,
          url: notificationDetails.url,
          icon: notificationDetails.icon,
          actionRequired: notificationDetails.actionRequired,
          relatedEntityId: invoiceId,
          relatedEntityType: 'invoice',
          createdAt: new Date()
        }, { transaction });
        
        notifications.push(notification);
      }

      // Jika diminta, dan tipe notifikasi yang relevan, tambahkan notifikasi untuk tim keuangan
      if (notifyFinance && ['invoice_due', 'invoice_overdue', 'invoice_paid'].includes(type)) {
        const financeUsers = await User.findAll({
          attributes: ['id'],
          where: {
            tenantId,
            roles: {
              [Op.like]: '%finance%'
            }
          },
          transaction
        });

        // Buat pesan khusus untuk finance
        let financeMessage = notificationDetails.message;
        if (type === 'invoice_due') {
          financeMessage += ' Diperlukan perencanaan keuangan untuk penerimaan pembayaran.';
        } else if (type === 'invoice_overdue') {
          financeMessage += ' Diperlukan tindak lanjut untuk penagihan.';
        }

        // Tambahkan notifikasi untuk setiap user finance
        for (const user of financeUsers) {
          const notification = await Notification.create({
            userId: user.id,
            tenantId,
            type: 'finance',
            subType: type,
            title: notificationDetails.title,
            message: financeMessage,
            status: 'unread',
            priority: notificationDetails.priority,
            url: `/finance/receivables?invoice=${invoiceId}`,
            icon: 'dollar-sign',
            actionRequired: notificationDetails.actionRequired,
            relatedEntityId: invoiceId,
            relatedEntityType: 'invoice',
            createdAt: new Date()
          }, { transaction });
          
          notifications.push(notification);
        }
      }

      // Commit transaksi
      await transaction.commit();

      return res.status(200).json({
        success: true,
        message: `Created ${notifications.length} notifications for invoice ${invoiceNumber}`,
        count: notifications.length
      });
    } catch (error) {
      // Rollback transaksi jika terjadi error
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Error creating invoice notification:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to create invoice notification'
    });
  }
}

/**
 * Handle mendapatkan notifikasi invoice
 */
async function handleGetNotifications(
  req: NextApiRequest,
  res: NextApiResponse,
  session: any,
  tenantId: string
) {
  try {
    const { invoiceId, type, status, limit = '20', offset = '0' } = req.query;

    // Build query criteria
    const whereCriteria: any = {
      tenantId,
      [Op.or]: [
        { type: 'billing' },
        { 
          type: 'finance',
          [Op.or]: [
            { subType: 'invoice_due' },
            { subType: 'invoice_overdue' },
            { subType: 'invoice_paid' },
            { subType: 'new_invoice' }
          ]
        }
      ]
    };

    // Filter berdasarkan invoiceId
    if (invoiceId) {
      whereCriteria.relatedEntityId = invoiceId;
      whereCriteria.relatedEntityType = 'invoice';
    }

    // Filter berdasarkan tipe notifikasi
    if (type) {
      whereCriteria.subType = type;
    }

    // Filter berdasarkan status
    if (status) {
      whereCriteria.status = status;
    }

    // Get notifications
    const Notification = require('@/models/notifications/Notification').default;
    const notifications = await Notification.findAll({
      where: whereCriteria,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit as string),
      offset: parseInt(offset as string)
    });

    // Format for frontend
    const formattedNotifications = notifications.map(notification => 
      notification.toFrontendFormat()
    );

    return res.status(200).json({
      success: true,
      notifications: formattedNotifications,
      total: notifications.length
    });
  } catch (error) {
    console.error('Error getting invoice notifications:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get invoice notifications'
    });
  }
}
