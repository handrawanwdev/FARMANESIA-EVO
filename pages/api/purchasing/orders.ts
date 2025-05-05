import type { NextApiRequest, NextApiResponse } from 'next';
import purchaseOrdersHandler from './purchase-orders';

/**
 * Purchasing Orders API - Wrapper
 * Mengalihkan ke implementasi lengkap di purchase-orders.ts
 * untuk mengurangi duplikasi kode dan memastikan konsistensi
 * 
 * Mempertahankan skema warna red-orange dan pendekatan "Data Mock First"
 * sesuai dengan standar UI/UX FARMANESIA-EVO
 */
export default async function ordersHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await purchaseOrdersHandler(req, res);
}
