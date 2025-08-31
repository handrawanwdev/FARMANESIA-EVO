import type { NextApiRequest, NextApiResponse } from 'next';
import handler from './ledger';

/**
 * Finance Ledger API - Updated Wrapper
 * Redirects to main ledger implementation to avoid code duplication
 * Mengalihkan ke implementasi Sequelize untuk mengurangi duplikasi kode
 * dan memastikan perilaku yang konsisten di seluruh aplikasi
 */
export default async function ledgerHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await handler(req, res);
}
