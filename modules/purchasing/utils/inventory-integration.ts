import axios from 'axios';
import { useToast } from '@/components/ui/use-toast';

// Temporary solution for toast outside of component
const showToast = (props: any) => {
  // In a component the toast would be called directly
  console.log('Toast:', props);
  // This will at least log the toast messages to console when not in a component
};

// Definisi tipe untuk produk di inventory
export interface InventoryProduct {
  id: string;
  name: string;
  category?: string;
  unit?: string;
  stock: number;
  minStock?: number;
  isPrecursor?: boolean; // Made optional to match our mock data structure
  price?: number;
  purchasePrice?: number;
  supplierId?: string;
  reorderPoint: number;
  supplier: {
    id: string;
    name: string;
  };
  lastRestockDate?: Date;
  location?: string;
}

// Definisi tipe mock data (sesuai pola "Data Mock First")
const mockInventoryProducts: InventoryProduct[] = [
  {
    id: "prod001",
    name: "Paracetamol 500mg",
    category: "Analgesik",
    stock: 150,
    reorderPoint: 200,
    supplier: {
      id: "sup001",
      name: "PT Kimia Farma"
    }
  },
  {
    id: "prod002",
    name: "Amoxicillin 500mg",
    category: "Antibiotik",
    stock: 80,
    reorderPoint: 150,
    supplier: {
      id: "sup002",
      name: "PT Kalbe Farma"
    }
  },
  {
    id: "prod003",
    name: "Vitamin C 1000mg",
    category: "Vitamin",
    stock: 45,
    reorderPoint: 100,
    supplier: {
      id: "sup003",
      name: "PT Sanbe Farma"
    }
  },
  {
    id: "prod004",
    name: "Codeine 15mg",
    category: "Analgesik Narkotik",
    stock: 20,
    reorderPoint: 50,
    supplier: {
      id: "sup001",
      name: "PT Kimia Farma"
    }
  }
];

// Tipe data untuk produk dengan tanggal kadaluarsa
export interface ExpiringProduct {
  id: string;
  name: string;
  batch: string;
  expiry: string;
  stock: number;
  category?: string;
  supplier?: {
    id: string;
    name: string;
  };
}

// Tipe supplier dengan lead time
export interface SupplierInfo {
  id: string;
  name: string;
  address?: string;
  contact?: string;
  leadTimeInDays: number; // Waktu yang dibutuhkan untuk pengiriman
  reliabilityScore: number; // Skor 1-100 untuk keandalan supplier
  paymentTerms?: string;
  lastOrderDate?: Date;
}

// Mock data untuk produk yang akan kadaluarsa
const mockExpiringProducts: ExpiringProduct[] = [
  { id: "prod001", name: "Paracetamol 500mg", batch: "B202301", expiry: "2025-06-15", stock: 150 },
  { id: "prod002", name: "Amoxicillin 500mg", batch: "B202302", expiry: "2025-07-10", stock: 80 },
  { id: "prod003", name: "Vitamin C 1000mg", batch: "B202303", expiry: "2025-06-30", stock: 45 },
  { id: "prod004", name: "Codeine 15mg", batch: "B202304", expiry: "2025-08-20", stock: 20 },
];

// Mock data untuk supplier dengan lead time
const mockSuppliers: SupplierInfo[] = [
  { id: "sup001", name: "PT Kimia Farma", leadTimeInDays: 7, reliabilityScore: 90 },
  { id: "sup002", name: "PT Kalbe Farma", leadTimeInDays: 5, reliabilityScore: 95 },
  { id: "sup003", name: "PT Sanbe Farma", leadTimeInDays: 10, reliabilityScore: 85 },
  { id: "sup004", name: "PT Phapros", leadTimeInDays: 14, reliabilityScore: 80 },
];

// Fungsi untuk mengambil produk dari inventory
export const fetchInventoryProducts = async (supplierFilter?: string): Promise<InventoryProduct[]> => {
  try {
    let url = '/api/inventory/products';
    if (supplierFilter) {
      url += `?supplier=${encodeURIComponent(supplierFilter)}`;
    }
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error('Error saat mengambil data produk inventory:', error);
    showToast({
      title: "Menggunakan data inventory lokal",
      description: "Tidak dapat terhubung ke database. Menampilkan data inventory lokal.",
      variant: "destructive"
    });
    
    // Return mock data yang difilter berdasarkan supplier jika ada
    return supplierFilter 
      ? mockInventoryProducts.filter(p => p.supplierId === supplierFilter)
      : mockInventoryProducts;
  }
};

// Fungsi untuk memperbarui stok di inventory setelah PO diterima
export const updateInventoryStock = async (purchaseItems: any[]): Promise<boolean> => {
  try {
    // Struktur pengiriman data untuk memperbarui stok inventory
    const stockUpdateData = purchaseItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      batchNumber: item.batchNumber || `BATCH-${new Date().toISOString().slice(0, 10)}`,
      expiryDate: item.expiryDate || new Date(new Date().setFullYear(new Date().getFullYear() + 2)),
      purchasePrice: item.unitPrice,
      type: 'PO_RECEIVE'
    }));
    
    const response = await axios.post('/api/inventory/stock/update-from-po', stockUpdateData, {
      timeout: 8000 // Proses update stok mungkin memerlukan waktu lebih lama
    });
    
    if (response.status === 200) {
      showToast({
        title: "Stok berhasil diperbarui",
        description: `${stockUpdateData.length} produk telah ditambahkan ke inventory`,
        variant: "default"
      });
      return true;
    } else {
      throw new Error('Gagal memperbarui stok');
    }
  } catch (error) {
    console.error('Error saat memperbarui stok inventory:', error);
    showToast({
      title: "Gagal memperbarui stok",
      description: "Terjadi kesalahan saat memperbarui stok inventory. Silakan coba lagi nanti.",
      variant: "destructive"
    });
    return false;
  }
};

// Fungsi untuk mendapatkan produk yang hampir habis (low stock)
export const getLowStockProducts = async (): Promise<InventoryProduct[]> => {
  try {
    const response = await axios.get('/api/inventory/stock/low-stock', {
      timeout: 5000
    });
    
    if (response.status === 200 && Array.isArray(response.data)) {
      return response.data;
    } else {
      // Mock low stock products jika API gagal
      return mockInventoryProducts.filter(p => p.stock <= (p.minStock || 0) * 1.2);
    }
  } catch (error) {
    console.error('Error saat mengambil produk low stock:', error);
    // Mock low stock products jika API gagal
    return mockInventoryProducts.filter(p => p.stock <= (p.minStock || 0) * 1.2);
  }
};
