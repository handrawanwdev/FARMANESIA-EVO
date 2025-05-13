import type { NextApiRequest, NextApiResponse } from 'next';
import handler from './payment-methods-sequelize';

/**
 * Payment Methods API Bridge
 * 
 * Acts as a bridge to redirect requests to the new Sequelize implementation
 * while maintaining the same API interface for clients.
 */
export default async function paymentMethodsBridge(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await handler(req, res);
}
