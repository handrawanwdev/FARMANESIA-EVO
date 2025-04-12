import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const productController = {
  checkExpiredMedications: async (req, res) => {
    const thresholdDate = new Date();
    thresholdDate.setMonth(thresholdDate.getMonth() + 3);
    
    const expiredProducts = await prisma.product.findMany({
      where: {
        expiryDate: { lte: thresholdDate },
        stock: { gt: 0 }
      }
    });
    
    res.json(expiredProducts);
  }
};
