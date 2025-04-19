import { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Voucher } from '@/pages/api/promotion/vouchers';

interface UseVoucherProps {
  initialSubtotal?: number;
}

export default function useVoucher({ initialSubtotal = 0 }: UseVoucherProps = {}) {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const { toast } = useToast();

  // Fetch all available vouchers
  const fetchVouchers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch('/api/promotion/vouchers');
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to fetch vouchers');
      }
      
      setVouchers(result.data);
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
  };

  // Validate a voucher code
  const validateVoucher = async (code: string, subtotal: number) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch('/api/promotion/vouchers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, subtotal }),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Invalid voucher');
      }
      
      const voucher = result.data;
      setSelectedVoucher(voucher);
      
      return voucher;
    } catch (err: any) {
      console.error('Error validating voucher:', err);
      setError(err.message || 'Error validating voucher');
      toast({
        title: "Error de Voucher",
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
    
    toast({
      title: "Voucher berhasil diterapkan",
      description: `Voucher ${voucher.code} berhasil diterapkan dengan diskon ${voucher.discount}%`
    });
    
    return voucher;
  };

  // Remove applied voucher
  const removeVoucher = () => {
    setSelectedVoucher(null);
    
    toast({
      title: "Voucher dihapus",
      description: "Voucher telah dihapus dari transaksi"
    });
  };

  // Calculate discount amount based on subtotal and voucher
  const calculateDiscountAmount = (subtotal: number, voucher: Voucher | null = selectedVoucher) => {
    if (!voucher) return 0;
    
    let discountAmount = 0;
    
    if (voucher.discountType === 'percentage') {
      discountAmount = (subtotal * voucher.discount) / 100;
      
      // Apply maximum discount if specified
      if (voucher.maxDiscount && discountAmount > voucher.maxDiscount) {
        discountAmount = voucher.maxDiscount;
      }
    } else { // fixed amount
      discountAmount = voucher.discount;
    }
    
    return discountAmount;
  };

  // Fetch vouchers on component mount
  useEffect(() => {
    fetchVouchers();
  }, []);

  return {
    vouchers,
    isLoading,
    error,
    selectedVoucher,
    fetchVouchers,
    validateVoucher,
    applyVoucher,
    removeVoucher,
    calculateDiscountAmount
  };
}
