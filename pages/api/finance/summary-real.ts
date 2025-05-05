import type { NextApiRequest, NextApiResponse } from 'next';
import handler from './summary-real-sequelize';

/**
 * Finance Summary API - Wrapper
 * Redirects to the Sequelize implementation
 * This approach reduces code duplication and ensures consistent behavior
 */
export default async function summaryHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await handler(req, res);
}
