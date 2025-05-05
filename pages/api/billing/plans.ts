import { NextApiRequest, NextApiResponse } from 'next';
import { handleBillingAPI } from './billing-bridge';

/**
 * API Handler untuk subscription plans
 * Endpoint ini menangani permintaan terkait paket berlangganan
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Tambahkan parameter resource untuk mengarahkan ke handler yang sesuai
  req.query.resource = 'plans';
  
  // Teruskan ke handler bridge
  return handleBillingAPI(req, res);
}
