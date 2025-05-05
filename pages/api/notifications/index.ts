import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import handler from './notifications-sequelize';

/**
 * API endpoint utama untuk notifikasi
 * Diarahkan ke implementasi Sequelize untuk integrasi database
 * yang konsisten dengan modul lain di FARMANESIA-EVO
 */
export default async function notificationsHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await handler(req, res);
}
