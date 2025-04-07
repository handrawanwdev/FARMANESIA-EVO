import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { StocktakeItem, StocktakeSession } from '../services/stocktake-service';

/**
 * Menghasilkan ID unik untuk session stocktake
 */
export const generateStocktakeId = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `SO-${year}${month}-${random}`;
};

/**
 * Memformat tanggal untuk tampilan
 */
export const formatDate = (date: Date): string => {
  const options: Intl.DateTimeFormatOptions = { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  return date.toLocaleDateString('id-ID', options);
};

/**
 * Menghitung statistik stocktake
 */
export const calculateStocktakeStatistics = (items: StocktakeItem[]) => {
  const totalItems = items.length;
  const itemsWithVariance = items.filter(item => item.hasVariance).length;
  const totalVariance = items.reduce((sum, item) => sum + Math.abs(item.variance), 0);
  const totalValueVariance = items.reduce((sum, item) => {
    // Disini kita bisa menambahkan logika untuk menghitung nilai berdasarkan harga produk
    // Untuk saat ini kita hanya mengembalikan jumlah unit
    return sum + Math.abs(item.variance);
  }, 0);
  
  return {
    totalItems,
    itemsWithVariance,
    totalVariance,
    totalValueVariance
  };
};

/**
 * Mendapatkan warna berdasarkan status variance
 */
export const getVarianceStatusColor = (variance: number): { bg: string; text: string; border: string } => {
  if (variance === 0) {
    return { 
      bg: 'bg-blue-100', 
      text: 'text-blue-700', 
      border: 'border-blue-200' 
    };
  } else if (variance > 0) {
    return { 
      bg: 'bg-green-100', 
      text: 'text-green-700', 
      border: 'border-green-200' 
    };
  } else {
    return { 
      bg: 'bg-red-100', 
      text: 'text-red-700', 
      border: 'border-red-200' 
    };
  }
};

/**
 * Mendapatkan warna berdasarkan status stocktake
 */
export const getStatusColor = (status: string): { bg: string; text: string; border: string } => {
  switch (status) {
    case 'completed':
      return { 
        bg: 'bg-green-100', 
        text: 'text-green-700', 
        border: 'border-green-200' 
      };
    case 'pending':
      return { 
        bg: 'bg-amber-100', 
        text: 'text-amber-700', 
        border: 'border-amber-200' 
      };
    case 'draft':
      return { 
        bg: 'bg-blue-100', 
        text: 'text-blue-700', 
        border: 'border-blue-200' 
      };
    case 'cancelled':
      return { 
        bg: 'bg-red-100', 
        text: 'text-red-700', 
        border: 'border-red-200' 
      };
    default:
      return { 
        bg: 'bg-gray-100', 
        text: 'text-gray-700', 
        border: 'border-gray-200' 
      };
  }
};

/**
 * Mengekspor stocktake data ke PDF
 */
export const exportStocktakeToPdf = (session: StocktakeSession): void => {
  const doc = new jsPDF();
  
  // Add title and logo
  doc.setFontSize(18);
  doc.setTextColor(243, 109, 21); // Orange color
  doc.text('LAPORAN STOCK OPNAME', 105, 15, { align: 'center' });
  
  // Add orange line
  doc.setDrawColor(243, 109, 21);
  doc.setLineWidth(0.5);
  doc.line(14, 20, 196, 20);
  
  // Decorative element - orange circle in corner
  doc.setFillColor(243, 155, 30, 0.2); // Light orange with transparency
  doc.circle(200, 10, 20, 'F');
  
  // Add info with icon-like symbols
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  
  // ID and date info
  doc.text(`ID Stock Opname: ${session.id}`, 14, 30);
  doc.text(`Tanggal: ${formatDate(session.date)}`, 14, 35);
  doc.text(`Lokasi: ${session.location}`, 14, 40);
  doc.text(`Petugas: ${session.stocktakeBy}`, 14, 45);
  
  // Statistics box
  doc.setFillColor(255, 243, 224); // Light orange background
  doc.roundedRect(14, 50, 182, 20, 3, 3, 'F');
  
  const stats = calculateStocktakeStatistics(session.items);
  
  doc.text(`Total Produk: ${stats.totalItems}`, 20, 60);
  doc.text(`Produk dengan Selisih: ${stats.itemsWithVariance}`, 80, 60);
  doc.text(`Total Selisih Unit: ${stats.totalVariance}`, 150, 60);
  
  // Setup table
  const tableColumn = [
    "No", 
    "Produk", 
    "SKU", 
    "Unit", 
    "Stok Sistem", 
    "Stok Fisik", 
    "Selisih",
    "Keterangan"
  ];
  
  const tableRows: any[] = [];
  
  // Add table data
  session.items.forEach((item, index) => {
    const itemData = [
      index + 1,
      item.productName,
      item.sku || '-',
      item.unit,
      item.systemStock,
      item.physicalStock,
      item.variance,
      item.reason || '-'
    ];
    tableRows.push(itemData);
  });
  
  // @ts-ignore - jspdf-autotable types
  doc.autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 75,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { 
      fillColor: [243, 109, 21], // Orange header
      textColor: [255, 255, 255],
      fontStyle: 'bold'
    },
    columnStyles: {
      0: { cellWidth: 10 }, // No
      1: { cellWidth: 40 }, // Produk
      2: { cellWidth: 20 }, // SKU
      3: { cellWidth: 15 }, // Unit
      4: { cellWidth: 15 }, // Stok Sistem
      5: { cellWidth: 15 }, // Stok Fisik
      6: { cellWidth: 15 }, // Selisih
      7: { cellWidth: 25 }, // Keterangan
    },
    alternateRowStyles: {
      fillColor: [255, 243, 224] // Light orange background for alternate rows
    },
    // Customize cell styles based on variance
    didDrawCell: (data: any) => {
      if (data.section === 'body' && data.column.index === 6 && data.cell.raw !== 0) {
        // Apply color to variance cells
        const variance = data.cell.raw;
        if (variance > 0) {
          // Positive variance - green
          data.doc.setTextColor(46, 125, 50);
        } else if (variance < 0) {
          // Negative variance - red
          data.doc.setTextColor(198, 40, 40);
        }
      }
    }
  });
  
  // Add signature sections
  const finalY = (doc as any).lastAutoTable.finalY + 20;
  
  // Signature boxes
  const signatureWidth = 50;
  const signatureX1 = 30;
  const signatureX2 = 105 - (signatureWidth / 2);
  const signatureX3 = 180 - signatureWidth;
  
  // Signature lines
  doc.text("Dibuat oleh:", signatureX1, finalY);
  doc.text("Diperiksa oleh:", signatureX2, finalY);
  doc.text("Disetujui oleh:", signatureX3, finalY);
  
  // Signature lines
  doc.line(signatureX1, finalY + 25, signatureX1 + 40, finalY + 25);
  doc.line(signatureX2, finalY + 25, signatureX2 + 40, finalY + 25);
  doc.line(signatureX3, finalY + 25, signatureX3 + 40, finalY + 25);
  
  // Signature names and titles
  doc.text(session.stocktakeBy, signatureX1, finalY + 30);
  doc.text("Petugas Stock Opname", signatureX1, finalY + 35);
  
  doc.text("____________________", signatureX2, finalY + 30);
  doc.text("Apoteker Penanggung Jawab", signatureX2, finalY + 35);
  
  doc.text("____________________", signatureX3, finalY + 30);
  doc.text("Pimpinan Apotek", signatureX3, finalY + 35);
  
  // Footer with timestamp
  const timestamp = new Date().toLocaleString('id-ID');
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(`Dicetak pada: ${timestamp}`, 105, 285, { align: 'center' });
  
  // Save the PDF
  doc.save(`Stock_Opname_${session.id}.pdf`);
};

/**
 * Filter stocktake items berdasarkan kriteria
 */
export const filterStocktakeItems = (
  items: StocktakeItem[], 
  options: { 
    locationId?: string;
    showOnlyVariance?: boolean;
    categoryId?: string;
    searchQuery?: string;
  }
): StocktakeItem[] => {
  let filteredItems = [...items];
  
  // Filter by location
  if (options.locationId && options.locationId !== 'all') {
    filteredItems = filteredItems.filter(item => 
      item.locationId === options.locationId
    );
  }
  
  // Filter by variance
  if (options.showOnlyVariance) {
    filteredItems = filteredItems.filter(item => item.hasVariance);
  }
  
  // Filter by category
  if (options.categoryId && options.categoryId !== 'all') {
    filteredItems = filteredItems.filter(item => 
      item.categoryId === options.categoryId
    );
  }
  
  // Filter by search query
  if (options.searchQuery && options.searchQuery.trim() !== '') {
    const query = options.searchQuery.toLowerCase().trim();
    filteredItems = filteredItems.filter(item => 
      item.productName.toLowerCase().includes(query) ||
      item.sku.toLowerCase().includes(query)
    );
  }
  
  return filteredItems;
};

/**
 * Mengkonversi stocktake ke format CSV
 */
export const exportStocktakeToCsv = (session: StocktakeSession): string => {
  // Headers
  const headers = [
    'ID Produk',
    'Nama Produk',
    'SKU',
    'Unit',
    'Lokasi',
    'Kategori',
    'Stok Sistem',
    'Stok Fisik',
    'Selisih',
    'No. Batch',
    'Tanggal Kedaluwarsa',
    'Alasan Selisih',
    'Catatan'
  ].join(',');
  
  // Rows
  const rows = session.items.map(item => {
    // Format date if it exists
    const expiryDate = item.expiryDate ? formatDate(item.expiryDate) : '';
    
    return [
      item.productId,
      `"${item.productName.replace(/"/g, '""')}"`, // Escape quotes in CSV
      item.sku,
      item.unit,
      item.locationName || '',
      item.categoryName || '',
      item.systemStock,
      item.physicalStock,
      item.variance,
      item.batchNumber || '',
      expiryDate,
      item.reason || '',
      `"${(item.notes || '').replace(/"/g, '""')}"` // Escape quotes in CSV
    ].join(',');
  });
  
  // Combine headers and rows
  return [headers, ...rows].join('\n');
};

/**
 * Mengunduh file CSV
 */
export const downloadCsv = (content: string, filename: string): void => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  // Create download link
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
