import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import DummyDataGenerator from '@/utils/dummy-data-generator';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate user
    const user = await authenticateUser(req);
    
    // Ensure user has access
    if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST', 'CASHIER', 'STAFF'])) {
      return error(res, 'Anda tidak memiliki akses untuk data aktivitas', 403);
    }

    // Only allow GET method for this endpoint
    if (req.method !== 'GET') {
      return error(res, 'Metode tidak diperbolehkan', 405);
    }
    
    // Get limit from query (default: 10)
    const limit = parseInt(req.query.limit as string || '10', 10);
    
    // Get tenant ID from user or query
    const tenantId = req.query.tenantId as string || user.tenantId || 'default-tenant';
    
    // Generate dummies untuk berbagai jenis aktivitas
    const generator = new DummyDataGenerator(tenantId);
    
    // Get different data types to generate recent activities
    const transactions = generator.generateTransactions(5);
    const inventoryMovements = generator.generateInventoryMovements(5);
    const approvals = generator.generateApprovals(5);
    
    // Aggregate all activities
    const allActivities = [
      // Transaction activities
      ...transactions.map(tx => ({
        id: `act-${tx.id}`,
        type: 'transaction',
        message: `Transaksi ${tx.transactionNumber} sebesar ${formatCurrency(tx.total)} telah ${tx.status === 'completed' ? 'selesai' : tx.status === 'pending' ? 'tertunda' : 'dibatalkan'}`,
        time: formatDate(new Date(tx.date)),
        timestamp: new Date(tx.date).getTime(),
        relatedId: tx.id,
        modulePath: '/pos/transactions'
      })),
      
      // Inventory movement activities
      ...inventoryMovements.map(mov => ({
        id: `act-${mov.id}`,
        type: 'inventory',
        message: `${mov.type === 'in' ? 'Penambahan' : 'Pengurangan'} stok ${mov.productName}: ${mov.quantity} ${mov.unit} (${mov.description})`,
        time: formatDate(new Date(mov.date)),
        timestamp: new Date(mov.date).getTime(),
        relatedId: mov.id,
        modulePath: '/inventory/stock'
      })),
      
      // Approval activities
      ...approvals.pending.map(appr => ({
        id: `act-${appr.id}`,
        type: 'approval',
        message: `Persetujuan ${appr.name} menunggu persetujuan (urgensi: ${appr.urgency === 'high' ? 'tinggi' : appr.urgency === 'medium' ? 'sedang' : 'rendah'})`,
        time: formatDate(new Date(appr.submittedAt)),
        timestamp: new Date(appr.submittedAt).getTime(),
        relatedId: appr.id,
        modulePath: '/approvals'
      })),
      
      // Add some user activities
      {
        id: 'act-login-1',
        type: 'user',
        message: 'Pengguna Ahmad Fajar masuk ke sistem',
        time: formatDate(new Date(Date.now() - 60 * 60 * 1000)), // 1 jam yang lalu
        timestamp: Date.now() - 60 * 60 * 1000,
        relatedId: 'user-login',
        modulePath: '/users'
      },
      {
        id: 'act-shift-1',
        type: 'user',
        message: 'Shift baru dimulai untuk Budi Santoso (Kasir)',
        time: formatDate(new Date(Date.now() - 2 * 60 * 60 * 1000)), // 2 jam yang lalu
        timestamp: Date.now() - 2 * 60 * 60 * 1000,
        relatedId: 'shift-start',
        modulePath: '/shifts'
      },
      
      // Add some report activities
      {
        id: 'act-report-1',
        type: 'report',
        message: 'Laporan penjualan harian telah disiapkan',
        time: formatDate(new Date(Date.now() - 3 * 60 * 60 * 1000)), // 3 jam yang lalu
        timestamp: Date.now() - 3 * 60 * 60 * 1000,
        relatedId: 'daily-report',
        modulePath: '/reports/sales'
      },
      {
        id: 'act-report-2',
        type: 'report',
        message: 'Laporan inventaris bulanan telah dihasilkan',
        time: formatDate(new Date(Date.now() - 5 * 60 * 60 * 1000)), // 5 jam yang lalu
        timestamp: Date.now() - 5 * 60 * 60 * 1000,
        relatedId: 'inventory-report',
        modulePath: '/reports/inventory'
      }
    ];
    
    // Sort activities by timestamp (newest first)
    const sortedActivities = allActivities.sort((a, b) => b.timestamp - a.timestamp);
    
    // Apply limit
    const limitedActivities = sortedActivities.slice(0, limit);
    
    return success(res, limitedActivities);
  } catch (err) {
    console.error('Error generating recent activities:', err);
    return error(res, 'Terjadi kesalahan saat memuat aktivitas terbaru', 500);
  }
}

// Helper function to format currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

// Helper function to format date relative to now
function formatDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.round(diffMs / (1000 * 60));
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffMins < 60) {
    return `${diffMins} menit yang lalu`;
  } else if (diffHours < 24) {
    return `${diffHours} jam yang lalu`;
  } else if (diffDays < 7) {
    return `${diffDays} hari yang lalu`;
  } else {
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }
}

export default withApiHandler(handler);
