import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { Approval } from '@/models/approvals';
import { Op } from 'sequelize';
import { format } from 'date-fns';

// Extended session user type
interface ExtendedUser {
  id?: string;
  name?: string;
  email?: string;
  image?: string;
  tenantId?: string;
  role?: string;
}

// Extended session type
interface ExtendedSession {
  user?: ExtendedUser;
  expires: string;
}

// Mock data sebagai fallback jika database tidak tersedia
const mockApprovals = {
  pending: [
    { 
      id: 'STCK-20250408-001', 
      type: 'stock_opname', 
      name: 'Stock Opname Apotek Utama', 
      submittedBy: 'Joko Susilo', 
      submitterRole: 'Apoteker',
      submittedAt: '2025-04-07T14:35:22',
      status: 'pending',
      statusColor: '#f97316', // Orange for pending items
      urgency: 'medium',
      urgencyColor: '#f97316', // Orange for medium urgency
      notes: 'Penyesuaian stok rutin bulan April 2025',
      summary: '120 produk, 5 dengan perbedaan signifikan'
    },
    // Sisa mock data dipertahankan untuk fallback
    { 
      id: 'PO-20250408-005', 
      type: 'purchase_order', 
      name: 'Order PT Kimia Farma #005', 
      submittedBy: 'Sinta Wijaya', 
      submitterRole: 'Staff Purchasing',
      submittedAt: '2025-04-08T09:17:45',
      status: 'pending',
      statusColor: '#f97316',
      urgency: 'high',
      urgencyColor: '#ef4444',
      notes: 'Pemesanan stok obat khusus pasien BPJS',
      summary: '15 produk, total Rp. 12.500.000'
    }
  ],
  recent: [
    { 
      id: 'STCK-20250405-045', 
      type: 'stock_opname', 
      name: 'Stock Opname Gudang Utama', 
      submittedBy: 'Ahmad Ridwan', 
      submitterRole: 'Kepala Gudang',
      submittedAt: '2025-04-05T10:15:22',
      approvedBy: 'Sarah Tanaka',
      approvedAt: '2025-04-05T14:30:12',
      status: 'approved',
      statusColor: '#ef4444',
      notes: 'Stock opname rutin bulan April 2025',
      summary: '230 produk, 8 dengan perbedaan signifikan'
    }
  ]
};

/**
 * Memeriksa apakah user memiliki permission yang diperlukan
 */
async function checkPermission(session: ExtendedSession, permission: string): Promise<boolean> {
  // Jika tidak ada session, user tidak memiliki permission
  if (!session || !session.user) return false;
  
  // Jika user adalah admin atau owner, berikan akses penuh
  if (session.user.role === 'admin' || session.user.role === 'owner') return true;
  
  // Untuk permission view, semua user dengan session valid dapat melihat data
  if (permission === 'approvals.view') return true;
  
  // Untuk permission lainnya, periksa role sesuai izin yang diperlukan
  if (permission === 'approvals.create') {
    return ['staff', 'supervisor', 'manager', 'director'].includes(session.user.role);
  }
  
  if (permission === 'approvals.approve') {
    return ['supervisor', 'manager', 'director'].includes(session.user.role);
  }
  
  if (permission === 'approvals.manage') {
    return ['manager', 'director'].includes(session.user.role);
  }
  
  return false;
}

/**
 * Handler untuk endpoint API approvals dengan Sequelize
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Validasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({
      success: false,
      error: 'Anda harus login untuk mengakses endpoint ini'
    });
  }

  // Extract tenant ID
  const tenantId = session.user?.tenantId || '';
  
  if (!tenantId) {
    return res.status(400).json({
      success: false,
      error: 'Tenant ID tidak valid'
    });
  }

  try {
    // Handle berbagai HTTP methods
    switch (req.method) {
      case 'GET':
        // Untuk GET, cukup permission view
        if (!(await checkPermission(session, 'approvals.view'))) {
          return res.status(403).json({
            success: false,
            error: 'Anda tidak memiliki izin untuk melihat data approval'
          });
        }
        return await handleGetApprovals(req, res, tenantId);
      
      case 'POST':
        // Untuk POST, perlu permission create
        if (!(await checkPermission(session, 'approvals.create'))) {
          return res.status(403).json({
            success: false,
            error: 'Anda tidak memiliki izin untuk membuat approval baru'
          });
        }
        return await handleCreateApproval(req, res, tenantId);
      
      case 'PUT':
        // Untuk PUT, perlu permission approve
        if (!(await checkPermission(session, 'approvals.approve'))) {
          return res.status(403).json({
            success: false,
            error: 'Anda tidak memiliki izin untuk menyetujui/menolak approval'
          });
        }
        
        // Periksa jika user memiliki otorisasi untuk tipe approval tertentu
        const { id } = req.query;
        const approval = await Approval.findOne({
          where: { id: id as string, tenantId }
        });
        
        if (!approval) {
          return res.status(404).json({
            success: false,
            error: 'Approval tidak ditemukan'
          });
        }
        
        // Pastikan user tidak menyetujui pengajuannya sendiri (conflict of interest)
        if (session.user?.name === approval.submittedBy) {
          return res.status(403).json({
            success: false,
            error: 'Anda tidak dapat menyetujui pengajuan yang Anda buat sendiri'
          });
        }
        
        return await handleUpdateApproval(req, res, tenantId, session);
      
      default:
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} tidak didukung`
        });
    }
  } catch (error) {
    console.error('Error di API approvals:', error);
    
    // Fallback ke mock data untuk GET requests jika database error
    if (req.method === 'GET') {
      return res.status(200).json({
        success: true,
        data: mockApprovals,
        fromMockData: true
      });
    }
    
    return res.status(500).json({
      success: false,
      error: 'Terjadi kesalahan pada server'
    });
  }
}

/**
 * Handle GET requests untuk approvals
 */
async function handleGetApprovals(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  const { type, status, urgency, startDate, endDate } = req.query;
  
  try {
    // Filter untuk approvals dengan status pending
    const pendingWhere: any = {
      status: 'pending',
      tenantId
    };
    
    // Filter untuk approvals dengan status selain pending (recent)
    const recentWhere: any = {
      status: {
        [Op.ne]: 'pending'
      },
      tenantId
    };
    
    // Tambahkan filter lainnya jika ada
    if (type) {
      pendingWhere.type = type;
      recentWhere.type = type;
    }
    
    if (urgency) {
      pendingWhere.urgency = urgency;
    }
    
    if (status && status !== 'pending') {
      recentWhere.status = status;
    }
    
    // Filter berdasarkan rentang tanggal jika diinginkan
    if (startDate && endDate) {
      const dateFilter = {
        [Op.between]: [new Date(startDate as string), new Date(endDate as string)]
      };
      
      pendingWhere.submittedAt = dateFilter;
      recentWhere.submittedAt = dateFilter;
    }
    
    // Dapatkan approvals pending
    const pendingApprovals = await Approval.findAll({
      where: pendingWhere,
      order: [['submittedAt', 'DESC']],
      limit: 10
    });
    
    // Dapatkan approvals yang sudah diproses
    const recentApprovals = await Approval.findAll({
      where: recentWhere,
      order: [['approvedAt', 'DESC']],
      limit: 10
    });
    
    // Format data ke struktur yang diharapkan frontend
    const formattedPending = pendingApprovals.map(approval => approval.toJSON());
    const formattedRecent = recentApprovals.map(approval => approval.toJSON());
    
    return res.status(200).json({
      success: true,
      data: {
        pending: formattedPending,
        recent: formattedRecent
      }
    });
  } catch (error) {
    console.error('Error getting approvals:', error);
    
    // Fallback ke mock data jika database error
    return res.status(200).json({
      success: true,
      data: mockApprovals,
      fromMockData: true
    });
  }
}

/**
 * Handle POST requests untuk membuat approval baru
 */
async function handleCreateApproval(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  const { type, name, submittedBy, submitterRole, notes, summary, urgency, relatedDataId, relatedDataType } = req.body;
  
  // Validasi input
  if (!type || !name || !submittedBy || !submitterRole) {
    return res.status(400).json({
      success: false,
      error: 'Data tidak lengkap. type, name, submittedBy, dan submitterRole diperlukan'
    });
  }
  
  try {
    // Tentukan warna berdasarkan urgency untuk konsistensi visual red-orange
    let urgencyColor = '#f97316'; // Default orange untuk medium urgency
    if (urgency === 'high') {
      urgencyColor = '#ef4444'; // Red untuk high urgency
    } else if (urgency === 'low') {
      urgencyColor = '#fb923c'; // Light orange untuk low urgency
    }
    
    // Buat approval baru
    const approval = await Approval.create({
      type,
      name,
      submittedBy,
      submitterRole,
      submittedAt: new Date(),
      status: 'pending',
      statusColor: '#f97316', // Orange untuk pending
      urgency: urgency || 'medium',
      urgencyColor,
      notes,
      summary,
      relatedDataId,
      relatedDataType,
      tenantId
    });
    
    return res.status(201).json({
      success: true,
      data: approval.toJSON()
    });
  } catch (error) {
    console.error('Error creating approval:', error);
    return res.status(500).json({
      success: false,
      error: 'Gagal membuat permintaan approval'
    });
  }
}

/**
 * Handle PUT requests untuk mengupdate status approval
 */
async function handleUpdateApproval(req: NextApiRequest, res: NextApiResponse, tenantId: string, session: ExtendedSession) {
  const { id } = req.query;
  const { status, notes, approvedBy } = req.body;
  
  if (!id || !status) {
    return res.status(400).json({
      success: false,
      error: 'ID dan status baru diperlukan'
    });
  }
  
  try {
    // Cari approval yang akan diupdate
    const approval = await Approval.findOne({
      where: {
        id: id as string,
        tenantId
      }
    });
    
    if (!approval) {
      return res.status(404).json({
        success: false,
        error: `Approval dengan ID ${id} tidak ditemukan`
      });
    }
    
    // Tentukan warna status berdasarkan red-orange theme
    let statusColor = '#ef4444'; // Red untuk approved
    if (status === 'rejected') {
      statusColor = '#b91c1c'; // Dark red untuk rejected
    }
    
    // Update approval
    await approval.update({
      status: status as 'approved' | 'rejected',
      statusColor,
      notes: notes ? `${approval.notes ? approval.notes + '\n\n' : ''}${notes}` : approval.notes,
      approvedBy: approvedBy || session.user.name,
      approvedAt: new Date()
    });
    
    return res.status(200).json({
      success: true,
      data: approval.toJSON()
    });
  } catch (error) {
    console.error('Error updating approval:', error);
    return res.status(500).json({
      success: false,
      error: 'Gagal mengupdate approval'
    });
  }
}
