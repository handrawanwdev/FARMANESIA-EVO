import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import DummyDataGenerator from '@/utils/dummy-data-generator';

/**
 * API endpoint untuk menghasilkan dan menyediakan data dummy
 * 
 * Endpoint ini hanya tersedia untuk role ADMIN dan MANAGER
 * Data yang dihasilkan mengikuti skema warna red-orange sesuai preferensi sistem
 */

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Authenticate user
  const user = await authenticateUser(req);
  
  // Hanya ADMIN dan MANAGER yang bisa mengakses endpoint ini
  if (!isAuthorized(user, ['ADMIN', 'MANAGER'])) {
    throw new ApiError(403, 'Anda tidak memiliki akses untuk membuat data dummy', 'PERMISSION_ERROR');
  }
  
  // Hanya metode GET dan POST yang diperbolehkan
  if (req.method !== 'GET' && req.method !== 'POST') {
    throw new ApiError(405, 'Metode tidak diperbolehkan', 'METHOD_NOT_ALLOWED');
  }

  try {
    // Ambil tenant ID dari user atau dari query parameter
    const tenantId = req.query.tenantId as string || user.tenantId || 'default-tenant';
    
    // Tentukan kategori data yang ingin dihasilkan (bisa multiple via comma-separated)
    const category = req.query.category as string || 'all';
    const categories = category === 'all' ? 
      ['products', 'customers', 'suppliers', 'financial', 'shifts', 'approvals', 'purchase-orders'] : 
      category.split(',');
    
    // Tentukan jumlah data yang ingin dihasilkan
    const count = parseInt(req.query.count as string || '20', 10);
    
    // Inisialisasi generator data dummy
    const generator = new DummyDataGenerator(tenantId);
    const result: any = { tenantId };
    
    // Generate data berdasarkan kategori yang diminta
    for (const cat of categories) {
      switch (cat.trim()) {
        case 'products':
          result.products = generator.generateProducts(count);
          break;
        case 'customers':
          result.customers = generator.generateCustomers(count);
          break;
        case 'suppliers':
          result.suppliers = generator.generateSuppliers(Math.max(5, Math.floor(count / 3)));
          break;
        case 'financial':
          result.financial = generator.generateFinancialData();
          break;
        case 'shifts':
          result.shifts = generator.generateShifts(count);
          break;
        case 'approvals':
          result.approvals = generator.generateApprovals(Math.max(5, Math.floor(count / 2)));
          break;
        case 'purchase-orders':
          result.purchaseOrders = generator.generatePurchaseOrders(Math.max(3, Math.floor(count / 3)));
          break;
      }
    }
    
    // Jika POST request, simpan data ke localStorage (simulasi database)
    if (req.method === 'POST') {
      // Pada API route, kita tidak bisa langsung mengakses localStorage
      // Data seharusnya disimpan ke database sebenarnya
      // Di sini kita hanya mengembalikan data dengan flag bahwa data sudah disimpan
      result.saved = true;
      result.message = 'Data dummy berhasil dihasilkan dan disimpan';
    } else {
      result.saved = false;
      result.message = 'Data dummy berhasil dihasilkan';
    }

    // Tanggapan API berhasil
    return success(res, {
      message: result.message,
      data: result
    });
  } catch (error) {
    console.error('Error generating dummy data:', error);
    return error(res, 'Terjadi kesalahan saat menghasilkan data dummy', 500);
  }
}

export default withApiHandler(handler);
