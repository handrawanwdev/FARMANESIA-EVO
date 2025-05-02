import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import ExcelJS from 'exceljs';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

// Roles yang diizinkan untuk mengakses laporan pengeluaran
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
    const { startDate, endDate, category, status } = req.query;

    // Validasi parameter
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Missing required parameters' });
    }

    // Siapkan query params untuk API expenses
    const queryParams = new URLSearchParams();
    queryParams.append('startDate', startDate as string);
    queryParams.append('endDate', endDate as string);
    
    if (category && category !== 'all') {
      queryParams.append('category', category as string);
    }
    
    if (status && status !== 'all') {
      queryParams.append('status', status as string);
    }

    // Fetch data pengeluaran dari API
    const apiUrl = `${process.env.NEXTAUTH_URL}/api/finance/expenses?${queryParams.toString()}`;
    const response = await fetch(apiUrl, {
      headers: {
        Cookie: req.headers.cookie || '',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch expenses: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const { expenses, categories, stats } = data;

    // Format tanggal untuk judul laporan
    const formattedStartDate = format(parseISO(startDate as string), 'dd MMMM yyyy', { locale: id });
    const formattedEndDate = format(parseISO(endDate as string), 'dd MMMM yyyy', { locale: id });

    // Buat workbook dan worksheet baru
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Farmanesia EVO System';
    workbook.created = new Date();

    // Worksheet Ringkasan
    const summarySheet = workbook.addWorksheet('Ringkasan Pengeluaran');
    
    // Judul laporan
    summarySheet.mergeCells('A1:G1');
    summarySheet.getCell('A1').value = 'LAPORAN PENGELUARAN FARMANESIA';
    summarySheet.getCell('A1').font = { size: 16, bold: true };
    summarySheet.getCell('A1').alignment = { horizontal: 'center' };
    
    summarySheet.mergeCells('A2:G2');
    summarySheet.getCell('A2').value = `Periode: ${formattedStartDate} - ${formattedEndDate}`;
    summarySheet.getCell('A2').font = { size: 12, bold: true };
    summarySheet.getCell('A2').alignment = { horizontal: 'center' };
    
    // Tambahkan filter jika ada
    let filterText = '';
    if (category && category !== 'all') {
      const categoryName = categories.find((c: any) => c.id === category)?.name || category;
      filterText += `Kategori: ${categoryName}`;
    }
    
    if (status && status !== 'all') {
      const statusMap: Record<string, string> = {
        'PENDING': 'Menunggu',
        'APPROVED': 'Disetujui',
        'PAID': 'Dibayar',
        'REJECTED': 'Ditolak'
      };
      filterText += filterText ? `, Status: ${statusMap[status as string] || status}` : `Status: ${statusMap[status as string] || status}`;
    }
    
    if (filterText) {
      summarySheet.mergeCells('A3:G3');
      summarySheet.getCell('A3').value = `Filter: ${filterText}`;
      summarySheet.getCell('A3').font = { size: 11, italic: true };
      summarySheet.getCell('A3').alignment = { horizontal: 'center' };
    }
    
    // Spasi
    summarySheet.addRow([]);
    
    // Ringkasan statistik
    summarySheet.addRow(['Ringkasan Statistik']);
    summarySheet.lastRow!.font = { bold: true };
    summarySheet.addRow(['Total Pengeluaran', '', `Rp ${stats.totalAmount.toLocaleString('id-ID')}`]);
    summarySheet.addRow(['Pengeluaran Tertinggi', '', `Rp ${stats.highestAmount.toLocaleString('id-ID')}`]);
    summarySheet.addRow(['Pengeluaran Terendah', '', `Rp ${stats.lowestAmount.toLocaleString('id-ID')}`]);
    summarySheet.addRow(['Jumlah Transaksi', '', `${stats.totalCount}`]);
    summarySheet.addRow(['Rata-rata Pengeluaran', '', `Rp ${stats.averageAmount.toLocaleString('id-ID')}`]);
    
    // Breakdown by Status
    summarySheet.addRow([]);
    summarySheet.addRow(['Breakdown Berdasarkan Status']);
    summarySheet.lastRow!.font = { bold: true };
    
    summarySheet.addRow(['Status', 'Jumlah Transaksi', 'Total Pengeluaran']);
    for (const status of Object.keys(stats.byStatus)) {
      summarySheet.addRow([
        status === 'PENDING' ? 'Menunggu' :
        status === 'APPROVED' ? 'Disetujui' :
        status === 'PAID' ? 'Dibayar' :
        status === 'REJECTED' ? 'Ditolak' : status,
        stats.byStatus[status].count,
        `Rp ${stats.byStatus[status].amount.toLocaleString('id-ID')}`
      ]);
    }
    
    // Breakdown by Category
    summarySheet.addRow([]);
    summarySheet.addRow(['Breakdown Berdasarkan Kategori']);
    summarySheet.lastRow!.font = { bold: true };
    
    summarySheet.addRow(['Kategori', 'Jumlah Transaksi', 'Total Pengeluaran']);
    for (const category of Object.keys(stats.byCategory)) {
      const categoryName = categories.find((c: any) => c.id === category)?.name || category;
      summarySheet.addRow([
        categoryName,
        stats.byCategory[category].count,
        `Rp ${stats.byCategory[category].amount.toLocaleString('id-ID')}`
      ]);
    }
    
    // Styling
    summarySheet.getColumn(1).width = 25;
    summarySheet.getColumn(2).width = 20;
    summarySheet.getColumn(3).width = 25;
    
    // Worksheet Detail Pengeluaran
    const detailSheet = workbook.addWorksheet('Detail Pengeluaran');
    
    // Header detail
    detailSheet.addRow([
      'No.',
      'Tanggal',
      'Nomor Referensi',
      'Deskripsi',
      'Kategori',
      'Jumlah',
      'Metode Pembayaran',
      'Status',
      'Dibuat Oleh'
    ]);
    
    // Format header
    detailSheet.getRow(1).font = { bold: true };
    detailSheet.getRow(1).alignment = { horizontal: 'center' };
    
    // Isi data detail
    expenses.forEach((expense: any, index: number) => {
      const paymentMethodMap: Record<string, string> = {
        'CASH': 'Kas/Tunai',
        'TRANSFER': 'Transfer Bank',
        'CARD': 'Kartu Kredit/Debit'
      };
      
      const statusMap: Record<string, string> = {
        'PENDING': 'Menunggu',
        'APPROVED': 'Disetujui',
        'PAID': 'Dibayar',
        'REJECTED': 'Ditolak'
      };
      
      detailSheet.addRow([
        index + 1,
        expense.formattedDate,
        expense.reference,
        expense.description,
        expense.category || categories.find((c: any) => c.id === expense.categoryId)?.name || expense.categoryId,
        `Rp ${expense.amount.toLocaleString('id-ID')}`,
        paymentMethodMap[expense.paymentMethod] || expense.paymentMethod,
        statusMap[expense.status] || expense.status,
        expense.createdBy
      ]);
    });
    
    // Format kolom
    detailSheet.getColumn(1).width = 5;
    detailSheet.getColumn(2).width = 20;
    detailSheet.getColumn(3).width = 20;
    detailSheet.getColumn(4).width = 40;
    detailSheet.getColumn(5).width = 20;
    detailSheet.getColumn(6).width = 20;
    detailSheet.getColumn(7).width = 20;
    detailSheet.getColumn(8).width = 15;
    detailSheet.getColumn(9).width = 20;
    
    // Set header untuk file Excel
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Laporan_Pengeluaran_${format(parseISO(startDate as string), 'yyyyMMdd')}_${format(parseISO(endDate as string), 'yyyyMMdd')}.xlsx`
    );
    
    // Tulis ke response
    const buffer = await workbook.xlsx.writeBuffer();
    res.send(buffer);
  } catch (error) {
    console.error('Error generating expenses report:', error);
    res.status(500).json({ message: 'Failed to generate expenses report' });
  }
}
