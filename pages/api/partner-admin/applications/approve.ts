import { NextApiRequest, NextApiResponse } from 'next';
import { authOptions } from '@/server/auth';
import { getServerSession } from 'next-auth/next';
import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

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
    const application = await prisma.partnerApplication.findUnique({
      where: { id: applicationId }
    });

    if (!application) {
      return res.status(404).json({ message: 'Aplikasi tidak ditemukan' });
    }

    if (application.status === 'approved') {
      return res.status(400).json({ message: 'Aplikasi sudah disetujui sebelumnya' });
    }

    // Generate password acak untuk user baru
    const tempPassword = generateRandomPassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 10);
    
    // Buat user/account baru untuk partner
    const user = await prisma.user.create({
      data: {
        email: application.ownerEmail,
        name: application.ownerName,
        role: 'partner',
        password: hashedPassword,
        emailVerified: new Date(),
      }
    });

    // Buat tenant/partner baru di database
    const tenantId = uuidv4();
    const newPartner = await prisma.partner.create({
      data: {
        id: tenantId,
        name: application.businessName,
        type: application.businessType === 'apotek_jaringan' ? 'cabang' : 'pusat',
        status: 'active',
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
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: user.id,
      }
    });

    // Buat subscription untuk partner
    await prisma.subscription.create({
      data: {
        partnerId: tenantId,
        plan: subscriptionPlan || 'basic',
        duration: parseInt(subscriptionDuration) || 1,
        startDate: new Date(),
        endDate: new Date(Date.now() + (parseInt(subscriptionDuration) || 1) * 30 * 24 * 60 * 60 * 1000),
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    });

    // Update status aplikasi
    await prisma.partnerApplication.update({
      where: { id: applicationId },
      data: {
        status: 'approved',
        reviewDate: new Date(),
        reviewedBy: session.user.email,
        approvalNotes: approvalNotes,
        partnerId: tenantId
      }
    });

    // Kirim email ke partner dengan informasi akses
    try {
      await sendWelcomeEmail(
        application.ownerEmail,
        application.ownerName,
        application.businessName,
        tempPassword
      );
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
      // Lanjutkan proses meskipun email gagal terkirim
    }

    return res.status(200).json({ 
      success: true, 
      message: 'Aplikasi disetujui dan akun partner berhasil dibuat',
      partnerId: tenantId,
      userId: user.id,
      temporaryPassword: tempPassword // Hanya untuk keperluan pengembangan, hapus saat produksi
    });
  } catch (error) {
    console.error('Error approving partner application:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan saat memproses aplikasi', error: error.message });
  }
}

/**
 * Generate password acak untuk user baru
 */
function generateRandomPassword() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
  let password = '';
  
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return password;
}

/**
 * Kirim email notifikasi persetujuan dan akses ke partner
 * Catatan: Implementasi dummy, perlu integrasi dengan layanan email aktual
 */
async function sendWelcomeEmail(email: string, name: string, businessName: string, password: string) {
  // Implementasi dummy, ganti dengan layanan email aktual
  console.log(`
    Sending welcome email to ${email}:
    
    Subject: Selamat Datang di Farmanesia - Aplikasi Anda Telah Disetujui!
    
    Halo ${name},
    
    Kami dengan senang hati memberitahukan bahwa aplikasi kemitraan ${businessName} telah disetujui!
    
    Anda sekarang dapat mengakses dashboard partner Farmanesia dengan detail berikut:
    
    URL Login: https://app.farmanesia.co.id/login
    Email: ${email}
    Password Sementara: ${password}
    
    Untuk alasan keamanan, segera ubah password Anda setelah login pertama.
    
    Jika Anda memiliki pertanyaan atau membutuhkan bantuan, jangan ragu untuk menghubungi tim dukungan kami di support@farmanesia.co.id.
    
    Salam,
    Tim Farmanesia
  `);
  
  return true;
}
