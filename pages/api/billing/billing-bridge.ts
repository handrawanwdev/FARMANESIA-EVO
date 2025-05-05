import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { handleBillingWithSequelize } from './billing-sequelize';

// Definisi interface untuk User dengan tenant ID
interface ExtendedUser {
  tenantId: string;
  email: string;
  name: string;
  role: string;
}

// Definisi interface untuk Session dengan user yang sudah ada tenantId
interface SessionWithUser {
  user: ExtendedUser;
  expires: string;
}

// Fungsi utama untuk bridge ke billing API
export async function handleBillingAPI(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions) as SessionWithUser | null;

  // Memeriksa autentikasi
  if (!session) {
    return res.status(401).json({ success: false, error: 'Unauthorized: Anda harus login terlebih dahulu' });
  }

  // Memeriksa apakah ada tenant ID
  if (!session.user?.tenantId) {
    return res.status(400).json({ 
      success: false, 
      error: 'Bad Request: Tenant ID tidak ditemukan dalam sesi pengguna' 
    });
  }

  // Selalu menggunakan implementasi Sequelize untuk billing
  // Ini bisa diperluas di masa depan jika ada implementasi lain
  return handleBillingWithSequelize(req, res, session);
}
