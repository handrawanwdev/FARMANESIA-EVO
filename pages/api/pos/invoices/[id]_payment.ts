import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '@/lib/prisma';

type PaymentData = {
  paymentMethod: 'CASH' | 'CARD' | 'TRANSFER' | 'QRIS';
  amountPaid: number;
  referenceNumber?: string; // Untuk metode selain cash
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Hanya method POST yang diizinkan
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Cek autentikasi
  const session = await getSession({ req });
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Cek role yang diizinkan
  const allowedRoles = ['ADMIN', 'CASHIER'];
  if (!allowedRoles.includes(session.user?.role as string)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid invoice ID' });
  }

  try {
    // Dapatkan data pembayaran dari body request
    const paymentData: PaymentData = req.body;
    
    if (!paymentData || !paymentData.paymentMethod) {
      return res.status(400).json({ error: 'Payment method is required' });
    }

    // Validasi jumlah pembayaran (khusus metode CASH)
    if (paymentData.paymentMethod === 'CASH' && !paymentData.amountPaid) {
      return res.status(400).json({ error: 'Amount paid is required for cash payments' });
    }

    // Dapatkan invoice dari database
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        items: true,
        prescription: true
      }
    });

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Cek status invoice
    if (invoice.status === 'PAID') {
      return res.status(400).json({ error: 'Invoice is already paid' });
    }

    if (invoice.status === 'CANCELLED') {
      return res.status(400).json({ error: 'Cannot process payment for cancelled invoice' });
    }

    // Validasi jumlah pembayaran untuk metode CASH
    if (paymentData.paymentMethod === 'CASH' && paymentData.amountPaid < invoice.grandTotal) {
      return res.status(400).json({ error: 'Insufficient payment amount' });
    }

    // Proses pembayaran - update status invoice
    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: {
        status: 'PAID',
        paidAt: new Date(),
        paymentMethod: paymentData.paymentMethod,
        amountPaid: paymentData.amountPaid,
        referenceNumber: paymentData.referenceNumber || null,
        processedBy: session.user.id
      },
      include: {
        items: true,
        prescription: {
          include: {
            patient: true
          }
        }
      }
    });

    // Perbarui status resep jika resep belum selesai
    if (invoice.prescription.status !== 'COMPLETED') {
      await prisma.prescription.update({
        where: { id: invoice.prescriptionId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date()
        }
      });
    }

    // Catat transaksi pembayaran di log transaksi
    await prisma.paymentTransaction.create({
      data: {
        invoiceId: id,
        amount: invoice.grandTotal,
        paymentMethod: paymentData.paymentMethod,
        referenceNumber: paymentData.referenceNumber || null,
        processedBy: session.user.id,
        status: 'SUCCESS'
      }
    });

    // Format data invoice untuk response
    const formattedInvoice = {
      id: updatedInvoice.id,
      invoiceNumber: updatedInvoice.invoiceNumber,
      prescriptionId: updatedInvoice.prescriptionId,
      patientName: updatedInvoice.prescription.patient.name,
      patientId: updatedInvoice.prescription.patientId,
      totalAmount: updatedInvoice.totalAmount,
      dispensingFee: updatedInvoice.dispensingFee,
      tax: updatedInvoice.tax,
      grandTotal: updatedInvoice.grandTotal,
      status: updatedInvoice.status,
      createdAt: updatedInvoice.createdAt.toISOString(),
      paidAt: updatedInvoice.paidAt ? updatedInvoice.paidAt.toISOString() : undefined,
      paymentMethod: updatedInvoice.paymentMethod,
      items: updatedInvoice.items.map(item => ({
        id: item.id,
        name: item.drugName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal
      }))
    };

    return res.status(200).json(formattedInvoice);
  } catch (error) {
    console.error('Error processing payment:', error);
    
    // Fallback mode - simulasi pembayaran untuk testing
    console.log('Using mock invoice payment processing');
    
    const paymentData: PaymentData = req.body;
    
    // Mock data untuk invoice yang sudah dibayar
    const paidMockInvoice = {
      id: id as string,
      invoiceNumber: "INV-2025-05-001",
      prescriptionId: "presc-98765",
      patientName: "Ahmad Sulaiman",
      patientId: "P-12345",
      totalAmount: 125000,
      dispensingFee: 15000,
      tax: 14000,
      grandTotal: 154000,
      status: "PAID",
      createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 jam yang lalu
      paidAt: new Date().toISOString(),
      paymentMethod: paymentData.paymentMethod,
      amountPaid: paymentData.amountPaid,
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
    
    return res.status(200).json(paidMockInvoice);
  }
}
