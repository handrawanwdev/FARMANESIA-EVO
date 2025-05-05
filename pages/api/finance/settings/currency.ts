import type { NextApiRequest, NextApiResponse } from 'next';
import handler from '../currency/currency-sequelize';

/**
 * Redirect endpoint untuk menghindari duplikasi
 * Semua request ke /api/finance/settings/currency akan diarahkan ke implementasi
 * di /api/finance/currency/currency-sequelize
 */
export default async function currencyHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await handler(req, res);
}
