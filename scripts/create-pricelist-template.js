const XLSX = require('xlsx');
const path = require('path');

// Create pricelist template data
const templateData = [
  {
    'Supplier ID': 'S001',
    'Supplier Name': 'PT Pharma Indonesia',
    'Product ID': 'P001',
    'Product Name': 'Paracetamol 500mg',
    'SKU': 'MED-PCT-500',
    'Price': 2500,
    'Unit': 'Strip',
    'Min Order': 10,
    'Valid From': '2025-01-01',
    'Valid To': '2025-12-31',
    'Status': 'active'
  },
  {
    'Supplier ID': 'S001',
    'Supplier Name': 'PT Pharma Indonesia',
    'Product ID': 'P002',
    'Product Name': 'Amoxicillin 500mg',
    'SKU': 'MED-AMX-500',
    'Price': 4500,
    'Unit': 'Strip',
    'Min Order': 5,
    'Valid From': '2025-01-01',
    'Valid To': '2025-12-31',
    'Status': 'active'
  },
  {
    'Supplier ID': '',
    'Supplier Name': '',
    'Product ID': '',
    'Product Name': '',
    'SKU': '',
    'Price': '',
    'Unit': '',
    'Min Order': '',
    'Valid From': '',
    'Valid To': '',
    'Status': 'active'
  }
];

// Create workbook
const wb = XLSX.utils.book_new();

// Create worksheet with template data
const ws = XLSX.utils.json_to_sheet(templateData);

// Set column widths
const colWidths = [
  { wch: 12 }, // Supplier ID
  { wch: 25 }, // Supplier Name
  { wch: 12 }, // Product ID
  { wch: 30 }, // Product Name
  { wch: 15 }, // SKU
  { wch: 10 }, // Price
  { wch: 10 }, // Unit
  { wch: 10 }, // Min Order
  { wch: 12 }, // Valid From
  { wch: 12 }, // Valid To
  { wch: 10 }  // Status
];
ws['!cols'] = colWidths;

// Add worksheet to workbook
XLSX.utils.book_append_sheet(wb, ws, 'Pricelist Template');

// Create instructions sheet
const instructionsData = [
  { Field: 'Supplier ID', Description: 'ID supplier (contoh: S001, S002)', Required: 'Ya', Example: 'S001' },
  { Field: 'Supplier Name', Description: 'Nama supplier/PBF', Required: 'Ya', Example: 'PT Pharma Indonesia' },
  { Field: 'Product ID', Description: 'ID produk dari sistem inventory', Required: 'Ya', Example: 'P001' },
  { Field: 'Product Name', Description: 'Nama produk obat/alkes', Required: 'Ya', Example: 'Paracetamol 500mg' },
  { Field: 'SKU', Description: 'Stock Keeping Unit / kode produk', Required: 'Ya', Example: 'MED-PCT-500' },
  { Field: 'Price', Description: 'Harga per unit (dalam Rupiah)', Required: 'Ya', Example: '2500' },
  { Field: 'Unit', Description: 'Satuan produk', Required: 'Ya', Example: 'Strip, Box, Botol' },
  { Field: 'Min Order', Description: 'Minimum order quantity', Required: 'Ya', Example: '10' },
  { Field: 'Valid From', Description: 'Tanggal mulai berlaku (YYYY-MM-DD)', Required: 'Ya', Example: '2025-01-01' },
  { Field: 'Valid To', Description: 'Tanggal berakhir (YYYY-MM-DD)', Required: 'Ya', Example: '2025-12-31' },
  { Field: 'Status', Description: 'Status pricelist', Required: 'Ya', Example: 'active atau inactive' }
];

const wsInstructions = XLSX.utils.json_to_sheet(instructionsData);
wsInstructions['!cols'] = [
  { wch: 15 }, // Field
  { wch: 40 }, // Description
  { wch: 10 }, // Required
  { wch: 20 }  // Example
];

XLSX.utils.book_append_sheet(wb, wsInstructions, 'Petunjuk Penggunaan');

// Save the file
const outputPath = path.join(__dirname, '..', 'public', 'templates', 'pricelist-template.xlsx');
XLSX.writeFile(wb, outputPath);

console.log('✅ Template pricelist berhasil dibuat:', outputPath);
