import type { NextApiRequest, NextApiResponse } from 'next';
import handler from './revenue-sequelize';

/**
 * Finance Revenue API - Wrapper
 * Mengalihkan ke implementasi Sequelize untuk mengurangi duplikasi kode
 * dan memastikan perilaku yang konsisten di seluruh aplikasi
 */
export default async function revenueHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await handler(req, res);
}
