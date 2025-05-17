import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions } from "next-auth";
import { getIntegratedDashboardData } from '../../../server/sequelize/adapters/bi-dashboard-adapter';
import logger from '../../../lib/logger';

// Membuat local authOptions untuk menghindari masalah circular dependency
// Teknik ini digunakan di modul Finance yang sukses terintegrasi
const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        // Local authorize implementation untuk API endpoint
        if (!credentials?.email || !credentials?.password) return null;
        
        // Mock authentication for API
        const mockUsers = [
          {
            id: "1",
            name: "Admin",
            email: "admin@farmanesia.com",
            role: "ADMIN",
            tenantId: "tenant-1"
          },
          {
            id: "5",
            name: "Manager Rudi",
            email: "manager@farmanesia.com",
            role: "MANAGER",
            tenantId: "tenant-1"
          }
        ];
        
        return mockUsers.find(user => user.email === credentials.email) || null;
      }
    })
  ],
  session: { strategy: "jwt" }
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Memeriksa autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    // Development mode flag - mengizinkan akses tanpa session untuk development
    const isDevelopmentMode = process.env.NODE_ENV === 'development';
    
    // Dalam development mode, kita bisa bypass autentikasi - tetapi tetap log untuk debugging
    if (!session && !isDevelopmentMode) {
      console.log('Error: Unauthorized access attempt to integrated dashboard API');
      return res.status(401).json({ 
        success: false,
        message: 'Unauthorized: Session tidak valid'
      });
    }
    
    // Log untuk debugging
    if (isDevelopmentMode && !session) {
      console.log('Warning: Development mode - allowing access without valid session');
    }
    
    // Memeriksa metode permintaan
    if (req.method !== 'GET') {
      return res.status(405).json({ 
        success: false,
        message: 'Method Not Allowed'
      });
    }
    
    // Mendapatkan parameter modul dari query
    const { module } = req.query;
    const moduleStr = module as string | undefined;
    
    // Mendapatkan tenantId dari session atau nilai default untuk development
    const tenantId = session?.user?.tenantId || 'tenant-1';
    
    try {
      // Set timeout untuk operasi database
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 30000) // 30 detik timeout
      );

      // Mendapatkan data terintegrasi dari database menggunakan adapter Sequelize
      const data = await Promise.race([
        getIntegratedDashboardData(tenantId, moduleStr),
        timeoutPromise
      ]) as any;
      
      // Jika data tidak tersedia, kembalikan data kosong
      if (!data) {
        if (moduleStr) {
          return res.status(200).json({
            success: true,
            data: null,
            message: 'Data belum tersedia untuk modul ini',
            isFromCache: false
          });
        } else {
          return res.status(200).json({
            success: true,
            data: null,
            message: 'Data dashboard belum tersedia'
          });
        }
      }
      
      // Mengembalikan data dari database
      return res.status(200).json({
        success: true,
        data,
        message: 'Data dashboard berhasil diambil'
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      
      // Kembalikan error jika database tidak tersedia
      if (moduleStr) {
        return res.status(200).json({
          success: false,
          data: null,
          message: `Terjadi kesalahan saat mengambil data untuk modul ${moduleStr}`
        });
      } else {
        return res.status(200).json({
          success: false,
          data: null,
          message: 'Terjadi kesalahan saat mengambil data dashboard'
        });
      }
    }
  } catch (error) {
    console.error('API error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: String(error)
    });
  }
}
