import { useState } from 'react';
import { Voucher } from '@/pages/api/promotion/vouchers';
import { Promotion } from '@/modules/pos/services/pos-api-service';
import usePosVoucher from '@/hooks/use-pos-voucher';
import { useToast } from '@/components/ui/use-toast';

/**
 * Hook untuk mengelola fungsi edit voucher dan promosi pada modul POS
 * 
 * @returns Fungsi dan state untuk pengelolaan edit voucher/promosi
 */
export default function usePosEditHandler() {
  const { toast } = useToast();
  const { saveVoucher, savePromotion, getAvailableVouchers, getAvailablePromotions, getPromoStatistics } = usePosVoucher();
  
  // State dialog
  const [isEditVoucherOpen, setIsEditVoucherOpen] = useState(false);
  const [isEditPromotionOpen, setIsEditPromotionOpen] = useState(false);
  
  // Selected item state
  const [selectedVoucher, setSelectedVoucher] = useState<any>(null);
  const [selectedPromotion, setSelectedPromotion] = useState<any>(null);
  
  // Form state
  const [voucherForm, setVoucherForm] = useState({
    code: '',
    discount: 0,
    discountType: 'percentage' as 'percentage' | 'fixed',
    minPurchase: 0,
    maxDiscount: 0,
    validFrom: '',
    validUntil: '',
    category: '',
    status: 'active' as 'active' | 'inactive' | 'expired'
  });
  
  const [promotionForm, setPromotionForm] = useState({
    name: '',
    code: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed' | 'buy-x-get-y',
    discountValue: 0,
    applyTo: 'all' as 'all' | 'category' | 'product',
    selectedItem: '',
    validFrom: '',
    validUntil: '',
    status: 'active' as 'active' | 'inactive' | 'expired',
    buyQuantity: 0,
    getQuantity: 0
  });
  
  // Handler form change
  const handleVoucherFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    setVoucherForm(prev => ({
      ...prev,
      [id]: type === 'number' ? parseFloat(value) || 0 : value
    }));
    console.log('Voucher form updated:', id, value);
  };
  
  const handlePromotionFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    setPromotionForm(prev => ({
      ...prev,
      [id]: type === 'number' ? parseFloat(value) || 0 : value
    }));
    console.log('Promotion form updated:', id, value);
  };
  
  // Handle edit voucher
  const handleEditVoucher = (voucher: any) => {
    console.log('Editing voucher:', voucher);
    setSelectedVoucher(voucher);
    setVoucherForm({
      code: voucher.code || '',
      discount: voucher.discountValue || 0,
      discountType: voucher.discountType || 'percentage',
      minPurchase: voucher.minPurchase || 0,
      maxDiscount: voucher.maxDiscount || 0,
      validFrom: voucher.validFrom || '',
      validUntil: voucher.validUntil || '',
      category: voucher.category || '',
      status: voucher.status || 'active'
    });
    setIsEditVoucherOpen(true);
  };
  
  // Handle edit promotion
  const handleEditPromotion = (promotion: any) => {
    console.log('Editing promotion:', promotion);
    setSelectedPromotion(promotion);
    setPromotionForm({
      name: promotion.name || '',
      code: promotion.code || '',
      description: promotion.description || '',
      discountType: promotion.discountType || 'percentage',
      discountValue: promotion.discountValue || 0,
      applyTo: promotion.applyTo || 'all',
      selectedItem: promotion.selectedItem || '',
      validFrom: promotion.validFrom || '',
      validUntil: promotion.validUntil || '',
      status: promotion.status || 'active',
      buyQuantity: promotion.buyQuantity || 0,
      getQuantity: promotion.getQuantity || 0
    });
    setIsEditPromotionOpen(true);
  };
  
  // Handle save voucher
  const handleSaveVoucher = async () => {
    try {
      const voucherData = selectedVoucher ? 
        { 
          ...voucherForm, 
          id: selectedVoucher.id,
          discountValue: voucherForm.discount,
          validFrom: voucherForm.validFrom || new Date().toISOString()
        } : 
        { 
          ...voucherForm,
          discountValue: voucherForm.discount,
          validFrom: voucherForm.validFrom || new Date().toISOString()
        };
      
      console.log('Saving voucher data:', voucherData);
      await saveVoucher(voucherData);
      
      // Reset form dan tutup dialog
      setVoucherForm({
        code: '',
        discount: 0,
        discountType: 'percentage',
        minPurchase: 0,
        maxDiscount: 0,
        validFrom: '',
        validUntil: '',
        category: '',
        status: 'active'
      });
      setSelectedVoucher(null);
      setIsEditVoucherOpen(false);
      
      // Refresh data
      getAvailableVouchers();
      getPromoStatistics();
      
      toast({
        title: selectedVoucher ? "Voucher diperbarui" : "Voucher ditambahkan",
        description: `Voucher ${voucherForm.code} berhasil ${selectedVoucher ? 'diperbarui' : 'ditambahkan'}`
      });
      
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Gagal menyimpan voucher",
        variant: "destructive"
      });
      return false;
    }
  };
  
  // Handle save promotion
  const handleSavePromotion = async () => {
    try {
      const promotionData = selectedPromotion ? 
        { 
          ...promotionForm, 
          id: selectedPromotion.id,
          code: promotionForm.code || selectedPromotion.code || `PROMO-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
        } : 
        { 
          ...promotionForm,
          code: promotionForm.code || `PROMO-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
        };
      
      console.log('Saving promotion data:', promotionData);
      await savePromotion(promotionData);
      
      // Reset form dan tutup dialog
      setPromotionForm({
        name: '',
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: 0,
        applyTo: 'all',
        selectedItem: '',
        validFrom: '',
        validUntil: '',
        status: 'active',
        buyQuantity: 0,
        getQuantity: 0
      });
      setSelectedPromotion(null);
      setIsEditPromotionOpen(false);
      
      // Refresh data
      getAvailablePromotions();
      getPromoStatistics();
      
      toast({
        title: selectedPromotion ? "Promosi diperbarui" : "Promosi ditambahkan",
        description: `Promosi ${promotionForm.name} berhasil ${selectedPromotion ? 'diperbarui' : 'ditambahkan'}`
      });
      
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Gagal menyimpan promosi",
        variant: "destructive"
      });
      return false;
    }
  };

  return {
    // Dialog state
    isEditVoucherOpen,
    setIsEditVoucherOpen,
    isEditPromotionOpen,
    setIsEditPromotionOpen,
    
    // Selected items
    selectedVoucher,
    setSelectedVoucher,
    selectedPromotion,
    setSelectedPromotion,
    
    // Forms
    voucherForm,
    setVoucherForm,
    promotionForm,
    setPromotionForm,
    
    // Handlers
    handleVoucherFormChange,
    handlePromotionFormChange,
    handleEditVoucher,
    handleEditPromotion,
    handleSaveVoucher,
    handleSavePromotion
  };
}
