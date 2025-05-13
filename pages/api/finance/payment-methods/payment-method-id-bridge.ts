import type { NextApiRequest, NextApiResponse } from 'next';
import handler from './payment-method-id-sequelize';

/**
 * Payment Method Detail API Bridge
 * 
 * Acts as a bridge to redirect requests to the new Sequelize implementation
 * while maintaining the same API interface for clients.
 */
export default async function paymentMethodDetailBridge(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await handler(req, res);
}
