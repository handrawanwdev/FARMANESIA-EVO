// Definisi tipe data untuk modul inventory

// export interface Product {
//   id: string;
//   name: string;
//   sku?: string;
//   barcode?: string;
//   categoryId: string;
//   unit: string;
//   minStock?: number;
//   description?: string;
//   imageUrl?: string;
//   dateAdded: Date;
//   dateUpdated?: Date;
//   productType?: 'generic' | 'ethical' | 'otc' | 'branded' | 'herbal';
//   brand?: string;
//   purchasePrice?: number;
//   sellingPrice?: number;
//   buyPrice?: number; // Harga beli (untuk kompatibilitas)
//   sellPrice?: number; // Harga jual (untuk kompatibilitas)
//   // Properti pembagi kemasan
//   packageInfo?: {
//     primaryUnit: string; // Mis: Box
//     secondaryUnit?: string; // Mis: Strip/Blister
//     tertiaryUnit?: string; // Mis: Tablet/Kapsul
//     secondaryQty?: number; // Jumlah unit sekunder dalam 1 unit primer (mis: 10 strip dalam 1 box)
//     tertiaryQty?: number; // Jumlah unit tersier dalam 1 unit sekunder (mis: 10 tablet dalam 1 strip)
//   };
//   // Harga tier berdasarkan grup harga
//   prices?: {
//     [priceGroupId: string]: number;
//   };
//   manufacturerId?: string;
//   supplierId?: string;
//   drugClassification?: string;
//   requiresPrescription?: boolean;
//   storageRequirements?: string;
//   // Properti untuk produk toling
//   isToling?: boolean;           // Flag untuk menandai produk toling
//   stockQty?: number;            // Jumlah stok (untuk kompatibilitas)
//   composition?: string;         // Komposisi produk toling
//   purity?: string;              // Tingkat kemurnian produk toling
//   category?: string;            // Nama kategori (untuk kompatibilitas tampilan tanpa join)
//   categoryColor?: string;       // Warna kategori untuk tampilan
//   stock?: number;               // Jumlah stok (untuk kompatibilitas dengan ExtendedProduct)
//   price?: number;               // Harga (untuk kompatibilitas dengan ExtendedProduct)
//   location?: string;            // Lokasi penyimpanan
//   expiry?: string;              // Tanggal kedaluwarsa dalam format string
//   supplier?: string;            // Nama supplier (untuk kompatibilitas tampilan tanpa join) 
//   reorderPoint?: number;        // Batas minimum stok untuk reorder
//   image?: string;               // URL gambar (kompatibilitas dengan nama field lama)
//   isActive?: boolean;           // Status aktif produk
// }

export interface Product {
  id: string
  name: string,
  description: string,
  sku: string,
  barcode: string,
  unit: string,
  brand: string,
  buffer_stock: number,
  min_stock: number,
  max_stock: number,
  category_id: string,
  category_name: string,
  quantity: number,
  reserved_stock: number,
  available_stock: number,
  supplier_id: string,
  supplier_name: string,
  manufacturer_id: string,
  manufacturer_name: string
}

export interface Stock {
  productId: string;
  initialStock: number;
  inStock: number;
  outStock: number;
  currentStock: number;
  expiryDate?: Date;
  storageLocation?: string;
  lastUpdated: Date;
  batchNumber?: string;
}

export interface Category {
  id: string;
  name: string;
  code?: string;
  description?: string;
  status?: 'active' | 'inactive';
}

export interface Supplier {
  id: string;
  name: string;
  code: string;
  address?: string;
  contact?: string;
  email?: string;
  paymentTerms?: string;
}

export interface Manufacturer {
  id: string;
  name: string;
  code: string;
  address?: string;
  contact?: string;
  email?: string;
}

export interface StockTransaction {
  id: string;
  date: Date;
  type: 'in' | 'out' | 'adjustment';
  productId: string;
  quantity: number;
  source?: string; // PO number, sales ID, etc.
  notes?: string;
  userId: string;
}

export interface StockOpname {
  id: string;
  date: Date;
  productId: string;
  systemStock: number;
  physicalStock: number;
  difference: number;
  notes?: string;
  userId: string;
  status: 'draft' | 'completed' | 'cancelled';
}

export interface ExtendedProduct extends Product {
  stock: number;
  category: string;
  price: number;
  sales: number;
  trend: 'up' | 'down' | 'stable';
  expiryDate?: Date;
  batch?: string;
}

export interface ProductForm {
  id: string;
  name: string;
  description?: string;
}

export interface ProductPackaging {
  id: string;
  name: string;
  description?: string;
}

export interface Packaging {
  id: string;
  name: string;
  code?: string;
  description?: string;
  status?: 'active' | 'inactive';
}

export interface UnitSize {
  id: string;
  name: string;
  code?: string;
  description?: string;
  status?: 'active' | 'inactive';
}

export interface Location {
  id: string;
  name: string;
  code?: string;
  description?: string;
  type?: 'warehouse' | 'shelf' | 'display' | 'other';
  status?: 'active' | 'inactive';
}

export interface PriceGroup {
  id: string;
  name: string;
  discountPercentage: number;
  description?: string;
  isActive: boolean;
}

export interface ProductUnit {
  id: string;
  name: string;
  code: string;
  description?: string;
  conversionFactor?: number; // Faktor konversi ke unit dasar
  isBaseUnit?: boolean; // Tandai sebagai unit dasar (mis: tablet)
  status?: 'active' | 'inactive';
}

export interface Transaction {
  id: string;
  date: string;
  transactionNumber: string;
  type: string;
  productName: string;
  quantity: number;
  total: number;
  customer: string;
  paymentMethod: string;
  status: string;
  items?: Array<{
    productName: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
}

// Interface untuk menangani statistik konsumsi produk
export interface ProductConsumptionStats {
  productId: string;
  dailyAverage: number;
  weeklyAverage: number;
  monthlyAverage: number;
  lastMonth: number;
  lastUpdate: Date;
}

// Mock data untuk pengembangan
export const mockCategories: Category[] = [
  { id: '1', name: 'Obat Bebas', code: 'OB', description: 'Obat yang dapat dibeli tanpa resep dokter', status: 'active' },
  { id: '2', name: 'Obat Bebas Terbatas', code: 'OBT', description: 'Obat yang dapat dibeli tanpa resep dokter, tapi penggunaannya terbatas', status: 'active' },
  { id: '3', name: 'Obat Keras', code: 'OK', description: 'Obat yang hanya bisa diperoleh dengan resep dokter', status: 'active' },
  { id: '4', name: 'Suplemen', code: 'SUP', description: 'Vitamin dan suplemen kesehatan', status: 'active' },
  { id: '5', name: 'Alat Kesehatan', code: 'ALKES', description: 'Peralatan medis dan kesehatan', status: 'active' },
  { id: '6', name: 'Kosmetik', code: 'KOS', description: 'Produk perawatan dan kecantikan', status: 'active' },
  { id: '7', name: 'Herbal', code: 'HER', description: 'Produk herbal dan jamu', status: 'active' },
  { id: '8', name: 'Bayi & Anak', code: 'BAY', description: 'Produk untuk bayi dan anak', status: 'active' },
  { id: '9', name: 'Alat Bantu', code: 'ALB', description: 'Alat bantu untuk disabilitas', status: 'active' },
  { id: '10', name: 'Perawatan Tubuh', code: 'PER', description: 'Produk perawatan tubuh', status: 'active' },
];

export const mockManufacturers: Manufacturer[] = [
  { id: "mfr1", name: "Kalbe Farma", code: "KLB" },
  { id: "mfr2", name: "Kimia Farma", code: "KMF" },
  { id: "mfr3", name: "Dexa Medica", code: "DXM" },
  { id: "mfr4", name: "Sanbe Farma", code: "SNB" },
  { id: "mfr5", name: "Phapros", code: "PPR" },
  { id: "mfr6", name: "Novartis Indonesia", code: "NVR" },
  { id: "mfr7", name: "Bayer Indonesia", code: "BYR" },
  { id: "mfr8", name: "GSK Indonesia", code: "GSK" },
];

export const mockSuppliers: Supplier[] = [
  { id: "sup1", name: "PT Aneka Sumber Medika", code: "ASM" },
  { id: "sup2", name: "PT Enseval Putera Megatrading", code: "EPM" },
  { id: "sup3", name: "PT Parit Padang Global", code: "PPG" },
  { id: "sup4", name: "PT Kimia Farma Trading & Distribution", code: "KFTD" },
  { id: "sup5", name: "PT Bina San Prima", code: "BSP" },
  { id: "sup6", name: "PT Tempo Scan Pacific", code: "TSP" },
];

export const mockPackagings: Packaging[] = [
  { id: '1', name: 'Blister', code: 'BLT', description: 'Kemasan blister dengan foil aluminium', status: 'active' },
  { id: '2', name: 'Strip', code: 'STR', description: 'Kemasan strip dengan foil aluminium', status: 'active' },
  { id: '3', name: 'Botol', code: 'BTL', description: 'Kemasan botol plastik atau kaca', status: 'active' },
  { id: '4', name: 'Box', code: 'BOX', description: 'Kemasan kotak karton', status: 'active' },
  { id: '5', name: 'Sachet', code: 'SCH', description: 'Kemasan sachet sekali pakai', status: 'active' },
];

export const mockUnitSizes: UnitSize[] = [
  { id: '1', name: 'Tablet', code: 'TAB', description: 'Sediaan padat berbentuk tablet', status: 'active' },
  { id: '2', name: 'Kapsul', code: 'KAP', description: 'Sediaan padat berbentuk kapsul', status: 'active' },
  { id: '3', name: 'Sirup 60ml', code: 'SYR60', description: 'Sediaan cair sirup dalam botol 60ml', status: 'active' },
  { id: '4', name: 'Sirup 120ml', code: 'SYR120', description: 'Sediaan cair sirup dalam botol 120ml', status: 'active' },
  { id: '5', name: 'Injeksi 2ml', code: 'INJ2', description: 'Sediaan injeksi dalam ampul 2ml', status: 'active' },
];

export const mockLocations: Location[] = [
  { id: '1', name: 'Gudang Utama', code: 'GU', description: 'Gudang penyimpanan utama', type: 'warehouse', status: 'active' },
  { id: '2', name: 'Etalase Depan', code: 'ED', description: 'Etalase display di bagian depan apotek', type: 'display', status: 'active' },
  { id: '3', name: 'Rak Obat Keras', code: 'ROK', description: 'Rak khusus untuk penyimpanan obat keras', type: 'shelf', status: 'active' },
  { id: '4', name: 'Kulkas', code: 'KLK', description: 'Kulkas untuk obat yang memerlukan suhu rendah', type: 'other', status: 'active' },
  { id: '5', name: 'Lemari Narkotika', code: 'LN', description: 'Lemari khusus untuk penyimpanan obat golongan narkotika dan psikotropika', type: 'other', status: 'active' },
];

// Data mockup sudah tidak digunakan lagi - menggunakan data dari database
export const mockProducts: Product[] = [];

// Data simulasi stok sudah tidak digunakan lagi - menggunakan data dari database
export const mockStocks: Stock[] = [];

export const mockTransactions: Transaction[] = [
  {
    id: '1',
    date: '2023-05-07',
    transactionNumber: 'TR-001',
    type: 'Penjualan',
    productName: 'Paracetamol 500mg',
    quantity: 5,
    total: 125000,
    customer: 'Budi Santoso',
    paymentMethod: 'Cash',
    status: 'Completed',
    items: [
      { productName: 'Paracetamol 500mg', quantity: 3, price: 15000, subtotal: 45000 },
      { productName: 'Vitamin C 1000mg', quantity: 2, price: 25000, subtotal: 50000 },
      { productName: 'Antasida Doen', quantity: 2, price: 15000, subtotal: 30000 }
    ]
  },
  {
    id: '2',
    date: '2023-05-07',
    transactionNumber: 'TR-002',
    type: 'Penjualan',
    productName: 'Vitamin C 1000mg',
    quantity: 3,
    total: 85000,
    customer: 'Ani Wijaya',
    paymentMethod: 'Transfer',
    status: 'Completed',
    items: [
      { productName: 'Vitamin C 1000mg', quantity: 3, price: 25000, subtotal: 75000 },
      { productName: 'Plester', quantity: 2, price: 5000, subtotal: 10000 }
    ]
  },
  {
    id: '3',
    date: '2023-05-06',
    transactionNumber: 'TR-003',
    type: 'Pembelian',
    productName: 'Amoxicillin 500mg',
    quantity: 100,
    total: 1750000,
    customer: 'PT Medika Sejahtera',
    paymentMethod: 'Transfer',
    status: 'Completed',
    items: [
      { productName: 'Amoxicillin 500mg', quantity: 100, price: 17500, subtotal: 1750000 }
    ]
  },
  {
    id: '4',
    date: '2023-05-06',
    transactionNumber: 'TR-004',
    type: 'Penjualan',
    productName: 'Antasida Doen',
    quantity: 3,
    total: 45000,
    customer: 'Joko Widodo',
    paymentMethod: 'Cash',
    status: 'Completed',
    items: [
      { productName: 'Antasida Doen', quantity: 3, price: 15000, subtotal: 45000 }
    ]
  },
  {
    id: '5',
    date: '2023-05-05',
    transactionNumber: 'TR-005',
    type: 'Retur',
    productName: 'Salep Kulit Gentamicin',
    quantity: 2,
    total: 60000,
    customer: 'Siti Nurhaliza',
    paymentMethod: 'Store Credit',
    status: 'Completed',
    items: [
      { productName: 'Salep Kulit Gentamicin', quantity: 2, price: 30000, subtotal: 60000 }
    ]
  },
  {
    id: '6',
    date: '2023-05-05',
    transactionNumber: 'TR-006',
    type: 'Pembelian',
    productName: 'Vitamin C 1000mg',
    quantity: 100,
    total: 2350000,
    customer: 'PT Farmasi Utama',
    paymentMethod: 'Transfer',
    status: 'Pending',
    items: [
      { productName: 'Vitamin C 1000mg', quantity: 100, price: 23500, subtotal: 2350000 }
    ]
  },
  {
    id: '7',
    date: '2023-05-04',
    transactionNumber: 'TR-007',
    type: 'Penjualan',
    productName: 'Amoxicillin 500mg',
    quantity: 6,
    total: 210000,
    customer: 'Ahmad Dhani',
    paymentMethod: 'Cash',
    status: 'Completed',
    items: [
      { productName: 'Amoxicillin 500mg', quantity: 6, price: 35000, subtotal: 210000 }
    ]
  },
  {
    id: '8',
    date: '2023-05-04',
    transactionNumber: 'TR-008',
    type: 'Penjualan',
    productName: 'Salep Kulit Gentamicin',
    quantity: 5,
    total: 178000,
    customer: 'Raisa Andriana',
    paymentMethod: 'Card',
    status: 'Completed',
    items: [
      { productName: 'Salep Kulit Gentamicin', quantity: 3, price: 30000, subtotal: 90000 },
      { productName: 'Plester', quantity: 4, price: 5000, subtotal: 20000 },
      { productName: 'Vitamin E', quantity: 2, price: 34000, subtotal: 68000 }
    ]
  }
];

export const mockProductForms: ProductForm[] = [
  { id: '1', name: 'Tablet', description: 'Sediaan padat berbentuk tablet' },
  { id: '2', name: 'Kapsul', description: 'Sediaan padat berbentuk kapsul' },
  { id: '3', name: 'Sirup', description: 'Sediaan cair dalam bentuk sirup' },
  { id: '4', name: 'Salep', description: 'Sediaan semipadat untuk pemakaian luar' },
  { id: '5', name: 'Cream', description: 'Sediaan semipadat berbentuk krim' },
  { id: '6', name: 'Injeksi', description: 'Sediaan steril untuk injeksi' },
];

export const mockProductPackaging: ProductPackaging[] = [
  { id: '1', name: 'Strip', description: 'Kemasan dalam bentuk strip' },
  { id: '2', name: 'Botol', description: 'Kemasan dalam bentuk botol' },
  { id: '3', name: 'Box', description: 'Kemasan dalam bentuk kotak' },
  { id: '4', name: 'Tube', description: 'Kemasan dalam bentuk tube' },
  { id: '5', name: 'Ampul', description: 'Kemasan dalam bentuk ampul' },
  { id: '6', name: 'Vial', description: 'Kemasan dalam bentuk vial' },
];

export const mockPriceGroups: PriceGroup[] = [
  { id: '1', name: 'Reguler', discountPercentage: 0, description: 'Harga normal tanpa diskon', isActive: true },
  { id: '2', name: 'Member', discountPercentage: 5, description: 'Diskon khusus untuk anggota', isActive: true },
  { id: '3', name: 'Grosir', discountPercentage: 10, description: 'Diskon untuk pembelian grosir', isActive: true },
  { id: '4', name: 'Reseller', discountPercentage: 15, description: 'Diskon khusus untuk reseller', isActive: true },
  { id: '5', name: 'VIP', discountPercentage: 20, description: 'Diskon untuk pelanggan VIP', isActive: true },
];

// Mock data for ProductConsumptionStats
export const mockProductConsumptionStats: ProductConsumptionStats[] = mockProducts.map((product) => {
  // Generate realistic consumption data
  const monthlyBase = Math.floor(Math.random() * 100) + 5;
  const weeklyBase = Math.round(monthlyBase / 4);
  const dailyBase = Math.round(weeklyBase / 7);
  const fluctuation = 0.2; // 20% fluctuation

  return {
    productId: product.id,
    dailyAverage: Math.max(1, Math.round(dailyBase * (1 + (Math.random() * 2 - 1) * fluctuation))),
    weeklyAverage: Math.max(3, Math.round(weeklyBase * (1 + (Math.random() * 2 - 1) * fluctuation))),
    monthlyAverage: monthlyBase,
    lastMonth: Math.round(monthlyBase * (1 + (Math.random() * 2 - 1) * fluctuation)),
    lastUpdate: new Date(Date.now() - Math.floor(Math.random() * 5) * 24 * 60 * 60 * 1000) // Last 5 days
  };
});
