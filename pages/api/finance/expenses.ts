import type { NextApiRequest, NextApiResponse } from 'next';
// import handler from './expenses-sequelize';

/**
 * Finance Expenses API - Wrapper
 * Mengalihkan ke implementasi Sequelize untuk mengurangi duplikasi kode
 * dan memastikan perilaku yang konsisten di seluruh aplikasi
 */
export default async function expensesHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // return await handler(req, res);
}
