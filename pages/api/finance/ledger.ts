import type { NextApiRequest, NextApiResponse } from 'next';
import handler from './ledger-sequelize';

/**
 * Finance Ledger API - Wrapper
 * Mengalihkan ke implementasi Sequelize untuk mengurangi duplikasi kode
 * dan memastikan perilaku yang konsisten di seluruh aplikasi
 */
export default async function ledgerHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await handler(req, res);
}
