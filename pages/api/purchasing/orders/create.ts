import type { NextApiRequest, NextApiResponse } from 'next';
import { withSessionRoute } from '@/lib/session';
import { generateId } from '@/lib/utils';
import { format } from 'date-fns';

type ResponseData = {
  success: boolean;
  message?: string;
  order?: any;
};

// Mock handler untuk membuat purchase order baru
async function handler(req: NextApiRequest, res: NextApiResponse<ResponseData>) {
  // Hanya menerima POST request
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    // Verifikasi user session
    const user = req.session.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    // Ambil data dari request body
    const { supplier, items, notes } = req.body;

    if (!supplier || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid request data' });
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
      supplierId: 'sup-' + generateId('').substring(0, 6),
      supplierName: supplier,
      orderDate: today.toISOString(),
      expectedDelivery: format(new Date(today.setDate(today.getDate() + 10)), 'yyyy-MM-dd'),
      status: 'pending',
      totalAmount,
      notes: notes || '',
      items: items.map((item: any) => ({
        id: generateId('item'),
        productId: item.id,
        productName: item.name,
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice: item.price * item.quantity,
        uom: 'pcs'
      })),
      createdBy: user.name || 'Admin',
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

export default withSessionRoute(handler);
