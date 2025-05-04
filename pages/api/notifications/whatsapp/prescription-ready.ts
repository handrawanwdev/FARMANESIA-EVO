import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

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
  if (!session || !session.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Cek jika user memiliki izin akses (PHARMACIST, ADMIN)
  const allowedRoles = ['ADMIN', 'PHARMACIST', 'NURSE'];
  const userRole = (session.user as any).role || '';
  if (!allowedRoles.includes(userRole)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Hanya handle metode POST
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { prescriptionId, customMessage } = req.body;
    const userId = (session.user as any).id;
    const tenantId = (session.user as any).tenantId;
    
    if (!prescriptionId || !tenantId) {
      return res.status(400).json({ 
        message: 'Data tidak lengkap. prescriptionId dan tenantId wajib diisi.' 
      });
    }
    
    // Import adapter functions
    const { 
      getPrescriptionDetails 
    } = require('../../../../server/sequelize/adapters/pharmacy-adapter');
    
    const { 
      createNotification 
    } = require('../../../../server/sequelize/adapters/notifications-adapter');
    
    // Ambil data resep menggunakan Sequelize adapter
    let prescription;
    try {
      prescription = await getPrescriptionDetails(prescriptionId, tenantId);
      
      if (!prescription) {
        return res.status(404).json({
          success: false,
          message: 'Resep tidak ditemukan'
        });
      }
    } catch (error: any) {
      console.error('Error fetching prescription:', error);
      return res.status(500).json({
        success: false,
        message: 'Gagal mengambil data resep',
        error: error.message || 'Unknown error'
      });
    }
    
    // Jika tidak ada no. telepon, tidak bisa mengirim WhatsApp
    if (!prescription.patient?.phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'Pasien tidak memiliki nomor telepon yang terdaftar'
      });
    }
    
    // Format nomor telepon (pastikan diawali dengan kode negara)
    let phoneNumber = prescription.patient.phoneNumber;
    if (phoneNumber.startsWith('0')) {
      phoneNumber = '+62' + phoneNumber.substring(1);
    } else if (!phoneNumber.startsWith('+')) {
      phoneNumber = '+' + phoneNumber;
    }
    
    // Susun pesan WhatsApp
    const patientName = prescription.patient.name;
    const doctorName = prescription.doctor?.name || 'Dokter';
    const pharmacyName = prescription.tenant?.name || 'Apotek';
    const pickupLocation = prescription.tenant?.address || 'apotek kami';
    
    let message = `Halo ${patientName},\n\nResep dari ${doctorName} sudah siap diambil di ${pharmacyName}.\n\nSilakan datang ke ${pickupLocation} untuk mengambil obat Anda.`;
    
    if (customMessage) {
      message += `\n\nCatatan: ${customMessage}`;
    }
    
    message += '\n\nTerima kasih.';
    
    // Kirim pesan WhatsApp (simulasi)
    const whatsappResult = await simulateSendWhatsApp(phoneNumber, message);
    
    // Catat notifikasi ke database
    await createNotification({
      userId: prescription.patient.id,
      title: 'Resep Siap Diambil',
      message: `Resep Anda dari ${doctorName} sudah siap diambil`,
      type: 'INFO',
      sourceType: 'PRESCRIPTION',
      sourceId: prescriptionId,
      link: `/prescription/${prescriptionId}`,
      metadata: {
        prescriptionId,
        doctorName,
        whatsappSent: true,
        whatsappId: whatsappResult.messageId
      },
      tenantId
    });
    
    return res.status(200).json({
      success: true,
      messageId: whatsappResult.messageId,
      message: 'Notifikasi WhatsApp berhasil dikirim'
    });
    
  } catch (error: any) {
    console.error('Error processing WhatsApp notification:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengirim notifikasi WhatsApp',
      error: error.message || 'Unknown error'
    });
  }
}

/**
 * Fungsi untuk simulasi pengiriman WhatsApp
 * Pada implementasi nyata, fungsi ini akan memanggil API WhatsApp pihak ketiga
 */
async function simulateSendWhatsApp(phoneNumber: string, message: string) {
  console.log(`[SIMULATE] Sending WhatsApp to ${phoneNumber}`);
  console.log(`[SIMULATE] Message: ${message}`);
  
  // Simulasi delay pengiriman
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Generate ID pesan simulasi
  const messageId = 'WA' + Date.now() + Math.floor(Math.random() * 1000);
  
  return {
    success: true,
    messageId,
    status: 'sent',
    timestamp: new Date().toISOString()
  };
}

/**
 * Commented Code: Implementasi dengan Twilio (WhatsApp)
 * Aktifkan bagian ini jika Anda memiliki akun Twilio dengan WhatsApp API
 */
/* 
import twilio from 'twilio';

async function sendWhatsAppWithTwilio(to: string, body: string) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER;
  
  if (!accountSid || !authToken || !fromNumber) {
    throw new Error('Twilio credentials not configured');
  }
  
  const client = twilio(accountSid, authToken);
  
  const message = await client.messages.create({
    body,
    from: `whatsapp:${fromNumber}`,
    to: `whatsapp:${to}`
  });
  
  return {
    success: true,
    messageId: message.sid,
    status: message.status,
    timestamp: new Date().toISOString()
  };
}
*/
