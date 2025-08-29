import { NextApiRequest, NextApiResponse } from 'next';

// Mock purchase receipts data
const mockReceipts = [
  {
    id: 'RCP-001',
    receipt_number: 'RCP-2025-000001',
    purchase_order_id: 'PO-20250408-001',
    supplier_id: 'SUP-001',
    supplier_name: 'PT Kimia Farma',
    receipt_date: '2025-04-10T10:30:00',
    delivery_note_number: 'DN-2025-001',
    invoice_number: 'INV-2025-001',
    status: 'completed',
    total_items: 3,
    total_quantity: 1500,
    total_amount: 4500000,
    received_by: 'Sinta Wijaya',
    items: [
      { product_id: 'PRD-001', product_name: 'Paracetamol 500mg', quantity_ordered: 1000, quantity_received: 1000, quantity_accepted: 1000, unit_cost: 1500 },
      { product_id: 'PRD-002', product_name: 'Amoxicillin 500mg', quantity_ordered: 500, quantity_received: 500, quantity_accepted: 500, unit_cost: 3000 }
    ]
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    switch (req.method) {
      case 'GET':
        return res.status(200).json({
          success: true,
          data: mockReceipts,
          total: mockReceipts.length
        });
      
      case 'POST':
        return await handleCreatePurchaseReceipt(req, res);
      
      default:
        return res.status(405).json({ 
          success: false, 
          error: 'Method not allowed' 
        });
    }
  } catch (error) {
    console.error('Purchase receipts API error:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
}

async function handleCreatePurchaseReceipt(req: NextApiRequest, res: NextApiResponse) {
  try {
    const {
      purchase_order_id,
      supplier_id,
      delivery_note_number,
      invoice_number,
      notes,
      items = []
    } = req.body;

    // Validation
    if (!purchase_order_id) {
      return res.status(400).json({
        success: false,
        error: 'Purchase order ID is required'
      });
    }

    if (!supplier_id) {
      return res.status(400).json({
        success: false,
        error: 'Supplier ID is required'
      });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one item is required'
      });
    }

    // Calculate totals
    let totalQuantity = 0;
    let totalAmount = 0;
    const processedItems = items.map((item: any) => {
      const quantityReceived = parseFloat(item.quantity_received);
      const unitCost = parseFloat(item.unit_cost);
      const totalCost = quantityReceived * unitCost;
      
      totalQuantity += quantityReceived;
      totalAmount += totalCost;
      
      return {
        ...item,
        quantity_received: quantityReceived,
        unit_cost: unitCost,
        total_cost: totalCost,
        quantity_accepted: item.quantity_accepted || quantityReceived,
        quantity_rejected: item.quantity_rejected || 0,
        quality_status: item.quality_status || 'pending'
      };
    });

    // Create mock receipt
    const mockReceipt = {
      id: `RCP-${String(mockReceipts.length + 1).padStart(3, '0')}`,
      receipt_number: `RCP-2025-${String(Math.floor(Math.random() * 1000000)).padStart(6, '0')}`,
      purchase_order_id,
      supplier_id,
      supplier_name: 'PT Supplier Default',
      delivery_note_number,
      invoice_number,
      receipt_date: new Date().toISOString(),
      status: 'draft',
      total_items: items.length,
      total_quantity: totalQuantity,
      total_amount: totalAmount,
      notes,
      received_by: 'Current User',
      items: processedItems
    };

    mockReceipts.push(mockReceipt);

    return res.status(201).json({
      success: true,
      data: mockReceipt,
      message: 'Purchase receipt created successfully'
    });
  } catch (error) {
    console.error('Error creating purchase receipt:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}
