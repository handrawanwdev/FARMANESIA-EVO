import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  FaCashRegister, 
  FaCreditCard, 
  FaQrcode, 
  FaMobileAlt, 
  FaMoneyBillWave, 
  FaSpinner,
  FaCheckCircle,
  FaTimes,
  FaUser,
  FaPhoneAlt,
  FaIdCard,
  FaReceipt,
  FaBusinessTime,
  FaShoppingCart,
  FaWallet
} from 'react-icons/fa';

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  type: string;
  createdAt: string;
}

interface PaymentProcessorProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPaymentMethod?: 'cash' | 'card' | 'qris' | 'ewallet' | null;
  onSelectPaymentMethod?: (method: 'cash' | 'card' | 'qris' | 'ewallet') => void;
  cashAmount?: number;
  onCashAmountChange?: (amount: number) => void;
  subtotal?: number;
  discount?: number;
  tax?: number;
  total: number;
  onCompletePayment: (method: 'cash' | 'card' | 'qris' | 'ewallet', amount?: number) => void;
  customer?: Customer | null;
  hasMinimumAmount?: boolean;
}

// Function to format currency in IDR
const formatIDR = (value: number): string => {
  if (value === undefined || value === null || isNaN(value)) {
    return 'Rp 0';
  }
  return `Rp ${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
};

const PaymentProcessor: React.FC<PaymentProcessorProps> = ({
  isOpen,
  onClose,
  selectedPaymentMethod: initialPaymentMethod,
  onSelectPaymentMethod,
  cashAmount: externalCashAmount,
  onCashAmountChange: externalCashAmountChange,
  subtotal = 0,
  discount = 0,
  tax = 0,
  total,
  onCompletePayment,
  customer,
  hasMinimumAmount = false
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'qris' | 'ewallet'>('cash');
  const [cashAmount, setCashAmount] = useState<number>(0);
  const [cashAmountInput, setCashAmountInput] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  // Quick cash amount options
  const quickCashOptions = [5000, 10000, 20000, 50000, 100000];
  
  // Calculate change for cash payment
  const calculateChange = () => {
    if (paymentMethod !== 'cash' || !cashAmount) return 0;
    return Math.max(0, cashAmount - total);
  };
  
  // Handle cash amount change
  const handleCashAmountChange = (value: string) => {
    // Only allow numeric input
    if (/^\d*$/.test(value)) {
      setCashAmountInput(value);
      setCashAmount(Number(value) || 0);
    }
  };
  
  // Handle adding predefined cash amount
  const handleAddCashAmount = (amount: number) => {
    const newAmount = cashAmount + amount;
    setCashAmount(newAmount);
    setCashAmountInput(newAmount.toString());
  };
  
  // Handle payment process
  const handlePayment = () => {
    // Validate cash amount
    if (paymentMethod === 'cash' && cashAmount < total) {
      return; // Not enough cash
    }
    
    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      
      // Delay before completing payment
      setTimeout(() => {
        onCompletePayment(paymentMethod, cashAmount);
        // Reset states
        setIsSuccess(false);
        setPaymentMethod('cash');
        setCashAmount(0);
        setCashAmountInput('');
      }, 1000);
    }, 1500);
  };
  
  // Close dialog and reset states
  const handleCloseDialog = () => {
    if (!isProcessing) {
      onClose();
      setPaymentMethod('cash');
      setCashAmount(0);
      setCashAmountInput('');
      setIsSuccess(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={handleCloseDialog}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden rounded-xl max-h-[85vh] flex flex-col">
        <div className="bg-gradient-to-r from-red-600 to-orange-500 p-3 text-white flex-shrink-0">
          <DialogTitle className="text-base font-bold flex items-center gap-2 mb-2">
            <FaWallet />
            Pembayaran
          </DialogTitle>
          
          <div className="flex items-center justify-between bg-white bg-opacity-10 rounded-lg p-2">
            <div className="flex items-center">
              <FaShoppingCart className="mr-2 opacity-70" size={18} />
              <span className="opacity-90">Total Pembayaran</span>
            </div>
            <span className="text-lg font-bold">{formatIDR(total)}</span>
          </div>
        </div>
        
        {isProcessing ? (
          <div className="flex flex-col items-center justify-center py-12 px-6">
            <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-5">
              <FaSpinner className="text-red-500 w-10 h-10 animate-spin" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Memproses Pembayaran</h3>
            <p className="text-gray-600 text-center">Mohon tunggu sebentar sementara kami memproses pembayaran Anda</p>
          </div>
        ) : isSuccess ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 bg-green-50">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-5">
              <FaCheckCircle className="text-green-500 w-12 h-12" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Pembayaran Berhasil</h3>
            <p className="text-gray-600 text-center">Terima kasih atas pembelian Anda</p>
            <p className="text-gray-500 text-sm mt-4">Membuat struk...</p>
          </div>
        ) : (
          <div className="p-3 overflow-y-auto flex-grow">
            {/* Customer info card */}
            {customer && (
              <div className="bg-gray-50 p-4 rounded-xl mb-6 border border-gray-100 flex items-center">
                <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center mr-4">
                  <FaUser className="text-red-500" size={18} />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-0.5">{customer.name}</h4>
                  <div className="flex items-center text-sm text-gray-500 gap-3">
                    {customer.phone && (
                      <div className="flex items-center gap-1">
                        <FaPhoneAlt size={12} />
                        <span>{customer.phone}</span>
                      </div>
                    )}
                    {customer.type && (
                      <div className="flex items-center gap-1">
                        <FaIdCard size={12} />
                        <span>{customer.type}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {/* Payment method selector */}
            <h3 className="text-sm font-semibold text-gray-800 mb-2">Pilih Metode Pembayaran</h3>
            <Tabs defaultValue="cash" value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as any)}>
              <TabsList className="grid grid-cols-4 mb-4 p-1 bg-gray-50">
                <TabsTrigger value="cash" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md">
                  <div className="flex flex-col items-center gap-1 py-2">
                    <FaCashRegister size={16} />
                    <span className="text-xs font-medium">Tunai</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger value="card" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md">
                  <div className="flex flex-col items-center gap-1 py-2">
                    <FaCreditCard size={16} />
                    <span className="text-xs font-medium">Kartu</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger value="qris" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md">
                  <div className="flex flex-col items-center gap-1 py-2">
                    <FaQrcode size={16} />
                    <span className="text-xs font-medium">QRIS</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger value="ewallet" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md">
                  <div className="flex flex-col items-center gap-1 py-2">
                    <FaMobileAlt size={16} />
                    <span className="text-xs font-medium">E-Wallet</span>
                  </div>
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="cash" className="space-y-3">
                <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                  <div className="mb-3">
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      <div className="flex items-center gap-1">
                        <FaMoneyBillWave size={12} className="text-red-500" />
                        <span>Uang Diterima</span>
                      </div>
                    </label>
                    <Input
                      type="text"
                      value={cashAmountInput}
                      onChange={(e) => handleCashAmountChange(e.target.value)}
                      placeholder="0"
                      className="text-base font-bold border-gray-200 focus:border-red-400 focus:ring-red-400 py-2 h-10"
                    />
                  </div>
                
                  <div className="mb-3">
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Tambah Cepat
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {quickCashOptions.map((amount) => (
                        <button
                          key={amount}
                          onClick={() => handleAddCashAmount(amount)}
                          className="py-1 px-2 bg-red-50 border border-red-100 rounded-lg text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
                        >
                          {formatIDR(amount)}
                        </button>
                      ))}
                    </div>
                  </div>
                
                  {/* Change calculation */}
                  {cashAmount > 0 && (
                    <div className="rounded-xl overflow-hidden border border-gray-200">
                      <div className="bg-gray-50 p-2">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-600">Total Pembayaran</span>
                          <span className="text-sm font-medium text-gray-800">{formatIDR(total)}</span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-600">Uang Diterima</span>
                          <span className="text-sm font-medium text-gray-800">{formatIDR(cashAmount)}</span>
                        </div>
                      </div>
                      <div className="p-2 flex justify-between items-center bg-white">
                        <span className="font-medium text-gray-800">Kembalian</span>
                        <span className={`font-bold text-base ${cashAmount >= total ? 'text-green-600' : 'text-red-600'}`}>
                          {cashAmount >= total ? formatIDR(calculateChange()) : 'Kurang: ' + formatIDR(total - cashAmount)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="card" className="max-h-[calc(50vh-150px)] overflow-y-auto">
                <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm text-center">
                  <div className="bg-blue-50 w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center">
                    <FaCreditCard className="text-blue-500" size={18} />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-1 text-sm">Pembayaran Kartu</h3>
                  <p className="text-xs text-gray-600 mb-3">Silakan gesek atau tap kartu Anda pada mesin EDC</p>
                  
                  <div className="flex flex-col items-center justify-center p-2 mb-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl">
                    <span className="text-xs mb-0.5 opacity-80">Jumlah Bayar</span>
                    <span className="font-bold text-base">{formatIDR(total)}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mt-6">
                    <div className="text-center p-3 border border-gray-200 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Kartu Debit</p>
                      <p className="text-sm font-medium">Semua Bank</p>
                    </div>
                    <div className="text-center p-3 border border-gray-200 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Kartu Kredit</p>
                      <p className="text-sm font-medium">Visa / Mastercard</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="qris" className="max-h-[calc(50vh-150px)] overflow-y-auto">
                <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm text-center">
                  <div className="bg-green-50 w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center">
                    <FaQrcode className="text-green-500" size={18} />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-1 text-sm">Pembayaran QRIS</h3>
                  <p className="text-xs text-gray-600 mb-2">Pindai kode QR berikut dengan aplikasi e-wallet Anda</p>
                  
                  <div className="w-36 h-36 bg-white p-2 mx-auto mb-3 rounded-lg border border-gray-200 shadow-sm">
                    <div className="w-full h-full bg-white border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                      <span className="text-sm text-gray-400">Demo Kode QR</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-center justify-center p-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl">
                    <span className="text-xs mb-0.5 opacity-80">Jumlah Bayar</span>
                    <span className="font-bold text-base">{formatIDR(total)}</span>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="ewallet" className="max-h-[calc(50vh-150px)] overflow-y-auto">
                <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                  <div className="flex items-center justify-center mb-3">
                    <div className="bg-purple-50 w-10 h-10 rounded-full flex items-center justify-center mr-2">
                      <FaMobileAlt className="text-purple-500" size={16} />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold text-gray-800 text-sm">Pembayaran E-Wallet</h3>
                      <p className="text-xs text-gray-600">Pilih e-wallet favorit Anda</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {['GoPay', 'OVO', 'Dana', 'ShopeePay'].map((wallet) => (
                      <button
                        key={wallet}
                        className="p-2 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-800 hover:bg-purple-50 hover:border-purple-200 transition-colors flex items-center justify-center gap-1"
                      >
                        <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                          <FaWallet size={10} className="text-purple-500" />
                        </div>
                        {wallet}
                      </button>
                    ))}
                  </div>
                  
                  <div className="flex flex-col items-center justify-center p-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl">
                    <span className="text-xs mb-0.5 opacity-80">Jumlah Bayar</span>
                    <span className="font-bold text-base">{formatIDR(total)}</span>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
        
        {!isProcessing && !isSuccess && (
          <div className="p-3 bg-gray-50 border-t border-gray-200 flex-shrink-0">
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleCloseDialog}
                className="flex-1 border-gray-200 text-gray-700 hover:bg-gray-100 h-9 text-xs"
                disabled={isProcessing}
              >
                <FaTimes className="mr-2" size={12} /> Batal
              </Button>
              
              <Button
                onClick={handlePayment}
                disabled={
                  (paymentMethod === 'cash' && cashAmount < total) ||
                  isProcessing
                }
                className="flex-1 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white h-9 text-xs"
              >
                <FaCheckCircle className="mr-2" size={12} /> 
                Proses Pembayaran
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PaymentProcessor;
