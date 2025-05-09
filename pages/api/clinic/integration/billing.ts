import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prismaClient';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { logger } from '@/server/monitoring/logger';

// Mock data yang akan digunakan jika database tidak tersedia
const mockBillingData = {
  totalTransactions: 128,
  pendingPayments: 7,
  completedPayments: 121,
  totalRevenue: 25450000,
  averageTransactionValue: 198828,
  recentTransactions: [
    { id: '1', patientName: 'Ahmad Rizky', amount: 350000, status: 'COMPLETED', serviceType: 'Konsultasi Dokter Umum', date: new Date() },
    { id: '2', patientName: 'Siti Aminah', amount: 750000, status: 'PENDING', serviceType: 'Perawatan Gigi', date: new Date() },
    { id: '3', patientName: 'Budi Santoso', amount: 420000, status: 'COMPLETED', serviceType: 'Pemeriksaan Laboratorium', date: new Date() },
    { id: '4', patientName: 'Dewi Lestari', amount: 520000, status: 'COMPLETED', serviceType: 'Konsultasi Spesialis', date: new Date() },
    { id: '5', patientName: 'Joko Widodo', amount: 275000, status: 'COMPLETED', serviceType: 'Konsultasi Dokter Umum', date: new Date() },
  ],
  paymentMethodDistribution: [
    { method: 'Cash', count: 75, percentage: 58.6 },
    { method: 'BPJS', count: 32, percentage: 25.0 },
    { method: 'Transfer Bank', count: 12, percentage: 9.4 },
    { method: 'QRIS', count: 9, percentage: 7.0 },
  ],
  serviceTypeDistribution: [
    { type: 'Konsultasi Dokter Umum', count: 52, revenue: 8840000 },
    { type: 'Konsultasi Spesialis', count: 35, revenue: 7350000 },
    { type: 'Perawatan Gigi', count: 24, revenue: 6240000 },
    { type: 'Pemeriksaan Laboratorium', count: 17, revenue: 3020000 },
  ],
  isFromMock: true
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Periksa autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    // Hanya skip autentikasi untuk development
    if (!session && process.env.NODE_ENV === 'production') {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Coba dapatkan data dari database
    try {
      logger.info('Fetching billing data for clinic integration');
      
      // Di sini seharusnya ada query ke database untuk mendapatkan data billing
      // yang terkait dengan klinik menggunakan Sequelize (migrasi dari Prisma)
      
      // Sebagai contoh:
      /*
      const { Transaction, Payment, Service, Patient } = prisma;
      
      const totalTransactions = await Transaction.count({
        where: {
          departmentType: 'CLINIC'
        }
      });
      
      const pendingPayments = await Transaction.count({
        where: {
          departmentType: 'CLINIC',
          status: 'PENDING'
        }
      });
      
      const completedPayments = await Transaction.count({
        where: {
          departmentType: 'CLINIC',
          status: 'COMPLETED'
        }
      });
      
      const totalRevenueResult = await Transaction.sum('amount', {
        where: {
          departmentType: 'CLINIC',
          status: 'COMPLETED'
        }
      });
      const totalRevenue = totalRevenueResult || 0;
      
      const averageTransactionValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;
      
      const recentTransactions = await Transaction.findAll({
        where: {
          departmentType: 'CLINIC'
        },
        include: [
          {
            model: Patient,
            as: 'patient'
          },
          {
            model: Service,
            as: 'service'
          }
        ],
        order: [['createdAt', 'DESC']],
        limit: 5
      });
      
      // Query untuk distribusi metode pembayaran
      const paymentMethodDistribution = await Payment.findAll({
        attributes: [
          'method',
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
        ],
        where: {
          transactionId: {
            [Op.in]: Sequelize.literal(`(SELECT id FROM Transactions WHERE departmentType = 'CLINIC')`)
          }
        },
        group: ['method'],
        order: [[Sequelize.literal('count'), 'DESC']]
      });
      
      // Format hasil distribusi metode pembayaran
      const totalPayments = paymentMethodDistribution.reduce((sum, item) => sum + parseInt(item.getDataValue('count')), 0);
      const formattedPaymentMethodDistribution = paymentMethodDistribution.map(item => ({
        method: item.method,
        count: parseInt(item.getDataValue('count')),
        percentage: parseFloat(((parseInt(item.getDataValue('count')) / totalPayments) * 100).toFixed(1))
      }));
      
      // Query untuk distribusi jenis layanan
      const serviceTypeDistribution = await Transaction.findAll({
        attributes: [
          [Sequelize.literal('Service.name'), 'type'],
          [Sequelize.fn('COUNT', Sequelize.col('Transaction.id')), 'count'],
          [Sequelize.fn('SUM', Sequelize.col('Transaction.amount')), 'revenue']
        ],
        include: [{
          model: Service,
          as: 'service',
          attributes: []
        }],
        where: {
          departmentType: 'CLINIC'
        },
        group: ['Service.name'],
        order: [[Sequelize.literal('revenue'), 'DESC']]
      });
      
      // Format hasil distribusi jenis layanan
      const formattedServiceTypeDistribution = serviceTypeDistribution.map(item => ({
        type: item.getDataValue('type'),
        count: parseInt(item.getDataValue('count')),
        revenue: parseInt(item.getDataValue('revenue'))
      }));
      */
      
      // Untuk development, kita gunakan mock data
      logger.warn('Using mock billing data for clinic integration');
      return res.status(200).json({
        ...mockBillingData,
        isFromMock: true
      });
      
    } catch (dbError) {
      logger.error('Error fetching billing data from database', { error: dbError });
      
      // Fallback ke mock data jika database tidak tersedia - mengikuti pola yang sama di Finance Module
      return res.status(200).json({
        ...mockBillingData,
        isFromMock: true
      });
    }
    
  } catch (error) {
    logger.error('Error in clinic billing integration API', { error });
    return res.status(500).json({ message: 'Internal server error', error: String(error) });
  }
}
