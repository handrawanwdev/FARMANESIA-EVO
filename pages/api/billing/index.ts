import { NextApiRequest, NextApiResponse } from 'next';
import { handleBillingAPI } from './billing-bridge';

/**
 * API Handler untuk billing - main endpoint
 * Endpoint ini menangani permintaan terkait billing secara umum
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Tambahkan parameter resource untuk mengarahkan ke handler yang sesuai
  req.query.resource = 'subscription';
  
  // Teruskan ke handler bridge
  return handleBillingAPI(req, res);
}
