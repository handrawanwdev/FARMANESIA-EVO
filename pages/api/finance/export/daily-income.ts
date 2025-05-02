import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '@/lib/prisma';
import { startOfDay, endOfDay, format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import ExcelJS from 'exceljs';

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
  const allowedRoles = ['ADMIN', 'CASHIER', 'MANAGER'];
  if (!allowedRoles.includes(session.user?.role as string)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  // Ambil tanggal dari query parameter
  const { date } = req.query;
  
  if (!date || typeof date !== 'string') {
    return res.status(400).json({ error: 'Date parameter is required' });
  }

  try {
    // Parse tanggal
    const parsedDate = parseISO(date);
    const startDate = startOfDay(parsedDate);
    const endDate = endOfDay(parsedDate);
    const formattedDate = format(parsedDate, 'dd MMMM yyyy', { locale: id });
    
    // Query data invoice dari database
    const invoices = await prisma.invoice.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate
        },
        status: 'PAID'
      },
      include: {
        prescription: {
          include: {
            patient: true
          }
        },
        items: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });
    
    // Inisialisasi data laporan
    let totalAmount = 0;
    const paymentCounts: Record<string, number> = {};
    const paymentAmounts: Record<string, number> = {};
    const drugSales: Record<string, { count: number; amount: number }> = {};
    
    // Format data invoice
    const formattedInvoices = invoices.map(invoice => {
      // Hitung data statistik
      totalAmount += invoice.grandTotal;
      
      // Hitung per metode pembayaran
      const paymentMethod = invoice.paymentMethod || 'CASH';
      paymentCounts[paymentMethod] = (paymentCounts[paymentMethod] || 0) + 1;
      paymentAmounts[paymentMethod] = (paymentAmounts[paymentMethod] || 0) + invoice.grandTotal;
      
      // Hitung penjualan per obat
      invoice.items.forEach(item => {
        if (!drugSales[item.drugName]) {
          drugSales[item.drugName] = { count: 0, amount: 0 };
        }
        drugSales[item.drugName].count += item.quantity;
        drugSales[item.drugName].amount += item.subtotal;
      });
      
      // Format waktu
      const invoiceTime = format(invoice.createdAt, 'HH:mm');
      
      return {
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        time: invoiceTime,
        patientName: invoice.prescription.patient.name,
        prescriptionId: invoice.prescriptionId,
        paymentMethod: invoice.paymentMethod,
        amount: invoice.grandTotal
      };
    });
    
    // Format payment methods
    const paymentMethods = Object.keys(paymentCounts).map(method => ({
      method,
      count: paymentCounts[method],
      amount: paymentAmounts[method]
    }));
    
    // Format top items
    const topItems = Object.entries(drugSales)
      .sort((a, b) => b[1].amount - a[1].amount)
      .slice(0, 10)
      .map(([name, data]) => ({
        name,
        count: data.count,
        amount: data.amount
      }));
    
    // Buat workbook Excel
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'FARMANESIA-EVO';
    workbook.lastModifiedBy = session.user?.name || 'System';
    workbook.created = new Date();
    workbook.modified = new Date();
    
    // Worksheet Ringkasan
    const summarySheet = workbook.addWorksheet('Ringkasan');
    
    // Judul laporan
    summarySheet.mergeCells('A1:F1');
    const titleCell = summarySheet.getCell('A1');
    titleCell.value = 'LAPORAN PENDAPATAN HARIAN';
    titleCell.font = { size: 16, bold: true };
    titleCell.alignment = { horizontal: 'center' };
    
    // Tanggal laporan
    summarySheet.mergeCells('A2:F2');
    const dateCell = summarySheet.getCell('A2');
    dateCell.value = formattedDate;
    dateCell.font = { size: 12, bold: true };
    dateCell.alignment = { horizontal: 'center' };
    
    // Data ringkasan
    summarySheet.addRow([]);
    summarySheet.addRow(['Ringkasan Pendapatan']);
    summarySheet.addRow(['Total Pendapatan', formatCurrency(totalAmount)]);
    summarySheet.addRow(['Jumlah Transaksi', `${formattedInvoices.length} transaksi`]);
    summarySheet.addRow(['Rata-rata per Transaksi', formatCurrency(formattedInvoices.length > 0 ? totalAmount / formattedInvoices.length : 0)]);
    
    // Style header ringkasan
    const summaryHeaderRow = summarySheet.getRow(4);
    summaryHeaderRow.font = { bold: true };
    summaryHeaderRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
    });
    
    // Metode Pembayaran
    summarySheet.addRow([]);
    summarySheet.addRow(['Metode Pembayaran']);
    summarySheet.addRow(['Metode', 'Jumlah Transaksi', 'Total']);
    
    // Data metode pembayaran
    paymentMethods.forEach(method => {
      const methodName = 
        method.method === 'CASH' ? 'Tunai' : 
        method.method === 'CARD' ? 'Kartu Debit/Kredit' : 
        method.method === 'TRANSFER' ? 'Transfer Bank' : 
        method.method === 'QRIS' ? 'QRIS' : method.method;
      
      summarySheet.addRow([methodName, method.count, formatCurrency(method.amount)]);
    });
    
    // Row total metode pembayaran
    const totalMethodRow = summarySheet.addRow(['Total', formattedInvoices.length, formatCurrency(totalAmount)]);
    totalMethodRow.font = { bold: true };
    
    // Style header metode pembayaran
    const methodHeaderRow = summarySheet.getRow(7);
    methodHeaderRow.font = { bold: true };
    methodHeaderRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
    });
    
    // Item Terlaris
    if (topItems.length > 0) {
      summarySheet.addRow([]);
      summarySheet.addRow(['Item Terlaris']);
      summarySheet.addRow(['Nama Item', 'Jumlah', 'Total']);
      
      // Data item terlaris
      topItems.forEach(item => {
        summarySheet.addRow([item.name, item.count, formatCurrency(item.amount)]);
      });
      
      // Style header item terlaris
      const topItemsStartRow = 9 + paymentMethods.length + 2;
      const topItemsHeaderRow = summarySheet.getRow(topItemsStartRow);
      topItemsHeaderRow.font = { bold: true };
      topItemsHeaderRow.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE0E0E0' }
        };
      });
    }
    
    // Worksheet Daftar Transaksi
    const transactionSheet = workbook.addWorksheet('Daftar Transaksi');
    
    // Judul worksheet transaksi
    transactionSheet.mergeCells('A1:F1');
    const transactionTitleCell = transactionSheet.getCell('A1');
    transactionTitleCell.value = 'DAFTAR TRANSAKSI HARIAN';
    transactionTitleCell.font = { size: 16, bold: true };
    transactionTitleCell.alignment = { horizontal: 'center' };
    
    // Tanggal laporan
    transactionSheet.mergeCells('A2:F2');
    const transactionDateCell = transactionSheet.getCell('A2');
    transactionDateCell.value = formattedDate;
    transactionDateCell.font = { size: 12, bold: true };
    transactionDateCell.alignment = { horizontal: 'center' };
    
    // Header transaksi
    transactionSheet.addRow([]);
    const transHeaderRow = transactionSheet.addRow(['Waktu', 'No. Invoice', 'Pasien', 'No. Resep', 'Metode Pembayaran', 'Jumlah']);
    transHeaderRow.font = { bold: true };
    transHeaderRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
    });
    
    // Data transaksi
    formattedInvoices.forEach(invoice => {
      const methodName = 
        invoice.paymentMethod === 'CASH' ? 'Tunai' : 
        invoice.paymentMethod === 'CARD' ? 'Kartu Debit/Kredit' : 
        invoice.paymentMethod === 'TRANSFER' ? 'Transfer Bank' : 
        invoice.paymentMethod === 'QRIS' ? 'QRIS' : invoice.paymentMethod;
      
      transactionSheet.addRow([
        invoice.time,
        invoice.invoiceNumber,
        invoice.patientName,
        invoice.prescriptionId,
        methodName,
        invoice.amount
      ]);
    });
    
    // Row total transaksi
    const totalTransRow = transactionSheet.addRow(['', '', '', '', 'TOTAL', totalAmount]);
    totalTransRow.font = { bold: true };
    totalTransRow.getCell(6).numFmt = '#,##0.00';
    
    // Set lebar kolom
    summarySheet.columns.forEach(column => {
      column.width = 20;
    });
    
    transactionSheet.columns.forEach(column => {
      column.width = 20;
    });
    
    // Format currency untuk kolom jumlah
    transactionSheet.getColumn(6).numFmt = '#,##0.00';
    
    // Buat buffer Excel
    const buffer = await workbook.xlsx.writeBuffer();
    
    // Set header untuk download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Laporan_Pendapatan_${date}.xlsx`);
    
    // Kirim file
    res.send(buffer);
  } catch (error) {
    console.error('Error generating Excel report:', error);
    return res.status(500).json({ error: 'Failed to generate report' });
  }
}

// Formatter untuk currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}
