import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error, ApiContext } from '@/utils/api-utils';
import productsHandler from './products';
import sequelizeAdapterHandler from './sequelize-adapter';

/**
 * Bridge handler untuk transisi dari Prisma ke Sequelize
 * Memanfaatkan environment variable USE_SEQUELIZE untuk menentukan endpoint
 */
const handler = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext) => {
  try {
    // Cek apakah flag USE_SEQUELIZE diaktifkan
    // Akan menggunakan Sequelize endpoint jika USE_SEQUELIZE=true di .env
    const useSequelize = process.env.USE_SEQUELIZE === 'true';
    
    if (useSequelize) {
      // Gunakan endpoint Sequelize
      console.log('[Inventory API] Menggunakan Sequelize Adapter');
      return sequelizeAdapterHandler(req, res);
    } else {
      // Gunakan endpoint Prisma (default)
      console.log('[Inventory API] Menggunakan Prisma');
      return productsHandler(req, res);
    }
  } catch (err: any) {
    console.error('Error handling inventory request:', err);
    return error(res, 'Internal Server Error', 500);
  }
};

export default withApiHandler(handler);
