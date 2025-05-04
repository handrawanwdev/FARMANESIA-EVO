import { useState, useCallback, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Voucher } from '@/pages/api/promotion/vouchers';
import { Promotion, PromoStatistics, posApiService } from '@/modules/pos/services/pos-api-service';

interface UsePosVoucherProps {
  initialSubtotal?: number;
}

/**
 * Hook for managing POS vouchers and promotions
 * This hook provides unified access to both vouchers and promotions
 * and handles integration with the POS cashier module
 */
export default function usePosVoucher({ initialSubtotal = 0 }: UsePosVoucherProps = {}) {
  // State management
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [statistics, setStatistics] = useState<PromoStatistics | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const { toast } = useToast();

  // Get all available vouchers
  const getAvailableVouchers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await posApiService.getVouchers();
      setVouchers(data);
    } catch (err: any) {
      console.error('Error fetching vouchers:', err);
      setError(err.message || 'Error fetching vouchers');
      toast({
        title: "Error",
        description: err.message || 'Failed to fetch vouchers',
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Get all available promotions
  const getAvailablePromotions = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await posApiService.getPromotions();
      setPromotions(data);
    } catch (err: any) {
      console.error('Error fetching promotions:', err);
      setError(err.message || 'Error fetching promotions');
      toast({
        title: "Error",
        description: err.message || 'Failed to fetch promotions',
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Get statistics for the dashboard
  const getPromoStatistics = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await posApiService.getPromoStatistics();
      setStatistics(data);
    } catch (err: any) {
      console.error('Error fetching promo statistics:', err);
      setError(err.message || 'Error fetching promo statistics');
      toast({
        title: "Error",
        description: err.message || 'Failed to fetch promo statistics',
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Apply a voucher to a transaction
  const applyVoucher = useCallback(async (voucherCode: string, subtotal: number = initialSubtotal) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const voucher = await posApiService.applyVoucherToTransaction(voucherCode, subtotal);
      setSelectedVoucher(voucher);
      return voucher;
    } catch (err: any) {
      console.error('Error applying voucher:', err);
      setError(err.message || 'Error applying voucher');
      toast({
        title: "Error",
        description: err.message || 'Failed to apply voucher',
        variant: "destructive"
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [initialSubtotal, toast]);

  // Create or update a voucher
  const saveVoucher = useCallback(async (voucher: Partial<Voucher>) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const savedVoucher = await posApiService.saveVoucher(voucher);
      
      // Update the vouchers list
      setVouchers(prev => {
        const existingIndex = prev.findIndex(v => v.id === savedVoucher.id);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = savedVoucher;
          return updated;
        } else {
          return [...prev, savedVoucher];
        }
      });
      
      toast({
        title: `Voucher ${voucher.id ? 'updated' : 'created'} successfully`,
        description: `Voucher code: ${savedVoucher.code}`,
      });
      
      return savedVoucher;
    } catch (err: any) {
      console.error(`Error ${voucher.id ? 'updating' : 'creating'} voucher:`, err);
      setError(err.message || `Error ${voucher.id ? 'updating' : 'creating'} voucher`);
      toast({
        title: "Error",
        description: err.message || `Failed to ${voucher.id ? 'update' : 'create'} voucher`,
        variant: "destructive"
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Create or update a promotion
  const savePromotion = useCallback(async (promotion: Partial<Promotion>) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const savedPromotion = await posApiService.savePromotion(promotion);
      
      // Update the promotions list
      setPromotions(prev => {
        const existingIndex = prev.findIndex(p => p.id === savedPromotion.id);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = savedPromotion;
          return updated;
        } else {
          return [...prev, savedPromotion];
        }
      });
      
      toast({
        title: `Promotion ${promotion.id ? 'updated' : 'created'} successfully`,
        description: `Promotion: ${savedPromotion.name}`,
      });
      
      return savedPromotion;
    } catch (err: any) {
      console.error(`Error ${promotion.id ? 'updating' : 'creating'} promotion:`, err);
      setError(err.message || `Error ${promotion.id ? 'updating' : 'creating'} promotion`);
      toast({
        title: "Error",
        description: err.message || `Failed to ${promotion.id ? 'update' : 'create'} promotion`,
        variant: "destructive"
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Delete a voucher
  const deleteVoucher = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      await posApiService.deleteVoucher(id);
      
      // Remove from state
      setVouchers(prev => prev.filter(v => v.id !== id));
      
      toast({
        title: "Voucher deleted successfully",
      });
      
      return true;
    } catch (err: any) {
      console.error('Error deleting voucher:', err);
      setError(err.message || 'Error deleting voucher');
      toast({
        title: "Error",
        description: err.message || 'Failed to delete voucher',
        variant: "destructive"
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Delete a promotion
  const deletePromotion = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      await posApiService.deletePromotion(id);
      
      // Remove from state
      setPromotions(prev => prev.filter(p => p.id !== id));
      
      toast({
        title: "Promotion deleted successfully",
      });
      
      return true;
    } catch (err: any) {
      console.error('Error deleting promotion:', err);
      setError(err.message || 'Error deleting promotion');
      toast({
        title: "Error",
        description: err.message || 'Failed to delete promotion',
        variant: "destructive"
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Record voucher usage in transaction
  const recordVoucherUsage = useCallback(async (
    voucherId: string, 
    transactionId: string, 
    amount: number
  ) => {
    try {
      await posApiService.trackVoucherUsage(voucherId, transactionId, amount);
      return true;
    } catch (err: any) {
      console.error('Error recording voucher usage:', err);
      // Don't block transaction completion, just log the error
      return false;
    }
  }, []);

  // Initialize - fetch data on mount
  useEffect(() => {
    const initializePromoData = async () => {
      await Promise.all([
        getAvailableVouchers(),
        getAvailablePromotions(),
        getPromoStatistics()
      ]);
    };

    initializePromoData();
  }, [getAvailableVouchers, getAvailablePromotions, getPromoStatistics]);

  return {
    // Data
    vouchers,
    promotions,
    statistics,
    selectedVoucher,
    isLoading,
    error,
    
    // Voucher operations
    getAvailableVouchers,
    applyVoucher,
    saveVoucher,
    deleteVoucher,
    setSelectedVoucher,
    
    // Promotion operations
    getAvailablePromotions,
    savePromotion,
    deletePromotion,
    
    // Statistics
    getPromoStatistics,
    
    // Transaction integration
    recordVoucherUsage,
  };
}
