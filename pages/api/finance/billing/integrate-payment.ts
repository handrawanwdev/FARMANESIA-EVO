import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { sequelize } from '@/lib/db';
import { Op, Transaction } from 'sequelize';

/**
 * API untuk mencatat pembayaran dari billing ke finance
 * Mengintegrasikan sistem billing dengan pencatatan keuangan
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

    // Hanya menerima method POST
    if (req.method !== 'POST') {
      return res.status(405).json({
        success: false,
        error: `Method ${req.method} not allowed`
      });
    }

    // Ambil data dari body
    const {
      paymentId,
      invoiceId,
      invoiceNumber,
      amount,
      paymentDate,
      paymentMethod,
      customerName,
      description,
      bankAccount,
      receiptNumber
    } = req.body;

    // Validasi input
    if (!paymentId || !invoiceId || !amount || !paymentDate) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: paymentId, invoiceId, amount, paymentDate'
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

    // Mulai transaksi database
    const transaction = await sequelize.transaction();

    try {
      // 1. Cek apakah transaksi sudah ada di finance untuk mencegah duplikasi
      const financeModel = require('@/models/finance/Transaction').default;
      const existingTransaction = await financeModel.findOne({
        where: {
          tenantId,
          externalId: paymentId,
          type: 'income'
        },
        transaction
      });

      if (existingTransaction) {
        await transaction.rollback();
        return res.status(409).json({
          success: false,
          error: 'Payment already recorded in finance system',
          transactionId: existingTransaction.id
        });
      }

      // 2. Catat pembayaran di sistem keuangan
      const newTransaction = await financeModel.create({
        tenantId,
        type: 'income',
        category: 'sales',
        subCategory: 'invoice_payment',
        amount,
        description: description || `Pembayaran untuk faktur ${invoiceNumber}`,
        date: new Date(paymentDate),
        status: 'completed',
        paymentMethod: paymentMethod || 'bank_transfer',
        externalId: paymentId,
        referenceNumber: receiptNumber || invoiceNumber,
        relatedEntityType: 'invoice',
        relatedEntityId: invoiceId,
        notes: `Pembayaran dari pelanggan: ${customerName || 'Tidak disebutkan'}`,
        bankAccount: bankAccount || 'main',
        createdBy: (session.user as any).id,
        createdAt: new Date()
      }, { transaction });

      // 3. Update status invoice di billing (jika ada model invoice)
      try {
        const invoiceModel = require('@/models/billing/Invoice').default;
        await invoiceModel.update({
          status: 'paid',
          paidAt: new Date(),
          paidAmount: sequelize.literal(`paidAmount + ${amount}`)
        }, {
          where: {
            tenantId,
            id: invoiceId
          },
          transaction
        });
      } catch (error) {
        console.warn('Could not update invoice status, invoice model may not exist yet:', error);
        // Lanjutkan proses meskipun update invoice gagal
      }

      // 4. Buat notifikasi untuk tim keuangan
      try {
        const Notification = require('@/models/notifications/Notification').default;
        
        // Cari pengguna dengan role finance
        const User = require('@/models/users/User').default;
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

        // Format jumlah dalam Rupiah
        const formattedAmount = new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          minimumFractionDigits: 0
        }).format(amount);
        
        // Buat notifikasi untuk setiap pengguna finance
        for (const user of financeUsers) {
          await Notification.create({
            userId: user.id,
            tenantId,
            type: 'finance',
            subType: 'payment_received',
            title: `Pembayaran Baru: ${invoiceNumber}`,
            message: `Pembayaran senilai ${formattedAmount} untuk faktur ${invoiceNumber} telah diterima dan dicatat dalam sistem keuangan.`,
            status: 'unread',
            priority: 'medium',
            url: `/finance/income?id=${newTransaction.id}`,
            icon: 'dollar-sign',
            actionRequired: false,
            relatedEntityId: newTransaction.id,
            relatedEntityType: 'finance_transaction',
            createdAt: new Date()
          }, { transaction });
        }
      } catch (error) {
        console.warn('Could not create finance notifications:', error);
        // Lanjutkan proses meskipun pembuatan notifikasi gagal
      }

      // 5. Commit transaksi
      await transaction.commit();

      // 6. Return data transaksi yang berhasil
      return res.status(200).json({
        success: true,
        message: 'Payment successfully integrated with finance system',
        transaction: {
          id: newTransaction.id,
          amount,
          date: newTransaction.date,
          status: 'completed'
        }
      });
    } catch (error) {
      // Rollback transaksi jika ada error
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Error integrating billing payment with finance:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to integrate payment with finance system'
    });
  }
}
