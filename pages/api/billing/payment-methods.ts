import { NextApiRequest, NextApiResponse } from 'next';
import { handleBillingAPI } from './billing-bridge';

/**
 * API Handler untuk metode pembayaran
 * Endpoint ini menangani permintaan terkait metode pembayaran
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Tambahkan parameter resource untuk mengarahkan ke handler yang sesuai
  req.query.resource = 'payment-methods';
  
  // Teruskan ke handler bridge
  return handleBillingAPI(req, res);
}
