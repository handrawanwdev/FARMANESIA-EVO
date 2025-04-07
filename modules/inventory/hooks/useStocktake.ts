import { useState, useCallback, useEffect } from 'react';
import { 
  StocktakeItem, 
  StocktakeSession,
  createStocktakeSession, 
  addItemToStocktakeSession,
  updateStocktakeItem,
  removeStocktakeItem,
  saveStocktakeSession,
  searchProducts,
  getProductStock
} from '../services/stocktake-service';
import { Product } from '../components/AutocompleteDropdown';
import { useToast } from '@/components/ui/use-toast';

/**
 * Custom hook untuk mengelola seluruh state dan operasi Stocktake
 */
export function useStocktake() {
  const { toast } = useToast();

  // State untuk session stocktake
  const [session, setSession] = useState<StocktakeSession>(createStocktakeSession);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [showOnlyVariance, setShowOnlyVariance] = useState(false);
  
  // State untuk attachment
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  
  // Filtered items berdasarkan filter yang aktif
  const filteredItems = useCallback(() => {
    let items = session.items;
    
    // Filter berdasarkan lokasi
    if (activeFilter !== 'all') {
      items = items.filter(item => item.locationId === activeFilter);
    }
    
    // Filter jika hanya menampilkan yang berselisih
    if (showOnlyVariance) {
      items = items.filter(item => item.hasVariance);
    }
    
    return items;
  }, [session.items, activeFilter, showOnlyVariance]);
  
  // Mendapatkan statistik stocktake
  const getStatistics = useCallback(() => {
    const items = session.items;
    return {
      totalItems: items.length,
      itemsWithVariance: items.filter(item => item.hasVariance).length,
      totalVariance: items.reduce((sum, item) => sum + Math.abs(item.variance), 0)
    };
  }, [session.items]);
  
  // Fungsi untuk update properti session
  const updateSessionProperty = useCallback((key: keyof StocktakeSession, value: any) => {
    setSession(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);
  
  // Fungsi untuk menambahkan item ke stocktake
  const addItem = useCallback((productData: {
    productId: string;
    productName: string;
    sku: string;
    unit: string;
    locationId: string;
    systemStock: number;
    physicalStock: number;
    batchNumber?: string;
    expiryDate?: Date;
    notes?: string;
  }) => {
    const updatedSession = addItemToStocktakeSession(session, {
      ...productData,
    });
    
    setSession(updatedSession);
    
    toast({
      title: "Produk Ditambahkan",
      description: `${productData.productName} telah ditambahkan ke Stock Opname.`,
    });
  }, [session, toast]);
  
  // Fungsi untuk mengupdate item stocktake
  const updateItem = useCallback((
    itemId: string, 
    physicalStock: number, 
    reason?: string,
    notes?: string
  ) => {
    const updates: Partial<StocktakeItem> = {
      physicalStock
    };
    
    if (reason !== undefined) {
      updates.reason = reason;
    }
    
    if (notes !== undefined) {
      updates.notes = notes;
    }
    
    const updatedSession = updateStocktakeItem(session, itemId, updates);
    setSession(updatedSession);
  }, [session]);
  
  // Fungsi untuk menghapus item dari stocktake
  const removeItem = useCallback((itemId: string) => {
    const updatedSession = removeStocktakeItem(session, itemId);
    setSession(updatedSession);
    
    toast({
      title: "Produk Dihapus",
      description: "Produk telah dihapus dari Stock Opname.",
    });
  }, [session, toast]);
  
  // Fungsi pencarian produk
  const handleSearchProducts = useCallback(async (query: string): Promise<Product[]> => {
    try {
      return await searchProducts(query);
    } catch (error) {
      console.error('Error searching products:', error);
      toast({
        title: "Gagal Mencari Produk",
        description: "Terjadi kesalahan saat mencari produk",
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);
  
  // Fungsi mendapatkan stok produk
  const handleGetProductStock = useCallback((productId: string): number => {
    return getProductStock(productId);
  }, []);
  
  // Fungsi untuk menyimpan stocktake session
  const saveSession = useCallback(async () => {
    if (session.stocktakeBy.trim() === '') {
      toast({
        title: "Informasi Tidak Lengkap",
        description: "Harap isi nama petugas stock opname",
        variant: "destructive",
      });
      return;
    }
    
    if (session.items.length === 0) {
      toast({
        title: "Tidak Ada Produk",
        description: "Harap tambahkan minimal satu produk ke stock opname",
        variant: "destructive",
      });
      return;
    }
    
    setIsSaving(true);
    
    try {
      // Update status menjadi completed sebelum menyimpan
      const finalSession = {
        ...session,
        status: 'completed' as const
      };
      
      await saveStocktakeSession(finalSession);
      
      toast({
        title: "Stock Opname Berhasil Disimpan",
        description: `Data stock opname ${finalSession.id} berhasil disimpan.`,
      });
      
      // Reset ke session baru
      setSession(createStocktakeSession());
      setAttachedFile(null);
    } catch (error) {
      console.error('Error saving stocktake session:', error);
      toast({
        title: "Gagal Menyimpan",
        description: "Terjadi kesalahan saat menyimpan data stock opname",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  }, [session, toast]);
  
  // Fungsi untuk handle file attachment
  const handleFileAttachment = useCallback((file: File | null) => {
    setAttachedFile(file);
    
    if (file) {
      toast({
        title: "File Berhasil Dilampirkan",
        description: `${file.name} ditambahkan sebagai lampiran`
      });
    }
  }, [toast]);
  
  return {
    session,
    updateSessionProperty,
    filteredItems: filteredItems(),
    statistics: getStatistics(),
    isLoading,
    isSaving,
    activeFilter,
    setActiveFilter,
    showOnlyVariance,
    setShowOnlyVariance,
    attachedFile,
    handleFileAttachment,
    addItem,
    updateItem,
    removeItem,
    searchProducts: handleSearchProducts,
    getProductStock: handleGetProductStock,
    saveSession
  };
}
