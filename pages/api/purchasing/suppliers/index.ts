import type { NextApiRequest, NextApiResponse } from 'next';
import bridgeHandler from './bridge';

/**
 * Suppliers API Endpoint - Wrapper
 * Mengalihkan ke implementasi Sequelize di bridge.ts
 * 
 * Mempertahankan pendekatan "Data Mock First" dan skema warna red-orange
 * sesuai dengan standar UI/UX FARMANESIA-EVO
 */
export default async function suppliersHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await bridgeHandler(req, res);
}
