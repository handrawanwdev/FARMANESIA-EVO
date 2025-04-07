import { Product } from '../components/AutocompleteDropdown';
import { mockProducts, mockStocks } from '../types';

// Interface untuk stocktake item
export interface StocktakeItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  locationId: string;
  locationName?: string;
  categoryId?: string;
  categoryName?: string;
  systemStock: number;
  physicalStock: number;
  variance: number;
  hasVariance: boolean;
  reason?: string;
  notes?: string;
  batchNumber?: string;
  expiryDate?: Date;
}

// Interface untuk session stocktake
export interface StocktakeSession {
  id: string;
  date: Date;
  location: string;
  stocktakeBy: string;
  approvedBy?: string;
  totalItems: number;
  itemsWithVariance: number;
  status: 'draft' | 'completed' | 'pending' | 'cancelled';
  attachmentUrl?: string;
  items: StocktakeItem[];
}

// Data lokasi stocktake
export const stockLocations = [
  { id: "all", name: "Semua Lokasi" },
  { id: "display", name: "Rak Display" },
  { id: "warehouse", name: "Gudang Utama" },
  { id: "pharmacy", name: "Area Farmasi" }
];

// Alasan selisih stok
export const stockVarianceReasons = [
  { id: "damage", name: "Rusak/Hancur" },
  { id: "expired", name: "Kadaluarsa" },
  { id: "theft", name: "Kehilangan/Pencurian" },
  { id: "admin_error", name: "Kesalahan Administrasi" },
  { id: "not_received", name: "Belum Diterima" },
  { id: "return", name: "Retur ke Supplier" },
  { id: "miscounted", name: "Kesalahan Hitung" },
  { id: "other", name: "Lainnya" },
];

// Fungsi untuk mencari produk berdasarkan query
export const searchProducts = async (query: string): Promise<Product[]> => {
  // Simulasi delay API 
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Filter produk berdasarkan query
  return mockProducts.filter(
    product =>
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      (product.sku && product.sku.toLowerCase().includes(query.toLowerCase()))
  );
};

// Fungsi untuk mendapatkan stok produk
export const getProductStock = (productId: string): number => {
  const stockInfo = mockStocks.find(s => s.productId === productId);
  return stockInfo ? stockInfo.currentStock : 0;
};

// Fungsi untuk mendapatkan lokasi berdasarkan ID
export const getLocationById = (locationId: string): string => {
  const location = stockLocations.find(loc => loc.id === locationId);
  return location ? location.name : 'Lokasi Tidak Diketahui';
};

// Fungsi untuk mendapatkan alasan selisih berdasarkan ID
export const getReasonById = (reasonId?: string): string => {
  if (!reasonId) return '-';
  const reason = stockVarianceReasons.find(r => r.id === reasonId);
  return reason ? reason.name : 'Alasan Lain';
};

// Fungsi untuk membuat session stocktake baru
export const createStocktakeSession = (): StocktakeSession => {
  return {
    id: `SO-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    date: new Date(),
    location: 'all',
    stocktakeBy: '',
    totalItems: 0,
    itemsWithVariance: 0,
    status: 'draft',
    items: []
  };
};

// Fungsi untuk menambahkan item ke session stocktake
export const addItemToStocktakeSession = (
  session: StocktakeSession,
  item: Omit<StocktakeItem, 'id' | 'variance' | 'hasVariance'>
): StocktakeSession => {
  const variance = item.physicalStock - item.systemStock;
  const hasVariance = variance !== 0;
  
  const newItem: StocktakeItem = {
    id: Date.now().toString(),
    ...item,
    variance,
    hasVariance,
    locationName: getLocationById(item.locationId)
  };
  
  const updatedItems = [...session.items, newItem];
  
  return {
    ...session,
    totalItems: updatedItems.length,
    itemsWithVariance: updatedItems.filter(item => item.hasVariance).length,
    items: updatedItems
  };
};

// Fungsi untuk mengupdate item di session stocktake
export const updateStocktakeItem = (
  session: StocktakeSession,
  itemId: string,
  updates: Partial<StocktakeItem>
): StocktakeSession => {
  const updatedItems = session.items.map(item => {
    if (item.id === itemId) {
      const updatedItem = { ...item, ...updates };
      
      // Recalculate variance if physical stock is updated
      if (updates.physicalStock !== undefined) {
        updatedItem.variance = updatedItem.physicalStock - updatedItem.systemStock;
        updatedItem.hasVariance = updatedItem.variance !== 0;
      }
      
      return updatedItem;
    }
    return item;
  });
  
  return {
    ...session,
    totalItems: updatedItems.length,
    itemsWithVariance: updatedItems.filter(item => item.hasVariance).length,
    items: updatedItems
  };
};

// Fungsi untuk menghapus item dari session stocktake
export const removeStocktakeItem = (
  session: StocktakeSession,
  itemId: string
): StocktakeSession => {
  const updatedItems = session.items.filter(item => item.id !== itemId);
  
  return {
    ...session,
    totalItems: updatedItems.length,
    itemsWithVariance: updatedItems.filter(item => item.hasVariance).length,
    items: updatedItems
  };
};

// Fungsi untuk menyimpan stocktake session
export const saveStocktakeSession = async (
  session: StocktakeSession
): Promise<boolean> => {
  // Simulasi API call untuk menyimpan data
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Return true untuk simulasi sukses
  return true;
};

// Fungsi untuk mendapatkan riwayat stocktake
export const getStocktakeHistory = async (): Promise<StocktakeSession[]> => {
  // Simulasi delay API
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Data dummy untuk riwayat stocktake
  return [
    {
      id: 'SO-2025-001',
      date: new Date('2025-03-25'),
      location: 'Gudang Utama',
      stocktakeBy: 'Admin Farmasi',
      approvedBy: 'Apoteker Penanggung Jawab',
      totalItems: 25,
      itemsWithVariance: 5,
      status: 'completed',
      items: [
        {
          id: '1',
          productId: '001',
          productName: 'Paracetamol 500mg',
          sku: 'PARA-001',
          unit: 'strip',
          locationId: 'pharmacy',
          locationName: 'Area Farmasi',
          systemStock: 100,
          physicalStock: 95,
          variance: -5,
          hasVariance: true,
          reason: 'expired',
          batchNumber: 'B12345'
        },
        {
          id: '2',
          productId: '002',
          productName: 'Amoxicillin 500mg',
          sku: 'AMOX-001',
          unit: 'strip',
          locationId: 'pharmacy',
          locationName: 'Area Farmasi',
          systemStock: 50,
          physicalStock: 47,
          variance: -3,
          hasVariance: true,
          reason: 'damage',
          batchNumber: 'B24680'
        }
      ]
    },
    {
      id: 'SO-2025-002',
      date: new Date('2025-04-01'),
      location: 'Rak Display',
      stocktakeBy: 'Staff Apotek',
      approvedBy: 'Supervisor Apotek',
      totalItems: 15,
      itemsWithVariance: 2,
      status: 'completed',
      items: []
    }
  ];
};
