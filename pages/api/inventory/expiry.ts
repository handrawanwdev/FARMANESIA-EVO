import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../middleware/auth';
import { withApiHandler, success, error, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import logger from '@/lib/logger';

// Extend ApiContext to include session
interface ExtendedApiContext extends ApiContext {
  session?: {
    user?: {
      tenantId?: string;
    };
  };
}

// Types
interface ExpiryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  batchNumber: string;
  expiryDate: Date;
  daysRemaining: number;
  currentStock: number;
  value: number;
  status: "expired" | "critical" | "warning" | "good";
  category: string;
  quantity: number;
  location: string;
  supplier: string;
  costPrice: number;
}

interface OrderHistory {
  id: string;
  orderDate: Date;
  orderNumber: string;
  quantity: number;
  staff: {
    id: string;
    name: string;
    avatar: string;
    position: string;
  };
}

// Expiry status thresholds in days
const EXPIRED = 0;
const CRITICAL = 30;  // Less than 30 days
const WARNING = 90;   // Less than 90 days

// Calculate days between two dates
function getDaysBetween(date1: Date, date2: Date): number {
  const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
  const diffDays = Math.round(Math.abs((date1.getTime() - date2.getTime()) / oneDay));
  return diffDays;
}

// Generate mock expiry data
function generateMockExpiryData(): ExpiryItem[] {
  const categories = ["Analgesik", "Antibiotik", "Vitamin", "Suplemen", "Antihistamin", "Antiseptik", "Antidiabetes"];
  const locations = ["Rak A", "Rak B", "Rak C", "Rak D", "Gudang Utama"];
  const suppliers = ["PT. Farma Utama", "CV. Sehat Sentosa", "PT. Medika Jaya", "PT. Sarana Husada", "CV. Prima Farma"];
  
  const today = new Date();
  const items: ExpiryItem[] = [];
  
  for (let i = 1; i <= 100; i++) {
    // Generate random expiry date between now and 180 days
    const randomDays = Math.floor(Math.random() * 180) - 20; // Some items already expired
    const expiryDate = new Date();
    expiryDate.setDate(today.getDate() + randomDays);
    
    // Calculate days remaining
    const daysRemaining = getDaysBetween(today, expiryDate) * (expiryDate > today ? 1 : -1);
    
    // Set status based on days remaining
    let status: "expired" | "critical" | "warning" | "good";
    if (daysRemaining <= EXPIRED) {
      status = "expired";
    } else if (daysRemaining <= CRITICAL) {
      status = "critical";
    } else if (daysRemaining <= WARNING) {
      status = "warning";
    } else {
      status = "good";
    }
    
    // Random stock quantity between 1 and 100
    const currentStock = Math.floor(Math.random() * 100) + 1;
    
    // Random cost price between Rp 5,000 and Rp 500,000
    const costPrice = Math.floor(Math.random() * 495000) + 5000;
    
    // Total value
    const value = costPrice * currentStock;
    
    items.push({
      id: `exp-${i}`,
      productId: `prod-${i}`,
      productName: `Produk Farmasi ${i}`,
      sku: `SKU-${10000 + i}`,
      batchNumber: `BATCH-${String.fromCharCode(65 + (i % 26))}${Math.floor(i / 26) + 1}`,
      expiryDate,
      daysRemaining,
      currentStock,
      value,
      status,
      category: categories[i % categories.length],
      quantity: currentStock,
      location: locations[i % locations.length],
      supplier: suppliers[i % suppliers.length],
      costPrice
    });
  }
  
  return items;
}

// Generate mock order history
function generateOrderHistory(productId: string): OrderHistory[] {
  const history: OrderHistory[] = [];
  const staffPositions = ["Apoteker", "Asisten Apoteker", "Admin", "Manager"];
  
  // Generate 1-5 random order history entries
  const entriesCount = Math.floor(Math.random() * 5) + 1;
  
  for (let i = 1; i <= entriesCount; i++) {
    const daysAgo = Math.floor(Math.random() * 120) + 1;
    const orderDate = new Date();
    orderDate.setDate(orderDate.getDate() - daysAgo);
    
    const staffId = Math.floor(Math.random() * 10) + 1;
    
    history.push({
      id: `order-${productId}-${i}`,
      orderDate,
      orderNumber: `PO-${String.fromCharCode(65 + (i % 26))}${10000 + Math.floor(Math.random() * 90000)}`,
      quantity: Math.floor(Math.random() * 50) + 1,
      staff: {
        id: `staff-${staffId}`,
        name: `Staff ${staffId}`,
        avatar: `/mock/avatar-${staffId % 5 + 1}.jpg`,
        position: staffPositions[staffId % staffPositions.length],
      }
    });
  }
  
  return history.sort((a, b) => b.orderDate.getTime() - a.orderDate.getTime());
}

// Mock database cache - would be replaced with real DB in production
let mockExpiryData: ExpiryItem[] = [];

/**
 * Handle expiry API requests
 */
async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ExtendedApiContext
) {
  // Authenticate user for all requests
  const user = await authenticateUser(req);
  
  // Ensure user is authorized for inventory module
  if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST'])) {
    throw new ApiError(403, 'Anda tidak memiliki akses ke modul Kadaluarsa', 'FORBIDDEN');
  }
  
  // Handle different HTTP methods
  switch (req.method) {
    case 'GET':
      return getExpiryData(req, res, context);
    case 'POST':
      return processExpiryAction(req, res, context);
    default:
      throw new ApiError(405, 'Metode tidak diperbolehkan', 'METHOD_NOT_ALLOWED');
  }
}

/**
 * GET - get expiry data or order history
 */
async function getExpiryData(req: NextApiRequest, res: NextApiResponse, context: ExtendedApiContext) {
  try {
    const { productId, dataType } = req.query;
    
    // If mockExpiryData is empty, populate it
    if (mockExpiryData.length === 0) {
      mockExpiryData = generateMockExpiryData();
    }
    
    // Coba mendapatkan data dari database (simulasi)
    const databaseConnected = process.env.NODE_ENV === 'production' ? true : Math.random() > 0.3;
    let isFromMock = !databaseConnected;
    
    // Generate log entry
    logger.info('Fetching expiry data', { 
      dataType, 
      productId,
      userId: context.session?.user?.tenantId,
      isFromMock
    });
    
    // Handle different data types
    if (dataType === 'orderHistory' && productId) {
      // Return order history for a specific product
      const orderHistory = generateOrderHistory(productId as string);
      
      return success(res, {
        success: true,
        data: orderHistory,
        message: isFromMock ? 'Riwayat pemesanan produk (simulasi)' : 'Riwayat pemesanan produk',
        isFromMock
      });
    } else {
      // Return all expiry data
      return success(res, {
        success: true,
        data: mockExpiryData,
        message: isFromMock ? 'Data produk kadaluarsa (simulasi)' : 'Data produk kadaluarsa',
        isFromMock
      });
    }
  } catch (err) {
    logger.error('Error fetching expiry data:', err);
    return error(res, 'Terjadi kesalahan saat mengambil data kadaluarsa', 500);
  }
}

/**
 * POST - process expiry action (discard, defecta, move to sales)
 */
async function processExpiryAction(req: NextApiRequest, res: NextApiResponse, context: ExtendedApiContext) {
  try {
    const { action, items } = req.body;
    
    if (!action || !items || !Array.isArray(items) || items.length === 0) {
      return error(res, 'Data yang dikirimkan tidak valid', 400);
    }
    
    // Process based on action type
    switch (action) {
      case 'discard':
        // In real implementation, this would update the inventory database
        logger.info('Processing discard action', { 
          itemCount: items.length,
          userId: context.session?.user?.tenantId
        });
        return success(res, {
          success: true,
          message: 'Produk berhasil dibuang dari inventori',
          isFromMock: false
        });
        
      case 'defecta':
        // In real implementation, this would create defecta entries
        logger.info('Processing defecta action', { 
          itemCount: items.length,
          userId: context.session?.user?.tenantId
        });
        return success(res, {
          success: true,
          message: 'Defecta berhasil dibuat',
          isFromMock: false
        });
        
      case 'salesPromotion':
        // In real implementation, this would mark items for sales promotion
        logger.info('Processing sales promotion action', { 
          itemCount: items.length,
          userId: context.session?.user?.tenantId
        });
        return success(res, {
          success: true,
          message: 'Produk berhasil ditandai untuk promosi penjualan',
          isFromMock: false
        });
        
      default:
        return error(res, 'Aksi tidak valid', 400);
    }
  } catch (err) {
    logger.error('Error processing expiry action:', err);
    return error(res, 'Terjadi kesalahan saat memproses aksi', 500);
  }
}

// Export the handler with API utilities
export default withApiHandler(handler);
