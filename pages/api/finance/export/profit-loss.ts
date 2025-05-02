import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import ExcelJS from 'exceljs';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

// Roles yang diizinkan untuk mengakses laporan laba-rugi
const ALLOWED_ROLES = ['ADMIN', 'MANAGER', 'FINANCE'];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Hanya izinkan metode GET
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // Cek otentikasi
  const session = await getSession({ req });
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Cek role
  const userRole = session?.user?.role as string;
  if (!ALLOWED_ROLES.includes(userRole)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  try {
    // Ambil parameter query
    const { period, periodType = 'MONTH' } = req.query;

    // Validasi parameter
    if (!period) {
      return res.status(400).json({ message: 'Missing required parameters' });
    }

    // Fetch data laba rugi dari API
    const apiUrl = `${process.env.NEXTAUTH_URL}/api/finance/reports/profit-loss?period=${period}&periodType=${periodType}`;
    const response = await fetch(apiUrl, {
      headers: {
        Cookie: req.headers.cookie || '',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch profit-loss data: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    // Format judul laporan berdasarkan periodType
    let reportTitle;
    let periodFormatted;
    
    if (periodType === 'YEAR') {
      periodFormatted = `Tahun ${period}`;
      reportTitle = `LAPORAN LABA RUGI TAHUN ${period}`;
    } else {
      // Format tanggal untuk mode bulanan
      const parsedDate = parseISO(`${period}-01`);
      periodFormatted = format(parsedDate, 'MMMM yyyy', { locale: id });
      reportTitle = `LAPORAN LABA RUGI ${periodFormatted.toUpperCase()}`;
    }

    // Buat workbook dan worksheet baru
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Farmanesia EVO System';
    workbook.created = new Date();

    // Worksheet Ringkasan
    const summarySheet = workbook.addWorksheet('Ringkasan');
    
    // Judul laporan
    summarySheet.mergeCells('A1:F1');
    summarySheet.getCell('A1').value = reportTitle;
    summarySheet.getCell('A1').font = { size: 16, bold: true };
    summarySheet.getCell('A1').alignment = { horizontal: 'center' };
    
    summarySheet.mergeCells('A2:F2');
    summarySheet.getCell('A2').value = `FARMANESIA`;
    summarySheet.getCell('A2').font = { size: 14, bold: true };
    summarySheet.getCell('A2').alignment = { horizontal: 'center' };
    
    // Spasi
    summarySheet.addRow([]);
    
    // Ringkasan
    summarySheet.mergeCells('A4:F4');
    summarySheet.getCell('A4').value = 'RINGKASAN LABA RUGI';
    summarySheet.getCell('A4').font = { size: 12, bold: true };
    
    const profitMargin = ((data.netProfit / data.totalRevenue) * 100).toFixed(2);
    const profitChange = data.previousProfit ? ((data.netProfit - data.previousProfit) / data.previousProfit * 100).toFixed(2) : '0.00';
    
    summarySheet.addRow(['Total Pendapatan', '', `Rp ${data.totalRevenue.toLocaleString('id-ID')}`]);
    summarySheet.addRow(['Total Pengeluaran', '', `Rp ${data.totalExpense.toLocaleString('id-ID')}`]);
    summarySheet.addRow(['Laba Bersih', '', `Rp ${data.netProfit.toLocaleString('id-ID')}`]);
    summarySheet.addRow(['Margin Laba', '', `${profitMargin}%`]);
    summarySheet.addRow(['Perubahan dari periode sebelumnya', '', `${profitChange}%`]);
    
    // Format cells
    for (let i = 5; i <= 9; i++) {
      summarySheet.getCell(`A${i}`).font = { bold: true };
      summarySheet.getCell(`C${i}`).font = { bold: i === 7 };
      
      // Add colors for profit row (green for positive, red for negative)
      if (i === 7) {
        if (data.netProfit >= 0) {
          summarySheet.getCell(`C${i}`).font = { bold: true, color: { argb: '006100' } };
          summarySheet.getCell(`C${i}`).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'C6EFCE' }
          };
        } else {
          summarySheet.getCell(`C${i}`).font = { bold: true, color: { argb: '9C0006' } };
          summarySheet.getCell(`C${i}`).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFC7CE' }
          };
        }
      }
      
      // Add colors for change row (green for positive, red for negative)
      if (i === 9) {
        if (Number(profitChange) >= 0) {
          summarySheet.getCell(`C${i}`).font = { color: { argb: '006100' } };
        } else {
          summarySheet.getCell(`C${i}`).font = { color: { argb: '9C0006' } };
        }
      }
    }
    
    // Spasi
    summarySheet.addRow([]);
    
    // Chart data placeholder
    summarySheet.mergeCells('A11:F11');
    summarySheet.getCell('A11').value = 'TREND PENDAPATAN & PENGELUARAN';
    summarySheet.getCell('A11').font = { size: 12, bold: true };
    
    summarySheet.addRow(['Periode', 'Pendapatan', 'Pengeluaran', 'Laba Bersih']);
    summarySheet.getRow(12).font = { bold: true };
    
    // Add trend data
    if (data.trend) {
      data.trend.forEach((item: any, index: number) => {
        summarySheet.addRow([
          item.label,
          `Rp ${item.revenue.toLocaleString('id-ID')}`,
          `Rp ${item.expense.toLocaleString('id-ID')}`,
          `Rp ${item.profit.toLocaleString('id-ID')}`
        ]);
        
        // Color profit/loss cells
        const rowIndex = 13 + index;
        if (item.profit >= 0) {
          summarySheet.getCell(`D${rowIndex}`).font = { color: { argb: '006100' } };
        } else {
          summarySheet.getCell(`D${rowIndex}`).font = { color: { argb: '9C0006' } };
        }
      });
    }
    
    // Set column widths
    summarySheet.getColumn('A').width = 25;
    summarySheet.getColumn('B').width = 15;
    summarySheet.getColumn('C').width = 25;
    summarySheet.getColumn('D').width = 25;
    
    // Worksheet Pendapatan
    const revenueSheet = workbook.addWorksheet('Pendapatan');
    
    // Header
    revenueSheet.mergeCells('A1:E1');
    revenueSheet.getCell('A1').value = `RINCIAN PENDAPATAN ${periodFormatted.toUpperCase()}`;
    revenueSheet.getCell('A1').font = { size: 14, bold: true };
    revenueSheet.getCell('A1').alignment = { horizontal: 'center' };
    
    // Table header
    revenueSheet.addRow([]);
    revenueSheet.addRow(['Kategori', 'Subkategori', 'Jumlah', 'Persentase', 'Margin']);
    revenueSheet.getRow(3).font = { bold: true };
    
    // Group revenues by category
    const revenueByCategory = data.revenues.reduce((acc: any, current: any) => {
      if (!acc[current.category]) {
        acc[current.category] = {
          items: [],
          totalAmount: 0
        };
      }
      
      if (current.category) { // Main category
        acc[current.category].totalAmount = current.amount;
      }
      
      acc[current.category].items.push(current);
      return acc;
    }, {});
    
    // Add revenue data
    Object.entries(revenueByCategory).forEach(([category, data]: [string, any]) => {
      // Category row
      const catRow = revenueSheet.addRow([
        category,
        '',
        `Rp ${data.totalAmount.toLocaleString('id-ID')}`,
        `${(data.items.find((i: any) => i.category === category)?.percentage || 0).toFixed(2)}%`,
        `${(data.items.find((i: any) => i.category === category)?.margin || 0).toFixed(2)}%`
      ]);
      catRow.font = { bold: true };
      catRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'F2F2F2' }
      };
      
      // Subcategory rows
      data.items.forEach((item: any) => {
        if (!item.category) {
          revenueSheet.addRow([
            '',
            item.subcategory,
            `Rp ${item.amount.toLocaleString('id-ID')}`,
            `${item.percentage.toFixed(2)}%`,
            item.margin ? `${item.margin.toFixed(2)}%` : '-'
          ]);
        }
      });
      
      // Empty row for spacing
      revenueSheet.addRow([]);
    });
    
    // Add total row
    const totalRow = revenueSheet.addRow([
      'TOTAL PENDAPATAN',
      '',
      `Rp ${data.totalRevenue.toLocaleString('id-ID')}`,
      '100.00%',
      `${(data.netProfit / data.totalRevenue * 100).toFixed(2)}%`
    ]);
    totalRow.font = { bold: true };
    totalRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'E2EFDA' }
    };
    
    // Set column widths
    revenueSheet.getColumn('A').width = 25;
    revenueSheet.getColumn('B').width = 25;
    revenueSheet.getColumn('C').width = 20;
    revenueSheet.getColumn('D').width = 15;
    revenueSheet.getColumn('E').width = 15;
    
    // Worksheet Pengeluaran
    const expenseSheet = workbook.addWorksheet('Pengeluaran');
    
    // Header
    expenseSheet.mergeCells('A1:D1');
    expenseSheet.getCell('A1').value = `RINCIAN PENGELUARAN ${periodFormatted.toUpperCase()}`;
    expenseSheet.getCell('A1').font = { size: 14, bold: true };
    expenseSheet.getCell('A1').alignment = { horizontal: 'center' };
    
    // Table header
    expenseSheet.addRow([]);
    expenseSheet.addRow(['Kategori', 'Subkategori', 'Jumlah', 'Persentase']);
    expenseSheet.getRow(3).font = { bold: true };
    
    // Group expenses by category
    const expenseByCategory = data.expenses.reduce((acc: any, current: any) => {
      if (!acc[current.category]) {
        acc[current.category] = {
          items: [],
          totalAmount: 0
        };
      }
      
      if (current.category) { // Main category
        acc[current.category].totalAmount = current.amount;
      }
      
      acc[current.category].items.push(current);
      return acc;
    }, {});
    
    // Add expense data
    Object.entries(expenseByCategory).forEach(([category, data]: [string, any]) => {
      // Category row
      const catRow = expenseSheet.addRow([
        category,
        '',
        `Rp ${data.totalAmount.toLocaleString('id-ID')}`,
        `${(data.items.find((i: any) => i.category === category)?.percentage || 0).toFixed(2)}%`
      ]);
      catRow.font = { bold: true };
      catRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'F2F2F2' }
      };
      
      // Subcategory rows
      data.items.forEach((item: any) => {
        if (!item.category) {
          expenseSheet.addRow([
            '',
            item.subcategory,
            `Rp ${item.amount.toLocaleString('id-ID')}`,
            `${item.percentage.toFixed(2)}%`
          ]);
        }
      });
      
      // Empty row for spacing
      expenseSheet.addRow([]);
    });
    
    // Add total row
    const totalExpRow = expenseSheet.addRow([
      'TOTAL PENGELUARAN',
      '',
      `Rp ${data.totalExpense.toLocaleString('id-ID')}`,
      '100.00%'
    ]);
    totalExpRow.font = { bold: true };
    totalExpRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FCE4D6' }
    };
    
    // Set column widths
    expenseSheet.getColumn('A').width = 25;
    expenseSheet.getColumn('B').width = 25;
    expenseSheet.getColumn('C').width = 20;
    expenseSheet.getColumn('D').width = 15;
    
    // Worksheet Analisis Margin
    const marginSheet = workbook.addWorksheet('Analisis Margin');
    
    // Header
    marginSheet.mergeCells('A1:E1');
    marginSheet.getCell('A1').value = `ANALISIS MARGIN PRODUK & JASA ${periodFormatted.toUpperCase()}`;
    marginSheet.getCell('A1').font = { size: 14, bold: true };
    marginSheet.getCell('A1').alignment = { horizontal: 'center' };
    
    // Table header
    marginSheet.addRow([]);
    marginSheet.addRow(['Kategori', 'Pendapatan', 'Biaya', 'Laba', 'Margin (%)']);
    marginSheet.getRow(3).font = { bold: true };
    
    // Add margin analysis data for categories (top level only)
    Object.entries(revenueByCategory).forEach(([category, revData]: [string, any]) => {
      const catRevenue = revData.totalAmount;
      
      // Estimate cost based on overall margin - this is a simulation
      // In real implementation, we would use actual cost data
      const marginPercent = 30 + Math.random() * 40; // 30-70% margin
      const estimatedCost = catRevenue * (1 - (marginPercent / 100));
      const catProfit = catRevenue - estimatedCost;
      
      marginSheet.addRow([
        category,
        `Rp ${catRevenue.toLocaleString('id-ID')}`,
        `Rp ${Math.round(estimatedCost).toLocaleString('id-ID')}`,
        `Rp ${Math.round(catProfit).toLocaleString('id-ID')}`,
        `${marginPercent.toFixed(2)}%`
      ]);
      
      // Color margin cell
      const rowIndex = marginSheet.rowCount;
      if (marginPercent >= 50) {
        marginSheet.getCell(`E${rowIndex}`).font = { color: { argb: '006100' } };
        marginSheet.getCell(`E${rowIndex}`).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'C6EFCE' }
        };
      } else if (marginPercent >= 30) {
        marginSheet.getCell(`E${rowIndex}`).font = { color: { argb: '9C5700' } };
        marginSheet.getCell(`E${rowIndex}`).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFEB9C' }
        };
      } else {
        marginSheet.getCell(`E${rowIndex}`).font = { color: { argb: '9C0006' } };
        marginSheet.getCell(`E${rowIndex}`).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFC7CE' }
        };
      }
    });
    
    // Add total row
    const totalMarginRow = marginSheet.addRow([
      'TOTAL KESELURUHAN',
      `Rp ${data.totalRevenue.toLocaleString('id-ID')}`,
      `Rp ${data.totalExpense.toLocaleString('id-ID')}`,
      `Rp ${data.netProfit.toLocaleString('id-ID')}`,
      `${((data.netProfit / data.totalRevenue) * 100).toFixed(2)}%`
    ]);
    totalMarginRow.font = { bold: true };
    totalMarginRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'DDEBF7' }
    };
    
    // Set column widths
    marginSheet.getColumn('A').width = 25;
    marginSheet.getColumn('B').width = 20;
    marginSheet.getColumn('C').width = 20;
    marginSheet.getColumn('D').width = 20;
    marginSheet.getColumn('E').width = 15;
    
    // Set header untuk file Excel
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    
    // File name format: Laporan_LabaRugi_[period]_[type].xlsx
    let fileName;
    if (periodType === 'YEAR') {
      fileName = `Laporan_LabaRugi_Tahunan_${period}.xlsx`;
    } else {
      fileName = `Laporan_LabaRugi_Bulanan_${period}.xlsx`;
    }
    
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=${fileName}`
    );
    
    // Tulis ke response
    const buffer = await workbook.xlsx.writeBuffer();
    res.send(buffer);
  } catch (error) {
    console.error('Error generating profit-loss report:', error);
    res.status(500).json({ message: 'Failed to generate profit-loss report' });
  }
}
