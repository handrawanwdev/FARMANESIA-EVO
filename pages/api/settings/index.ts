import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Extended user interface to include tenantId
interface ExtendedUser {
  id: string;
  name?: string;
  email?: string;
  image?: string;
  tenantId: string;
}

interface SessionWithUser {
  user: ExtendedUser;
  expires: string;
}

type GeneralSettings = {
  id: string;
  tenantId: string;
  businessName: string;
  logoUrl: string;
  address: string;
  phone: string;
  email: string;
  taxId: string;
  currency: string;
  language: string;
  timezone: string;
  theme: {
    primary: string;
    secondary: string;
    gradient: string;
  };
  updatedAt: Date;
};

// Data mock untuk fallback jika database tidak tersedia
const mockSettings: Omit<GeneralSettings, 'id' | 'tenantId' | 'updatedAt'> & { website?: string } = {
  businessName: 'FARMANESIA APOTIK PUSAT',
  logoUrl: '/images/logo-pharmacy.png',
  address: 'Jl. Apoteker No. 123, Jakarta Pusat',
  phone: '+62 21 5552 8899',
  email: 'info@farmanesia.co.id',
  taxId: '09.876.543.2-123.000',
  website: 'www.farmanesia.co.id',
  currency: 'IDR',
  language: 'id-ID',
  timezone: 'Asia/Jakarta',
  theme: {
    primary: '#ef4444',    // Merah
    secondary: '#f97316',  // Oranye
    gradient: 'from-red-600 to-orange-500'
  }
};

/**
 * API Endpoint untuk pengaturan umum aplikasi
 * Mendukung GET untuk mengambil pengaturan dan PUT untuk memperbarui
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Pastikan user terautentikasi
    const session = await getServerSession(req, res, authOptions) as SessionWithUser | null;
    
    if (!session) {
      return res.status(401).json({ 
        success: false, 
        error: 'Anda harus login untuk mengakses API ini' 
      });
    }
    
    // Dapatkan tenantId dari session
    const tenantId = session.user?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ 
        success: false, 
        error: 'Tenant ID tidak ditemukan' 
      });
    }

    // Handle berdasarkan HTTP method
    switch (req.method) {
      case 'GET':
        return await getSettings(req, res, tenantId);
      case 'PUT':
        return await updateSettings(req, res, tenantId);
      default:
        return res.status(405).json({ 
          success: false, 
          error: 'Method tidak diizinkan' 
        });
    }
  } catch (err: any) {
    console.error('Error in settings API:', err);
    return res.status(500).json({
      success: false,
      error: 'Terjadi kesalahan pada server',
      message: err.message
    });
  }
}

/**
 * Mengambil pengaturan umum dari database
 */
async function getSettings(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    let settings = null;
    
    // Coba ambil dari database - temporarily commented until models are created
    /* 
    const settings = await prisma.generalSettings.findFirst({
      where: {
        tenantId,
      },
    });
    */
    
    // Jika tidak ada data di database, gunakan data mock
    if (!settings) {
      // Generate ID for mock data
      const mockId = `settings-${tenantId}`;
      
      // Combine mock data with tenant ID for the response
      settings = {
        id: mockId,
        tenantId,
        ...mockSettings,
        updatedAt: new Date(),
      };
    }
    
    // Map database fields to frontend expected format
    const mappedSettings = {
      id: settings.id,
      name: settings.businessName,
      address: settings.address,
      phone: settings.phone,
      email: settings.email,
      website: settings.website || '',
      taxId: settings.taxId,
      logo: settings.logoUrl,
      currency: settings.currency,
      language: settings.language,
      timezone: settings.timezone,
      theme: settings.theme?.primary 
              ? `${settings.theme.primary}-${settings.theme.secondary}` 
              : 'red-orange'
    };
    
    return res.status(200).json({
      success: true,
      data: mappedSettings,
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    
    // Fallback to mock data in case of error
    const mockId = `settings-${tenantId}`;
    const mappedSettings = {
      id: mockId,
      name: mockSettings.businessName,
      address: mockSettings.address,
      phone: mockSettings.phone,
      email: mockSettings.email,
      website: mockSettings.website || '',
      taxId: mockSettings.taxId,
      logo: mockSettings.logoUrl,
      currency: mockSettings.currency,
      language: mockSettings.language,
      timezone: mockSettings.timezone,
      theme: 'red-orange'
    };
    
    return res.status(200).json({
      success: true,
      data: mappedSettings,
    });
  }
}

/**
 * Memperbarui pengaturan umum di database
 */
async function updateSettings(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    const {
      name,
      address,
      phone,
      email,
      website,
      taxId,
      currency,
      language,
      timezone,
      theme
    } = req.body;
    
    // Validasi input
    if (!name || !address || !phone || !email) {
      return res.status(400).json({
        success: false,
        error: 'Nama bisnis, alamat, telepon, dan email wajib diisi'
      });
    }
    
    // Prepare theme object
    let themeObj = {
      primary: '#ef4444',
      secondary: '#f97316',
      gradient: 'from-red-600 to-orange-500'
    };
    
    if (theme && theme !== 'red-orange') {
      // Parse theme value (assumed format: primary-secondary)
      const [primary, secondary] = theme.split('-');
      themeObj = {
        primary: primary === 'red' ? '#ef4444' : primary === 'blue' ? '#3b82f6' : primary === 'green' ? '#22c55e' : '#8b5cf6',
        secondary: secondary === 'orange' ? '#f97316' : secondary === 'indigo' ? '#6366f1' : secondary === 'emerald' ? '#10b981' : '#d946ef',
        gradient: `from-${primary}-600 to-${secondary}-500`
      };
    }
    
    let updatedSettings;
    
    // Temporarily commented until models are created
    /*
    // Cek apakah data sudah ada
    const existingSettings = await prisma.generalSettings.findFirst({
      where: {
        tenantId,
      },
    });
    
    // Update atau create settings
    if (existingSettings) {
      updatedSettings = await prisma.generalSettings.update({
        where: {
          id: existingSettings.id,
        },
        data: {
          businessName: name,
          address,
          phone,
          email,
          website,
          taxId,
          currency,
          language,
          timezone,
          theme: themeObj,
          updatedAt: new Date(),
        },
      });
    } else {
      updatedSettings = await prisma.generalSettings.create({
        data: {
          tenantId,
          businessName: name,
          logoUrl: '/images/logo-pharmacy.png', // Default logo
          address,
          phone,
          email,
          website,
          taxId,
          currency,
          language,
          timezone,
          theme: themeObj,
        },
      });
    }
    */
    
    // Mock response for now
    updatedSettings = {
      id: `settings-${tenantId}`,
      tenantId,
      businessName: name,
      logoUrl: '/images/logo-pharmacy.png',
      address,
      phone,
      email,
      website,
      taxId,
      currency,
      language,
      timezone,
      theme: themeObj,
      updatedAt: new Date()
    };
    
    // Map to frontend format
    const mappedSettings = {
      id: updatedSettings.id,
      name: updatedSettings.businessName,
      address: updatedSettings.address,
      phone: updatedSettings.phone,
      email: updatedSettings.email,
      website: updatedSettings.website || '',
      taxId: updatedSettings.taxId,
      logo: updatedSettings.logoUrl,
      currency: updatedSettings.currency,
      language: updatedSettings.language,
      timezone: updatedSettings.timezone,
      theme: `${themeObj.primary}-${themeObj.secondary}`
    };
    
    return res.status(200).json({
      success: true,
      data: mappedSettings,
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    return res.status(500).json({
      success: false,
      error: 'Gagal memperbarui pengaturan'
    });
  }
}
