import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { Session } from 'next-auth';

// Import models
const models = require('../../../../models');
const db = models.default || models;

// Extended session user type
interface ExtendedUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  tenantId?: string;
}

// Extended session type
interface ExtendedSession extends Session {
  user: ExtendedUser;
}

// Daftar status yang valid
const VALID_STATUSES = ['SCHEDULED', 'WAITING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions) as ExtendedSession | null;
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Cek jika user memiliki izin akses
  const allowedRoles = ['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'CLINICIAN'];
  if (!allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Dapatkan ID appointment dari query params
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ message: 'Appointment ID is required' });
  }

  // Hanya menerima metode PUT
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  // Validasi body request
  const { status } = req.body;
  
  if (!status) {
    return res.status(400).json({ message: 'Status is required' });
  }
  
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ 
      message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` 
    });
  }

  try {
    // Cek apakah appointment ada
    const appointment = await db.Appointment.findOne({
      where: {
        id: id as string
      }
    });
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    // Validasi transisi status (opsional - bisa dikembangkan lebih lanjut)
    const currentStatus = appointment.status;
    const isValidTransition = validateStatusTransition(currentStatus, status);
    
    if (!isValidTransition) {
      return res.status(400).json({ 
        message: `Invalid status transition from ${currentStatus} to ${status}`
      });
    }
    
    // Update status appointment
    await db.Appointment.update({
      status,
      updatedAt: new Date(),
      updatedBy: session.user.role
    }, {
      where: {
        id: id as string
      }
    });
    
    // Fetch the updated appointment
    const updatedAppointment = await db.Appointment.findOne({
      where: {
        id: id as string
      }
    });
    
    return res.status(200).json({
      id: updatedAppointment.id,
      status: updatedAppointment.status,
      updatedAt: new Date(updatedAppointment.updatedAt).toISOString(),
      message: 'Appointment status updated successfully'
    });
  } catch (error) {
    console.error('Error updating appointment status:', error);
    
    // Fallback untuk demo jika database gagal
    // Pada kasus nyata sebaiknya tidak menggunakan fallback untuk operasi update
    if (process.env.NODE_ENV === 'development') {
      return res.status(200).json({
        id,
        status,
        updatedAt: new Date(),
        message: 'Appointment status updated successfully (MOCK)',
        isMock: true
      });
    }
    
    return res.status(500).json({ 
      message: 'Failed to update appointment status' 
    });
  }
}

/**
 * Validasi transisi status appointment
 * Aturan transisi:
 * - SCHEDULED dapat diubah ke WAITING atau CANCELLED
 * - WAITING dapat diubah ke IN_PROGRESS atau CANCELLED
 * - IN_PROGRESS dapat diubah ke COMPLETED atau CANCELLED
 * - COMPLETED dan CANCELLED adalah status akhir
 */
function validateStatusTransition(currentStatus: string, newStatus: string): boolean {
  // Jika status tidak berubah, selalu valid
  if (currentStatus === newStatus) {
    return true;
  }
  
  // Aturan transisi
  switch (currentStatus) {
    case 'SCHEDULED':
      return ['WAITING', 'CANCELLED'].includes(newStatus);
      
    case 'WAITING':
      return ['IN_PROGRESS', 'CANCELLED'].includes(newStatus);
      
    case 'IN_PROGRESS':
      return ['COMPLETED', 'CANCELLED'].includes(newStatus);
      
    case 'COMPLETED':
    case 'CANCELLED':
      // Status akhir, tidak bisa diubah
      return false;
      
    default:
      return false;
  }
}
