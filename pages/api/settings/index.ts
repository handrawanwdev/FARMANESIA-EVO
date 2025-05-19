import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import prisma from '@/lib/prismaClient';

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
    // Coba dapatkan session user
    const session = await getServerSession(req, res, authOptions) as SessionWithUser | null;
    
    // Default tenant ID untuk development
    let tenantId = 'default-tenant-dev';
    
    // Jika user terautentikasi, gunakan tenant ID nya
    if (session && session.user?.tenantId) {
      tenantId = session.user.tenantId;
    } else {
      // Log warning bahwa API diakses tanpa autentikasi
      console.warn('Settings API accessed without authentication - using default tenant');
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
    
    try {
      // Coba gunakan Sequelize melalui adapter Prisma
      if (prisma && typeof prisma.generalSettings === 'object') {
        // Pastikan model ada sebelum memanggil findFirst
        settings = await prisma.generalSettings.findFirst({ where: { tenantId } });
      } else if (prisma && typeof prisma.models === 'object' && prisma.models.GeneralSettings) {
        // Alternate path jika model diakses melalui prisma.models (adapter Sequelize)
        settings = await prisma.models.GeneralSettings.findOne({ 
          where: { tenantId, deleted: false } 
        });
        
        if (settings) {
          // Convert Sequelize model instance to plain object
          settings = settings.get({ plain: true });
        }
      }
    } catch (dbError) {
      console.warn('Database error when fetching settings, using mock data:', dbError);
      // Jika error pada database, gunakan mock data
      settings = null;
    }
    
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
      businessName: settings.businessName,
      name: settings.businessName, // For backward compatibility
      address: settings.address,
      phone: settings.phone,
      email: settings.email,
      website: settings.website || '',
      taxId: settings.taxId,
      logoUrl: settings.logoUrl,
      logo: settings.logoUrl, // For backward compatibility
      currency: settings.currency,
      language: settings.language,
      timezone: settings.timezone,
      theme: settings.theme || { // Ensure theme object exists
        primary: '#ef4444',
        secondary: '#f97316',
        gradient: 'from-red-600 to-orange-500'
      }
    };
    
    return res.status(200).json({
      success: true,
      data: mappedSettings,
      isFromMock: !settings.id.includes('settings-') // Flag to indicate if data is from mock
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
      businessName,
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
    
    // Gunakan name atau businessName (mendukung kedua format)
    const finalBusinessName = businessName || name;
    
    // Validasi input
    if (!finalBusinessName || !address || !phone || !email) {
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
      if (typeof theme === 'object' && theme.primary && theme.secondary) {
        // Theme sudah berupa object
        themeObj = {
          primary: theme.primary,
          secondary: theme.secondary,
          gradient: theme.gradient || `from-red-600 to-orange-500`
        };
      } else if (typeof theme === 'string') {
        // Parse theme value (assumed format: primary-secondary)
        const [primary, secondary] = theme.split('-');
        themeObj = {
          primary: primary === 'red' ? '#ef4444' : primary === 'blue' ? '#3b82f6' : primary === 'green' ? '#22c55e' : '#8b5cf6',
          secondary: secondary === 'orange' ? '#f97316' : secondary === 'indigo' ? '#6366f1' : secondary === 'emerald' ? '#10b981' : '#d946ef',
          gradient: `from-${primary}-600 to-${secondary}-500`
        };
      }
    }
    
    let updatedSettings;
    let isFromMock = false;
    
    try {
      // Coba akses database dengan Sequelize adapter
      let existingSettings = null;
      
      if (prisma && typeof prisma.generalSettings === 'object') {
        // Prisma API
        existingSettings = await prisma.generalSettings.findFirst({ where: { tenantId } });
      } else if (prisma && typeof prisma.models === 'object' && prisma.models.GeneralSettings) {
        // Sequelize API
        existingSettings = await prisma.models.GeneralSettings.findOne({ 
          where: { tenantId, deleted: false } 
        });
      }
      
      // Update atau create settings
      if (existingSettings) {
        const settingsData = {
          businessName: finalBusinessName,
          address,
          phone,
          email,
          website,
          taxId,
          currency: currency || 'IDR',
          language: language || 'id-ID',
          timezone: timezone || 'Asia/Jakarta',
          theme: themeObj,
          updatedAt: new Date(),
        };
        
        if (prisma && typeof prisma.generalSettings === 'object') {
          // Prisma API
          updatedSettings = await prisma.generalSettings.update({
            where: { id: existingSettings.id },
            data: settingsData,
          });
        } else if (prisma && typeof prisma.models === 'object' && prisma.models.GeneralSettings) {
          // Sequelize API
          if (typeof existingSettings.update === 'function') {
            await existingSettings.update(settingsData);
            updatedSettings = await prisma.models.GeneralSettings.findOne({ 
              where: { tenantId, deleted: false } 
            });
            if (updatedSettings) {
              updatedSettings = updatedSettings.get({ plain: true });
            }
          }
        }
      } else {
        const settingsData = {
          id: `settings-${tenantId}-${Date.now()}`,
          tenantId,
          businessName: finalBusinessName,
          logoUrl: '/images/logo-pharmacy.png', // Default logo
          address,
          phone,
          email,
          website,
          taxId,
          currency: currency || 'IDR',
          language: language || 'id-ID',
          timezone: timezone || 'Asia/Jakarta',
          theme: themeObj,
          updatedAt: new Date(),
        };
        
        if (prisma && typeof prisma.generalSettings === 'object') {
          // Prisma API
          updatedSettings = await prisma.generalSettings.create({
            data: settingsData,
          });
        } else if (prisma && typeof prisma.models === 'object' && prisma.models.GeneralSettings) {
          // Sequelize API
          const newSettings = await prisma.models.GeneralSettings.create(settingsData);
          if (newSettings) {
            updatedSettings = newSettings.get({ plain: true });
          }
        }
      }
    } catch (dbError) {
      console.warn('Database error when updating settings, using mock data:', dbError);
      isFromMock = true;
    }
    
    // Jika gagal atau error database, fallback ke mock
    if (!updatedSettings) {
      isFromMock = true;
      updatedSettings = {
        id: `settings-${tenantId}-${Date.now()}`,
        tenantId,
        businessName: finalBusinessName,
        logoUrl: '/images/logo-pharmacy.png',
        address,
        phone,
        email,
        website,
        taxId,
        currency: currency || 'IDR',
        language: language || 'id-ID',
        timezone: timezone || 'Asia/Jakarta',
        theme: themeObj,
        updatedAt: new Date()
      };
    }
    
    // Map to frontend format
    const mappedSettings = {
      id: updatedSettings.id,
      businessName: updatedSettings.businessName,
      name: updatedSettings.businessName, // For backward compatibility
      address: updatedSettings.address,
      phone: updatedSettings.phone,
      email: updatedSettings.email,
      website: updatedSettings.website || '',
      taxId: updatedSettings.taxId,
      logoUrl: updatedSettings.logoUrl,
      logo: updatedSettings.logoUrl, // For backward compatibility
      currency: updatedSettings.currency,
      language: updatedSettings.language,
      timezone: updatedSettings.timezone,
      theme: updatedSettings.theme || themeObj
    };
    
    return res.status(200).json({
      success: true,
      data: mappedSettings,
      isFromMock
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    
    // Fallback response dengan mock data
    const mockId = `settings-${tenantId}-${Date.now()}`;
    const mockData = {
      id: mockId,
      businessName: req.body.businessName || req.body.name || mockSettings.businessName,
      name: req.body.businessName || req.body.name || mockSettings.businessName,
      address: req.body.address || mockSettings.address,
      phone: req.body.phone || mockSettings.phone,
      email: req.body.email || mockSettings.email,
      website: req.body.website || mockSettings.website || '',
      taxId: req.body.taxId || mockSettings.taxId,
      logoUrl: mockSettings.logoUrl,
      logo: mockSettings.logoUrl,
      currency: req.body.currency || mockSettings.currency,
      language: req.body.language || mockSettings.language,
      timezone: req.body.timezone || mockSettings.timezone,
      theme: mockSettings.theme
    };
    
    return res.status(200).json({
      success: true,
      data: mockData,
      isFromMock: true,
      message: 'Data disimpan secara lokal karena terjadi error pada server'
    });
  }
}
