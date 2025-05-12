import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { format } from 'date-fns';

// Helper untuk generate ID
const generateId = (prefix: string = '') => {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).substr(2, 5)}`;
};

type ResponseData = {
  success: boolean;
  message?: string;
  order?: any;
};

// Handler untuk membuat purchase order baru
export default async function handler(req: NextApiRequest, res: NextApiResponse<ResponseData>) {
  // Hanya menerima POST request
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    // Verifikasi user session menggunakan next-auth (simplified for demo)
    let session;
    try {
      // In a real implementation, you would import authOptions from @/lib/auth
      // but we're simplifying for this demonstration
      session = await getServerSession();
    } catch (authError) {
      console.warn('Auth verification skipped:', authError);
    }
    
    // Jika tidak ada session dan bukan development mode, return unauthorized
    if (!session && process.env.NODE_ENV === 'production') {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    // Untuk development, tetap lanjutkan meskipun tanpa session
    const user = session?.user || { name: 'Development User' };

    // Ambil data dari request body - support both formats for backward compatibility
    const { 
      supplier, 
      supplierName, 
      supplierId, 
      items, 
      notes 
    } = req.body;
    
    // Determine which supplier name to use (support both formats)
    const actualSupplierName = supplierName || supplier;
    const actualSupplierId = supplierId || ('sup-' + generateId('').substring(0, 6));
    
    // Validate required fields
    if ((!actualSupplierName || !items || items.length === 0)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid request data: supplier/supplierName and items are required' 
      });
    }

    // Generate PO number dengan format PO/YYYYMMDD/XXXX
    const today = new Date();
    const dateStr = format(today, 'yyyyMMdd');
    const randomNum = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
    const poNumber = `PO/${dateStr}/${randomNum}`;

    // Hitung total amount
    const totalAmount = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    // Buat object purchase order
    const newOrder = {
      id: generateId('po'),
      poNumber,
      supplierId: actualSupplierId,
      supplierName: actualSupplierName,
      orderDate: today.toISOString(),
      expectedDelivery: req.body.expectedDelivery || format(new Date(today.setDate(today.getDate() + 10)), 'yyyy-MM-dd'),
      status: 'pending',
      totalAmount,
      notes: notes || '',
      items: items.map((item: any) => ({
        id: generateId('item'),
        productId: item.id || item.productId,
        productName: item.name || item.productName,
        quantity: item.quantity,
        unitPrice: item.price || item.unitPrice,
        totalPrice: (item.price || item.unitPrice) * item.quantity,
        uom: item.uom || 'pcs'
      })),
      createdBy: typeof user === 'object' && 'name' in user ? user.name : 'Admin',
      createdAt: today.toISOString()
    };

    // Di sini Anda akan menyimpan data ke database
    // Untuk contoh ini, kita hanya mengembalikan data baru

    return res.status(201).json({
      success: true,
      message: 'Purchase order created successfully',
      order: newOrder
    });
  } catch (error) {
    console.error('Error creating purchase order:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create purchase order'
    });
  }
}
