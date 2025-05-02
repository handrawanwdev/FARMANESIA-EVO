import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '@/lib/prisma';
import { startOfMonth, endOfMonth, format, parseISO, subMonths } from 'date-fns';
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
  const allowedRoles = ['ADMIN', 'MANAGER'];
  if (!allowedRoles.includes(session.user?.role as string)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  // Ambil bulan dari query parameter
  const { month } = req.query;
  
  if (!month || typeof month !== 'string') {
    return res.status(400).json({ error: 'Month parameter is required (format: yyyy-MM)' });
  }

  try {
    // Fetch data laporan bulanan dari API internal
    const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/finance/reports/monthly-income?month=${month}`, {
      headers: {
        cookie: req.headers.cookie || '',
      },
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch monthly report data: ${response.status}`);
    }
    
    const reportData = await response.json();
    
    // Parse tanggal dari parameter
    const parsedMonth = parseISO(`${month}-01`);
    const formattedMonth = format(parsedMonth, 'MMMM yyyy', { locale: id });
    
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
    titleCell.value = 'LAPORAN PENDAPATAN BULANAN';
    titleCell.font = { size: 16, bold: true };
    titleCell.alignment = { horizontal: 'center' };
    
    // Bulan laporan
    summarySheet.mergeCells('A2:F2');
    const monthCell = summarySheet.getCell('A2');
    monthCell.value = formattedMonth;
    monthCell.font = { size: 12, bold: true };
    monthCell.alignment = { horizontal: 'center' };
    
    // Data ringkasan
    summarySheet.addRow([]);
    summarySheet.addRow(['Ringkasan Pendapatan']);
    summarySheet.addRow(['Total Pendapatan', formatCurrency(reportData.totalRevenue)]);
    summarySheet.addRow(['Jumlah Transaksi', `${reportData.totalTransactions} transaksi`]);
    summarySheet.addRow(['Rata-rata Harian', formatCurrency(reportData.averageDaily)]);
    
    if (reportData.comparison) {
      const comparisonTrend = reportData.comparison.trend === 'up' ? '▲' : 
                             reportData.comparison.trend === 'down' ? '▼' : '–';
      
      summarySheet.addRow([
        `Perbandingan dengan ${reportData.comparison.previousMonthLabel}`, 
        `${comparisonTrend} ${reportData.comparison.changePercentage}% (${formatCurrency(reportData.comparison.previousMonth)})`
      ]);
    }
    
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
    
    // Worksheet Pendapatan Harian
    const dailySheet = workbook.addWorksheet('Pendapatan Harian');
    
    // Judul worksheet harian
    dailySheet.mergeCells('A1:D1');
    const dailyTitleCell = dailySheet.getCell('A1');
    dailyTitleCell.value = 'PENDAPATAN HARIAN';
    dailyTitleCell.font = { size: 16, bold: true };
    dailyTitleCell.alignment = { horizontal: 'center' };
    
    // Bulan laporan
    dailySheet.mergeCells('A2:D2');
    const dailyMonthCell = dailySheet.getCell('A2');
    dailyMonthCell.value = formattedMonth;
    dailyMonthCell.font = { size: 12, bold: true };
    dailyMonthCell.alignment = { horizontal: 'center' };
    
    // Header tabel pendapatan harian
    dailySheet.addRow([]);
    const dailyHeaderRow = dailySheet.addRow(['Tanggal', 'Jumlah Transaksi', 'Pendapatan', 'Rata-rata per Transaksi']);
    dailyHeaderRow.font = { bold: true };
    dailyHeaderRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
    });
    
    // Data pendapatan harian
    let totalDailyRevenue = 0;
    let totalDailyTransactions = 0;
    
    reportData.dailyRevenue.forEach(day => {
      const avgPerTransaction = day.count > 0 ? day.amount / day.count : 0;
      
      dailySheet.addRow([
        day.date,
        day.count,
        day.amount,
        avgPerTransaction
      ]);
      
      totalDailyRevenue += day.amount;
      totalDailyTransactions += day.count;
    });
    
    // Row total pendapatan harian
    const totalDailyRow = dailySheet.addRow([
      'TOTAL',
      totalDailyTransactions,
      totalDailyRevenue,
      totalDailyTransactions > 0 ? totalDailyRevenue / totalDailyTransactions : 0
    ]);
    totalDailyRow.font = { bold: true };
    
    // Format currency untuk kolom nilai
    dailySheet.getColumn(3).numFmt = '#,##0.00';
    dailySheet.getColumn(4).numFmt = '#,##0.00';
    
    // Worksheet Kategori
    const categorySheet = workbook.addWorksheet('Kategori');
    
    // Judul worksheet kategori
    categorySheet.mergeCells('A1:C1');
    const categoryTitleCell = categorySheet.getCell('A1');
    categoryTitleCell.value = 'PENDAPATAN PER KATEGORI';
    categoryTitleCell.font = { size: 16, bold: true };
    categoryTitleCell.alignment = { horizontal: 'center' };
    
    // Bulan laporan
    categorySheet.mergeCells('A2:C2');
    const categoryMonthCell = categorySheet.getCell('A2');
    categoryMonthCell.value = formattedMonth;
    categoryMonthCell.font = { size: 12, bold: true };
    categoryMonthCell.alignment = { horizontal: 'center' };
    
    // Header tabel kategori
    categorySheet.addRow([]);
    const categoryHeaderRow = categorySheet.addRow(['Kategori', 'Pendapatan', 'Persentase']);
    categoryHeaderRow.font = { bold: true };
    categoryHeaderRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
    });
    
    // Data kategori
    let totalCategoryAmount = 0;
    
    reportData.categoryRevenue.forEach(category => {
      categorySheet.addRow([
        category.category,
        category.amount,
        `${category.percentage}%`
      ]);
      
      totalCategoryAmount += category.amount;
    });
    
    // Row total kategori
    const totalCategoryRow = categorySheet.addRow([
      'TOTAL',
      totalCategoryAmount,
      '100%'
    ]);
    totalCategoryRow.font = { bold: true };
    
    // Format currency untuk kolom nilai
    categorySheet.getColumn(2).numFmt = '#,##0.00';
    
    // Worksheet Metode Pembayaran
    const paymentSheet = workbook.addWorksheet('Metode Pembayaran');
    
    // Judul worksheet metode pembayaran
    paymentSheet.mergeCells('A1:C1');
    const paymentTitleCell = paymentSheet.getCell('A1');
    paymentTitleCell.value = 'PENDAPATAN PER METODE PEMBAYARAN';
    paymentTitleCell.font = { size: 16, bold: true };
    paymentTitleCell.alignment = { horizontal: 'center' };
    
    // Bulan laporan
    paymentSheet.mergeCells('A2:C2');
    const paymentMonthCell = paymentSheet.getCell('A2');
    paymentMonthCell.value = formattedMonth;
    paymentMonthCell.font = { size: 12, bold: true };
    paymentMonthCell.alignment = { horizontal: 'center' };
    
    // Header tabel metode pembayaran
    paymentSheet.addRow([]);
    const paymentHeaderRow = paymentSheet.addRow(['Metode Pembayaran', 'Pendapatan', 'Persentase']);
    paymentHeaderRow.font = { bold: true };
    paymentHeaderRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
    });
    
    // Data metode pembayaran
    let totalPaymentAmount = 0;
    
    reportData.paymentMethods.forEach(payment => {
      const methodName = 
        payment.method === 'CASH' ? 'Tunai' : 
        payment.method === 'CARD' ? 'Kartu Debit/Kredit' : 
        payment.method === 'TRANSFER' ? 'Transfer Bank' : 
        payment.method === 'QRIS' ? 'QRIS' : payment.method;
      
      paymentSheet.addRow([
        methodName,
        payment.amount,
        `${payment.percentage}%`
      ]);
      
      totalPaymentAmount += payment.amount;
    });
    
    // Row total metode pembayaran
    const totalPaymentRow = paymentSheet.addRow([
      'TOTAL',
      totalPaymentAmount,
      '100%'
    ]);
    totalPaymentRow.font = { bold: true };
    
    // Format currency untuk kolom nilai
    paymentSheet.getColumn(2).numFmt = '#,##0.00';
    
    // Set lebar kolom untuk semua sheet
    const sheets = [summarySheet, dailySheet, categorySheet, paymentSheet];
    sheets.forEach(sheet => {
      sheet.columns.forEach(column => {
        column.width = 20;
      });
    });
    
    // Buat buffer Excel
    const buffer = await workbook.xlsx.writeBuffer();
    
    // Set header untuk download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Laporan_Bulanan_${month}.xlsx`);
    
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
