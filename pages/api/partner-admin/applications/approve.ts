import { NextApiRequest, NextApiResponse } from 'next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { getServerSession } from 'next-auth/next';
import db from '@/models';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'api-partner-approve' });

/**
 * API endpoint untuk menyetujui aplikasi partner dan membuat akun otomatis
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    // Verifikasi session admin
    const session = await getServerSession(req, res, authOptions);
    
    if (!session || !session.user || session.user.role !== 'admin') {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { applicationId, subscriptionPlan, subscriptionDuration, approvalNotes } = req.body;

    if (!applicationId) {
      return res.status(400).json({ message: 'Application ID diperlukan' });
    }

    // Ambil data aplikasi dari database
    const application = await db.PartnerApplication.findByPk(applicationId);

    if (!application) {
      return res.status(404).json({ message: 'Aplikasi tidak ditemukan' });
    }

    if (application.status === 'approved') {
      return res.status(400).json({ message: 'Aplikasi sudah disetujui sebelumnya' });
    }

    // Generate password acak untuk user baru
    const tempPassword = generateRandomPassword();
    const hashedPassword = await hashPassword(tempPassword);
    
    // Buat user untuk partner
    const user = await db.User.create({
      id: uuidv4(),
      name: application.ownerName,
      email: application.ownerEmail,
      password: hashedPassword,
      role: 'ADMIN_OPERASIONAL',
      status: 'active',
      emailVerified: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    // Buat entri partner baru
    const tenantId = uuidv4();
    const partner = await db.Partner.create({
      id: tenantId,
      name: application.businessName,
      type: application.businessType === 'apotek_jaringan' ? 'cabang' : 'pusat',
      status: 'active',
      location: `${application.city}, ${application.province}`,
      address: application.businessAddress,
      city: application.city,
      province: application.province,
      postalCode: application.postalCode,
      phone: application.businessPhone,
      email: application.businessEmail,
      ownerName: application.ownerName,
      businessLicenseNumber: application.businessLicenseNumber,
      pharmacistName: application.pharmacistName,
      pharmacistLicense: application.pharmacistLicense,
      userId: user.id,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    // Buat subscription untuk partner
    await db.Subscription.create({
      id: uuidv4(),
      partnerId: tenantId,
      plan: subscriptionPlan || 'basic',
      status: 'active',
      startDate: new Date(),
      endDate: new Date(Date.now() + (parseInt(subscriptionDuration) || 1) * 30 * 24 * 60 * 60 * 1000),
      renewalDate: new Date(Date.now() + (parseInt(subscriptionDuration) || 1) * 30 * 24 * 60 * 60 * 1000),
      price: getPlanPrice(subscriptionPlan || 'basic'),
      autoRenew: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Update status aplikasi menjadi approved
    await application.update({
      status: 'approved',
      reviewDate: new Date(),
      reviewedBy: session.user.email || '',
      approvalNotes: approvalNotes || '',
      partnerId: tenantId
    });
    
    // Kirim email selamat datang (implementasi dummy)
    await sendWelcomeEmail(
      application.ownerEmail,
      application.ownerName,
      application.businessName,
      tempPassword
    );
    
    apiLogger.info(`Partner application approved: ${applicationId}`, {
      partnerId: partner.id,
      applicationId
    });
    
    // Kirim response
    return res.status(200).json({
      success: true,
      partnerId: partner.id,
      userId: user.id,
      temporaryPassword: tempPassword,
      message: 'Aplikasi berhasil disetujui dan akun partner dibuat'
    });
    
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    apiLogger.error(`Error approving partner application`, { 
      error: errorMessage,
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return res.status(500).json({ 
      success: false,
      message: 'Gagal menyetujui aplikasi',
      error: errorMessage
    });
  }
}

/**
 * Generate password acak untuk user baru
 * @returns {string} Password acak
 */
function generateRandomPassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const length = 12;
  let password = '';
  
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return password;
}

/**
 * Mendapatkan harga paket berdasarkan jenis paket
 * @param {string} plan - Jenis paket subscription
 * @returns {number} Harga paket dalam Rupiah
 */
function getPlanPrice(plan: string): number {
  switch (plan.toLowerCase()) {
    case 'basic':
      return 299000;
    case 'pro':
      return 599000;
    case 'premium':
      return 999000;
    case 'enterprise':
      return 1999000;
    default:
      return 299000;
  }
}

/**
 * Hash password menggunakan crypto
 * @param {string} password - Password yang akan di-hash
 * @returns {Promise<string>} Password yang telah di-hash
 */
async function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    hash.update(password);
    resolve(hash.digest('hex'));
  });
}

/**
 * Kirim email notifikasi persetujuan dan akses ke partner
 * Catatan: Implementasi dummy, perlu integrasi dengan layanan email aktual
 * @param {string} email - Email partner
 * @param {string} name - Nama kontak partner
 * @param {string} businessName - Nama bisnis partner
 * @param {string} password - Password sementara
 * @returns {Promise<void>}
 */
async function sendWelcomeEmail(
  email: string, 
  name: string, 
  businessName: string, 
  password: string
): Promise<void> {
  // Dummmy implementation
  console.log(`Sending welcome email to ${email}`);
  console.log(`Subject: Selamat Datang di FARMANESIA-EVO!`);
  console.log(`Body: 
    Halo ${name},
    
    Selamat! Aplikasi ${businessName} Anda telah disetujui.
    
    Berikut adalah kredensial untuk login:
    Email: ${email}
    Password: ${password}
    
    Harap segera ganti password Anda setelah login pertama.
    
    Salam,
    Tim FARMANESIA-EVO
  `);
  
  // In a real implementation, this would use an email service
  return Promise.resolve();
}
