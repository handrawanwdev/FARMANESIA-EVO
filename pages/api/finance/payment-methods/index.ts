import type { NextApiRequest, NextApiResponse } from 'next';
import handler from './payment-methods-bridge';

/**
 * Payment Methods API
 * Migrated to use Sequelize adapter through the bridge file
 * Ensures consistent interface while using improved database handling
 */
export default async function paymentMethodsApi(req: NextApiRequest, res: NextApiResponse) {
  return await handler(req, res);
}
