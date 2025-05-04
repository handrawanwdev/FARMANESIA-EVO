import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import { getUsers } from '@/server/sequelize/adapters/user-adapter';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });

  if (!session || !session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Pastikan ada tenantId
  const tenantId = (session.user as any).tenantId;
  
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }

  try {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }
    
    // Parameter tambahan
    const { 
      role, 
      department,
      search,
      limit = '100', 
      offset = '0' 
    } = req.query;
    
    // Konversi parameter ke format yang benar
    const limitNum = parseInt(limit as string);
    const offsetNum = parseInt(offset as string);
    
    // Gunakan USE_SEQUELIZE flag untuk menentukan apakah menggunakan Sequelize
    const useSequelize = process.env.USE_SEQUELIZE === 'true';
    
    // Ambil daftar users
    if (useSequelize) {
      // Ambil dari Sequelize adapter
      try {
        const result = await getUsers(
          tenantId,
          role as string || null,
          department as string || null,
          search as string || null,
          limitNum,
          offsetNum
        );
        
        return res.status(200).json(result);
      } catch (error: any) {
        console.error('Error fetching users from Sequelize:', error);
        return res.status(500).json({ error: 'Database error', details: error.message });
      }
    } else {
      // Implementasi Prisma belum tersedia
      // Namun kita bisa mengembalikan data mock sebagai fallback
      const mockUsers = [
        { id: '1', name: 'Budi Santoso', email: 'budi@farmanesia.com', role: 'Apoteker', department: 'Farmasi' },
        { id: '2', name: 'Sinta Dewi', email: 'sinta@farmanesia.com', role: 'Asisten Apoteker', department: 'Farmasi' },
        { id: '3', name: 'Rudi Hermawan', email: 'rudi@farmanesia.com', role: 'Kasir', department: 'Penjualan' },
        { id: '4', name: 'Anita Wijaya', email: 'anita@farmanesia.com', role: 'Admin', department: 'Administrasi' },
        { id: '5', name: 'Denny Pratama', email: 'denny@farmanesia.com', role: 'Kurir', department: 'Pengiriman' },
      ];
      
      return res.status(200).json(mockUsers);
    }
  } catch (error: any) {
    console.error('Error in users API:', error);
    return res.status(500).json({ 
      error: 'Internal server error', 
      details: error.message 
    });
  }
}
