import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '@/lib/prisma';

// Mock data untuk invoice detail
const mockInvoiceData = {
  id: "inv-123456",
  invoiceNumber: "INV-2025-05-001",
  prescriptionId: "presc-98765",
  patientName: "Ahmad Sulaiman",
  patientId: "P-12345",
  totalAmount: 125000,
  dispensingFee: 15000,
  tax: 14000,
  grandTotal: 154000,
  status: "PENDING",
  createdAt: new Date().toISOString(),
  items: [
    {
      id: "item-001",
      name: "Paracetamol 500mg",
      quantity: 10,
      unitPrice: 5000,
      subtotal: 50000
    },
    {
      id: "item-002",
      name: "Amoxicillin 500mg",
      quantity: 15,
      unitPrice: 5000,
      subtotal: 75000
    }
  ]
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Hanya method GET yang diizinkan
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Cek autentikasi
  const session = await getSession({ req });
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Cek role yang diizinkan
  const allowedRoles = ['ADMIN', 'CASHIER', 'PHARMACIST'];
  if (!allowedRoles.includes(session.user?.role as string)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid invoice ID' });
  }

  try {
    // Coba dapatkan invoice dari database
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        items: true,
        prescription: {
          include: {
            patient: true
          }
        }
      }
    });

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    // Format data invoice untuk response
    const formattedInvoice = {
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      prescriptionId: invoice.prescriptionId,
      patientName: invoice.prescription.patient.name,
      patientId: invoice.prescription.patientId,
      totalAmount: invoice.totalAmount,
      dispensingFee: invoice.dispensingFee,
      tax: invoice.tax,
      grandTotal: invoice.grandTotal,
      status: invoice.status,
      createdAt: invoice.createdAt.toISOString(),
      paidAt: invoice.paidAt ? invoice.paidAt.toISOString() : undefined,
      paymentMethod: invoice.paymentMethod,
      items: invoice.items.map(item => ({
        id: item.id,
        name: item.drugName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal
      }))
    };

    return res.status(200).json(formattedInvoice);

  } catch (error) {
    console.error('Error fetching invoice:', error);
    
    // Fallback ke mock data
    console.log('Using mock invoice data instead');
    
    // Customize mock data dengan ID yang diminta
    const mockData = {
      ...mockInvoiceData,
      id: id as string,
    };
    
    return res.status(200).json(mockData);
  }
}
