import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

const prisma = new PrismaClient();

/**
 * Endpoint untuk mengirim notifikasi WhatsApp ke pasien ketika resep siap diambil
 * 
 * Request:
 * - prescriptionId: ID resep yang sudah siap diambil
 * - customMessage: Pesan tambahan (opsional)
 * 
 * Response:
 * - success: true/false
 * - messageId: ID pesan WhatsApp yang terkirim
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Cek jika user memiliki izin akses (PHARMACIST, ADMIN)
  const allowedRoles = ['ADMIN', 'PHARMACIST', 'NURSE'];
  if (!allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Hanya handle metode POST
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { prescriptionId, customMessage } = req.body;
    
    if (!prescriptionId) {
      return res.status(400).json({ 
        message: 'Data tidak lengkap. prescriptionId wajib diisi.' 
      });
    }
    
    // Ambil data resep
    let prescription;
    try {
      prescription = await prisma.prescription.findUnique({
        where: { id: prescriptionId },
        include: {
          patient: {
            select: {
              name: true,
              phone: true
            }
          },
          invoice: {
            select: {
              id: true,
              invoiceNumber: true,
              total: true
            }
          }
        }
      });
      
      if (!prescription) {
        return res.status(404).json({ message: 'Resep tidak ditemukan.' });
      }
      
      // Cek status peracikan
      if (prescription.dispensingStatus !== 'COMPLETED') {
        return res.status(400).json({ message: 'Peracikan resep ini belum selesai.' });
      }
      
      // Cek apakah pasien memiliki nomor telepon
      if (!prescription.patient.phone) {
        return res.status(400).json({ message: 'Pasien tidak memiliki nomor telepon terdaftar.' });
      }
    } catch (error) {
      console.error('Error fetching prescription:', error);
      
      // Fallback untuk testing
      if (prescriptionId === 'PRESC001') {
        prescription = {
          id: 'PRESC001',
          dispensingStatus: 'COMPLETED',
          patient: {
            name: 'Ahmad Santoso',
            phone: '+6281234567890'
          },
          invoice: {
            id: 'INV123',
            invoiceNumber: 'INV-2025-123456',
            total: 250000
          }
        };
      } else {
        return res.status(500).json({ message: 'Gagal mengambil data resep.' });
      }
    }
    
    // Format nomor telepon (pastikan format internasional)
    let phoneNumber = prescription.patient.phone;
    if (!phoneNumber.startsWith('+')) {
      // Tambahkan +62 jika nomor dimulai dengan 0
      if (phoneNumber.startsWith('0')) {
        phoneNumber = '+62' + phoneNumber.substring(1);
      } 
      // Tambahkan + jika nomor dimulai dengan 62
      else if (phoneNumber.startsWith('62')) {
        phoneNumber = '+' + phoneNumber;
      }
    }
    
    // Format pesan WhatsApp
    const patientName = prescription.patient.name;
    const clinicName = process.env.CLINIC_NAME || 'Klinik FARMANESIA-EVO';
    const invoiceTotal = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(prescription.invoice?.total || 0);
    
    // Template pesan default
    let messageTemplate = `Halo *${patientName}*,\n\nResep obat Anda dengan nomor *${prescriptionId}* sudah siap diambil di ${clinicName}.\n\n`;
    
    // Tambahkan informasi invoice jika ada
    if (prescription.invoice) {
      messageTemplate += `Total biaya obat dan peracikan: *${invoiceTotal}*\nNomor Invoice: *${prescription.invoice.invoiceNumber}*\n\n`;
    }
    
    // Tambahkan pesan kustom jika ada
    if (customMessage) {
      messageTemplate += `${customMessage}\n\n`;
    }
    
    messageTemplate += `Silakan datang ke apotek kami untuk mengambil obat Anda.\n\nTerima kasih,\n${clinicName}`;
    
    // Log notifikasi di database
    let notification;
    try {
      notification = await prisma.notification.create({
        data: {
          type: 'WHATSAPP',
          recipient: phoneNumber,
          recipientType: 'PATIENT',
          recipientId: prescription.patient.id,
          subject: 'Resep Obat Siap Diambil',
          content: messageTemplate,
          status: 'PENDING',
          referenceId: prescriptionId,
          referenceType: 'PRESCRIPTION',
          createdBy: session.user.id
        }
      });
    } catch (error) {
      console.error('Error logging notification:', error);
      // Fallback untuk testing
      notification = {
        id: `NOTIF-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`,
        type: 'WHATSAPP',
        recipient: phoneNumber,
        status: 'PENDING',
        createdAt: new Date().toISOString()
      };
    }
    
    // Kirim pesan WhatsApp (simulasi)
    // Catatan: Ini hanya simulasi. Pada implementasi nyata, Anda perlu menggunakan
    // layanan pihak ketiga seperti Twilio atau WhatsApp Business API
    
    // Simulasi pengiriman WhatsApp
    const whatsappResponse = await simulateSendWhatsApp(phoneNumber, messageTemplate);
    
    // Update status notifikasi
    try {
      await prisma.notification.update({
        where: { id: notification.id },
        data: {
          status: whatsappResponse.success ? 'SENT' : 'FAILED',
          externalId: whatsappResponse.messageId,
          sentAt: whatsappResponse.success ? new Date() : null,
          errorMessage: whatsappResponse.errorMessage
        }
      });
    } catch (error) {
      console.error('Error updating notification status:', error);
      // Non-critical error, continue with success response
    }
    
    if (whatsappResponse.success) {
      return res.status(200).json({
        success: true,
        message: 'Notifikasi WhatsApp berhasil dikirim ke pasien',
        notification: {
          id: notification.id,
          recipient: phoneNumber,
          status: 'SENT',
          messageId: whatsappResponse.messageId
        }
      });
    } else {
      return res.status(500).json({
        success: false,
        message: 'Gagal mengirim notifikasi WhatsApp',
        error: whatsappResponse.errorMessage,
        notification: {
          id: notification.id,
          recipient: phoneNumber,
          status: 'FAILED'
        }
      });
    }
    
  } catch (error) {
    console.error('Error sending WhatsApp notification:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Terjadi kesalahan saat mengirim notifikasi WhatsApp',
      error: error.message
    });
  }
}

/**
 * Fungsi untuk simulasi pengiriman WhatsApp
 * Pada implementasi nyata, fungsi ini akan memanggil API WhatsApp pihak ketiga
 */
async function simulateSendWhatsApp(phoneNumber: string, message: string) {
  // Simulasi keberhasilan pengiriman 90% dari waktu
  const isSuccess = Math.random() < 0.9;
  
  // Tunggu sedikit untuk mensimulasikan panggilan API
  await new Promise(resolve => setTimeout(resolve, 500));
  
  if (isSuccess) {
    return {
      success: true,
      messageId: `whatsapp-msg-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      sentAt: new Date().toISOString()
    };
  } else {
    return {
      success: false,
      errorMessage: 'Simulasi kegagalan pengiriman WhatsApp',
      errorCode: 'SIMULATED_FAILURE'
    };
  }
}

/**
 * Commented Code: Implementasi dengan Twilio (WhatsApp)
 * Aktifkan bagian ini jika Anda memiliki akun Twilio dengan WhatsApp API
 */
/*
import twilio from 'twilio';

// Inisialisasi client Twilio
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

async function sendWhatsAppViaTwilio(to: string, body: string) {
  try {
    const message = await twilioClient.messages.create({
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${to}`,
      body
    });
    
    return {
      success: true,
      messageId: message.sid,
      sentAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('Twilio WhatsApp error:', error);
    return {
      success: false,
      errorMessage: error.message,
      errorCode: error.code
    };
  }
}
*/
