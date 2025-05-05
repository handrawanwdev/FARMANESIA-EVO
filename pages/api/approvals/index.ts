import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import sequelizeHandler from './approvals-sequelize';

/**
 * API endpoint utama untuk modul approvals
 * Dialihkan ke implementasi Sequelize
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Menggunakan implementasi Sequelize untuk semua operasi database
  return sequelizeHandler(req, res);
}
