import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Voucher } from '@/pages/api/promotion/vouchers';

interface UseVoucherProps {
  initialSubtotal?: number;
}

// Mock vouchers data
const MOCK_VOUCHERS: Voucher[] = [
  {
    id: '1',
    code: 'SAVE10',
    discount: 10,
    discountType: 'percentage',
    minPurchase: 0,
    maxDiscount: 50000,
    validUntil: '2025-12-31T23:59:59Z',
    description: 'Diskon 10% untuk semua produk',
    status: 'active',
    tenantId: 'default-tenant'
  },
  {
    id: '2',
    code: 'SAVE20',
    discount: 20,
    discountType: 'percentage',
    minPurchase: 100000,
    maxDiscount: 100000,
    validUntil: '2025-12-31T23:59:59Z',
    description: 'Diskon 20% dengan minimum pembelian Rp 100.000',
    status: 'active',
    tenantId: 'default-tenant'
  },
  {
    id: '3',
    code: 'WELCOME15',
    discount: 15,
    discountType: 'percentage',
    minPurchase: 50000,
    maxDiscount: 75000,
    validUntil: '2025-12-31T23:59:59Z',
    description: 'Diskon 15% untuk pelanggan baru, min. pembelian Rp 50.000',
    status: 'active',
    tenantId: 'default-tenant'
  }
];

export default function useVoucherMock({ initialSubtotal = 0 }: UseVoucherProps = {}) {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const { toast } = useToast();

  // Simulate fetching all available vouchers
  const fetchVouchers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Just return the mock data
      setVouchers(MOCK_VOUCHERS);
    } catch (err: any) {
      console.error('Error fetching vouchers:', err);
      setError('Error fetching vouchers');
      toast({
        title: "Error",
        description: 'Failed to fetch vouchers',
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Validate a voucher code against our mock data
  const validateVoucher = async (code: string, subtotal: number) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Find the voucher in our mock data
      const voucher = MOCK_VOUCHERS.find(v => v.code.toUpperCase() === code.toUpperCase());
      
      if (!voucher) {
        throw new Error('Invalid voucher code');
      }
      
      // Check if the voucher is usable with the current subtotal
      if (voucher.minPurchase && voucher.minPurchase > subtotal) {
        throw new Error(`Minimum purchase of Rp ${voucher.minPurchase.toLocaleString('id-ID')} required`);
      }
      
      setSelectedVoucher(voucher);
      return voucher;
    } catch (err: any) {
      console.error('Error validating voucher:', err);
      setError(err.message || 'Error validating voucher');
      toast({
        title: "Voucher Error",
        description: err.message || 'Invalid voucher code',
        variant: "destructive"
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Apply voucher to current transaction
  const applyVoucher = (voucher: Voucher, currentSubtotal: number) => {
    // Check minimum purchase requirement
    if (voucher.minPurchase > currentSubtotal) {
      const formattedMinPurchase = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(voucher.minPurchase);
      
      toast({
        title: "Minimal pembelian tidak terpenuhi",
        description: `Minimal pembelian ${formattedMinPurchase} untuk menggunakan voucher ini`,
        variant: "destructive"
      });
      return null;
    }
    
    setSelectedVoucher(voucher);
    return voucher;
  };

  // Remove applied voucher
  const removeVoucher = () => {
    setSelectedVoucher(null);
  };

  // Calculate discount amount based on voucher
  const calculateDiscount = (subtotal: number) => {
    if (!selectedVoucher) return 0;
    
    let discountAmount = 0;
    
    if (selectedVoucher.discountType === 'percentage') {
      discountAmount = (subtotal * selectedVoucher.discount) / 100;
      
      // Apply max discount if specified
      if (selectedVoucher.maxDiscount && discountAmount > selectedVoucher.maxDiscount) {
        discountAmount = selectedVoucher.maxDiscount;
      }
    } else {
      // Fixed amount discount
      discountAmount = selectedVoucher.discount;
    }
    
    return discountAmount;
  };

  useEffect(() => {
    // Fetch vouchers on initial load
    fetchVouchers();
  }, [fetchVouchers]);

  return {
    vouchers,
    isLoading,
    error,
    selectedVoucher,
    fetchVouchers,
    validateVoucher,
    applyVoucher,
    removeVoucher,
    calculateDiscount
  };
}
