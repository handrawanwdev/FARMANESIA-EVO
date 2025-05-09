import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prismaClient';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { logger } from '@/server/monitoring/logger';

// Mock data yang akan digunakan jika database tidak tersedia
const mockInventoryData = {
  totalProducts: 324,
  lowStockProducts: 15,
  expiringProducts: 8,
  categoriesCount: 12,
  recentMovements: [
    { id: '1', productName: 'Paracetamol', quantity: 10, type: 'OUT', department: 'Klinik Umum', date: new Date() },
    { id: '2', productName: 'Amoxicillin', quantity: 5, type: 'OUT', department: 'Klinik Gigi', date: new Date() },
    { id: '3', productName: 'Vitamin C', quantity: 3, type: 'OUT', department: 'Klinik Umum', date: new Date() },
  ],
  topPrescribedProducts: [
    { id: '1', name: 'Paracetamol', count: 45, stock: 89 },
    { id: '2', name: 'Amoxicillin', count: 32, stock: 25 },
    { id: '3', name: 'Vitamin C', count: 28, stock: 120 },
    { id: '4', name: 'Cetirizine', count: 24, stock: 45 },
    { id: '5', name: 'Omeprazole', count: 18, stock: 36 },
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
      logger.info('Fetching inventory data for clinic integration');
      
      // Di sini seharusnya ada query ke database untuk mendapatkan data inventori
      // yang terkait dengan klinik menggunakan Sequelize (migrasi dari Prisma)
      
      // Sebagai contoh:
      /*
      const { Product, Batch, StockMovement, Category, Prescription, PrescriptionProduct } = prisma;
      
      const totalProducts = await Product.count();
      
      const lowStockProducts = await Product.count({
        where: {
          quantity: { 
            [Op.lt]: Sequelize.col('minimumStock') 
          }
        }
      });
      
      const expiringProducts = await Batch.count({
        where: {
          expiryDate: { 
            [Op.lt]: new Date(new Date().setDate(new Date().getDate() + 90)) 
          }
        }
      });
      
      const categoriesCount = await Category.count();
      
      const recentMovements = await StockMovement.findAll({
        where: {
          department: { 
            [Op.like]: '%Klinik%' 
          }
        },
        include: [{
          model: Product,
          as: 'product'
        }],
        order: [['createdAt', 'DESC']],
        limit: 5
      });
      
      // Raw query untuk top prescribed products
      const topPrescribedProducts = await prisma.sequelize.query(`
        SELECT p.id, p.name, COUNT(pp.id) as count, p.quantity as stock
        FROM Products p
        JOIN PrescriptionProducts pp ON p.id = pp.productId
        JOIN Prescriptions pr ON pp.prescriptionId = pr.id
        WHERE pr.createdAt > NOW() - INTERVAL '30 days'
        GROUP BY p.id, p.name
        ORDER BY count DESC
        LIMIT 5
      `, { type: QueryTypes.SELECT });
      */
      
      // Untuk development, kita gunakan mock data
      logger.warn('Using mock inventory data for clinic integration');
      return res.status(200).json({
        ...mockInventoryData,
        isFromMock: true
      });
      
    } catch (dbError) {
      logger.error('Error fetching inventory data from database', { error: dbError });
      
      // Fallback ke mock data jika database tidak tersedia - mengikuti pola yang sama di Finance Module
      return res.status(200).json({
        ...mockInventoryData,
        isFromMock: true
      });
    }
    
  } catch (error) {
    logger.error('Error in clinic inventory integration API', { error });
    return res.status(500).json({ message: 'Internal server error', error: String(error) });
  }
}
