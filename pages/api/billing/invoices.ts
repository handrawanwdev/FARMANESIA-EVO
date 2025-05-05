import { NextApiRequest, NextApiResponse } from 'next';
import { handleBillingAPI } from './billing-bridge';

/**
 * API Handler untuk invoice billing
 * Endpoint ini menangani permintaan terkait invoice/faktur
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Tambahkan parameter resource untuk mengarahkan ke handler yang sesuai
  req.query.resource = 'invoices';
  
  // Teruskan ke handler bridge
  return handleBillingAPI(req, res);
}
