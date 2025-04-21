import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  FaTicketAlt, 
  FaTags, 
  FaCheck, 
  FaTimes, 
  FaPercentage,
  FaExclamationTriangle,
  FaSpinner,
  FaExclamation
} from 'react-icons/fa';
import useVoucherMock from '@/hooks/use-voucher-mock';
import { Voucher } from '@/pages/api/promotion/vouchers';

// Function to format currency in IDR
const formatIDR = (value: number): string => {
  if (value === undefined || value === null || isNaN(value)) {
    return 'Rp 0';
  }
  return `Rp ${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
};

interface VoucherSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyVoucher: (voucher: Voucher) => void;
  currentSubtotal: number;
}

const VoucherSelector: React.FC<VoucherSelectorProps> = ({
  isOpen,
  onClose,
  onApplyVoucher,
  currentSubtotal
}) => {
  const [voucherCode, setVoucherCode] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  
  // Use the mock voucher hook instead of the real one to avoid loading issues
  const { 
    vouchers, 
    isLoading, 
    error: apiError, 
    validateVoucher,
    applyVoucher,
    fetchVouchers
  } = useVoucherMock();
  
  // Refresh vouchers when dialog opens
  useEffect(() => {
    if (isOpen) {
      fetchVouchers();
      setVoucherCode('');
      setLocalError(null);
    }
  }, [isOpen, fetchVouchers]);
  
  // Handle manual voucher application
  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) {
      setLocalError('Silakan masukkan kode voucher');
      return;
    }
    
    // Validate the voucher code with the API
    const validVoucher = await validateVoucher(voucherCode.trim(), currentSubtotal);
    
    if (validVoucher) {
      onApplyVoucher(validVoucher);
      setVoucherCode('');
      setLocalError(null);
      onClose();
    }
  };
  
  // Apply a voucher from the list
  const handleSelectVoucher = (voucher: Voucher) => {
    // Apply the voucher and check minimum purchase
    const result = applyVoucher(voucher, currentSubtotal);
    
    if (result) {
      onApplyVoucher(voucher);
      onClose();
      setLocalError(null);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden rounded-xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-orange-500 p-4 text-white">
          <DialogTitle className="text-lg font-bold text-white flex items-center gap-2 m-0">
            <FaTicketAlt />
            Voucher Diskon
          </DialogTitle>
        </div>
        
        <div className="p-5">
          {/* Manual voucher entry */}
          <div className="mb-5">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Masukkan Kode Voucher</h3>
            <div className="flex gap-2">
              <Input
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value)}
                placeholder="Masukkan kode (mis. WELCOME20)"
                className="flex-1 border-red-200 focus:border-red-400 focus:ring-red-400"
              />
              <Button 
                onClick={handleApplyVoucher}
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                disabled={isLoading}
              >
                {isLoading ? (
                  <FaSpinner className="mr-1 animate-spin" size={12} />
                ) : (
                  <FaCheck className="mr-1" size={12} />
                )}
                Terapkan
              </Button>
            </div>
            {localError && <p className="text-red-500 text-xs mt-1">{localError}</p>}
            {apiError && <p className="text-red-500 text-xs mt-1">{apiError}</p>}
          </div>

          {/* Available vouchers */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
              <FaTags size={14} className="text-red-500" />
              Voucher Tersedia
            </h3>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <FaSpinner className="text-red-500 animate-spin" size={24} />
                <span className="ml-2 text-gray-600">Memuat voucher...</span>
              </div>
            ) : vouchers.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-lg">
                <FaExclamation className="mx-auto text-gray-400" size={24} />
                <p className="mt-2 text-gray-500">Tidak ada voucher yang tersedia saat ini</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {vouchers.map((voucher) => (
                  <button
                    key={voucher.id}
                    onClick={() => handleSelectVoucher(voucher)}
                    className="w-full text-left bg-white border border-gray-100 rounded-lg p-3 hover:bg-red-50 hover:border-red-100 transition-colors"
                    disabled={voucher.minPurchase ? currentSubtotal < voucher.minPurchase : false}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-800 flex items-center gap-1">
                        <span className="px-1.5 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded-md">
                          {voucher.code}
                        </span>
                      </span>
                      <span className="text-red-600 font-medium">
                        {voucher.discountType === 'percentage' 
                          ? `${voucher.discount}% OFF` 
                          : `${formatIDR(voucher.discount)} OFF`}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{voucher.description}</p>
                    
                    {voucher.minPurchase > 0 && (
                      <div className={`mt-1 text-xs flex items-center gap-1 ${
                        currentSubtotal < voucher.minPurchase ? 'text-amber-600' : 'text-green-600'
                      }`}>
                        {currentSubtotal < voucher.minPurchase ? (
                          <FaExclamationTriangle size={10} />
                        ) : (
                          <FaCheck size={10} />
                        )}
                        <span>
                          Min. pembelian: {formatIDR(voucher.minPurchase)}
                          {currentSubtotal < voucher.minPurchase && ` (${formatIDR(voucher.minPurchase - currentSubtotal)} lagi)`}
                        </span>
                      </div>
                    )}
                    
                    {voucher.maxDiscount && (
                      <div className="mt-1 text-xs text-amber-600 flex items-center gap-1">
                        <span>Maks. diskon: {formatIDR(voucher.maxDiscount)}</span>
                      </div>
                    )}
                    
                    {voucher.validUntil && (
                      <div className="mt-1 text-xs text-gray-500 flex items-center gap-1">
                        <span>Berlaku sampai: {new Date(voucher.validUntil).toLocaleDateString('id-ID')}</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <DialogFooter className="bg-gray-50 p-4 border-t border-gray-100">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-gray-200"
          >
            <FaTimes className="mr-1" size={12} /> Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default VoucherSelector;
