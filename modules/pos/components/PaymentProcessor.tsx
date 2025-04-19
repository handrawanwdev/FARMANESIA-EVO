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
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden rounded-xl">
        <div className="bg-gradient-to-r from-red-600 to-orange-500 p-5 text-white">
          <DialogTitle className="text-xl font-bold flex items-center gap-2 mb-3">
            <FaWallet />
            Payment
          </DialogTitle>
          
          <div className="flex items-center justify-between bg-white bg-opacity-10 rounded-lg p-3">
            <div className="flex items-center">
              <FaShoppingCart className="mr-2 opacity-70" size={18} />
              <span className="opacity-90">Total Amount</span>
            </div>
            <span className="text-2xl font-bold">{formatIDR(total)}</span>
          </div>
        </div>
        
        {isProcessing ? (
          <div className="flex flex-col items-center justify-center py-12 px-6">
            <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-5">
              <FaSpinner className="text-red-500 w-10 h-10 animate-spin" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Processing Payment</h3>
            <p className="text-gray-600 text-center">Please wait a moment while we process your payment</p>
          </div>
        ) : isSuccess ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 bg-green-50">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-5">
              <FaCheckCircle className="text-green-500 w-12 h-12" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Payment Successful</h3>
            <p className="text-gray-600 text-center">Thank you for your purchase</p>
            <p className="text-gray-500 text-sm mt-4">Generating receipt...</p>
          </div>
        ) : (
          <div className="p-6">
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
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Select Payment Method</h3>
            <Tabs defaultValue="cash" value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as any)}>
              <TabsList className="grid grid-cols-4 mb-4 p-1 bg-gray-50">
                <TabsTrigger value="cash" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md">
                  <div className="flex flex-col items-center gap-1 py-2">
                    <FaCashRegister size={16} />
                    <span className="text-xs font-medium">Cash</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger value="card" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md">
                  <div className="flex flex-col items-center gap-1 py-2">
                    <FaCreditCard size={16} />
                    <span className="text-xs font-medium">Card</span>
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
              
              <TabsContent value="cash" className="space-y-4">
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                  <div className="mb-5">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center gap-1">
                        <FaMoneyBillWave size={14} className="text-red-500" />
                        <span>Amount Received</span>
                      </div>
                    </label>
                    <Input
                      type="text"
                      value={cashAmountInput}
                      onChange={(e) => handleCashAmountChange(e.target.value)}
                      placeholder="0"
                      className="text-lg font-bold border-gray-200 focus:border-red-400 focus:ring-red-400 py-6"
                    />
                  </div>
                
                  <div className="mb-5">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quick Add
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {quickCashOptions.map((amount) => (
                        <button
                          key={amount}
                          onClick={() => handleAddCashAmount(amount)}
                          className="py-2 px-3 bg-red-50 border border-red-100 rounded-lg text-sm font-medium text-red-600 hover:bg-red-100 transition-colors"
                        >
                          {formatIDR(amount)}
                        </button>
                      ))}
                    </div>
                  </div>
                
                  {/* Change calculation */}
                  {cashAmount > 0 && (
                    <div className="rounded-xl overflow-hidden border border-gray-200">
                      <div className="bg-gray-50 p-3">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-600">Total Payment</span>
                          <span className="text-sm font-medium text-gray-800">{formatIDR(total)}</span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-600">Amount Received</span>
                          <span className="text-sm font-medium text-gray-800">{formatIDR(cashAmount)}</span>
                        </div>
                      </div>
                      <div className="p-3 flex justify-between items-center bg-white">
                        <span className="font-medium text-gray-800">Change</span>
                        <span className={`font-bold text-base ${cashAmount >= total ? 'text-green-600' : 'text-red-600'}`}>
                          {cashAmount >= total ? formatIDR(calculateChange()) : 'Insufficient: ' + formatIDR(total - cashAmount)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="card">
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm text-center">
                  <div className="bg-blue-50 w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <FaCreditCard className="text-blue-500" size={24} />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">Card Payment</h3>
                  <p className="text-sm text-gray-600 mb-6">Please swipe or tap your card on the EDC machine</p>
                  
                  <div className="flex flex-col items-center justify-center p-4 mb-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl">
                    <span className="text-sm mb-1 opacity-80">Amount to Pay</span>
                    <span className="font-bold text-2xl">{formatIDR(total)}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mt-6">
                    <div className="text-center p-3 border border-gray-200 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Debit Card</p>
                      <p className="text-sm font-medium">All Banks</p>
                    </div>
                    <div className="text-center p-3 border border-gray-200 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Credit Card</p>
                      <p className="text-sm font-medium">Visa / Mastercard</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="qris">
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm text-center">
                  <div className="bg-green-50 w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <FaQrcode className="text-green-500" size={24} />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">QRIS Payment</h3>
                  <p className="text-sm text-gray-600 mb-4">Scan the following QR code with your e-wallet app</p>
                  
                  <div className="w-48 h-48 bg-white p-3 mx-auto mb-4 rounded-lg border border-gray-200 shadow-sm">
                    <div className="w-full h-full bg-white border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                      <span className="text-sm text-gray-400">QR Code Demo</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-center justify-center p-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl">
                    <span className="text-sm mb-1 opacity-80">Amount to Pay</span>
                    <span className="font-bold text-xl">{formatIDR(total)}</span>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="ewallet">
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                  <div className="flex items-center justify-center mb-5">
                    <div className="bg-purple-50 w-12 h-12 rounded-full flex items-center justify-center mr-3">
                      <FaMobileAlt className="text-purple-500" size={18} />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold text-gray-800">E-Wallet Payment</h3>
                      <p className="text-sm text-gray-600">Select your preferred e-wallet</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    {['GoPay', 'OVO', 'Dana', 'ShopeePay'].map((wallet) => (
                      <button
                        key={wallet}
                        className="p-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-800 hover:bg-purple-50 hover:border-purple-200 transition-colors flex items-center justify-center gap-2"
                      >
                        <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                          <FaWallet size={10} className="text-purple-500" />
                        </div>
                        {wallet}
                      </button>
                    ))}
                  </div>
                  
                  <div className="flex flex-col items-center justify-center p-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl">
                    <span className="text-sm mb-1 opacity-80">Amount to Pay</span>
                    <span className="font-bold text-xl">{formatIDR(total)}</span>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
        
        {!isProcessing && !isSuccess && (
          <div className="p-6 bg-gray-50 border-t border-gray-200">
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleCloseDialog}
                className="flex-1 border-gray-200 text-gray-700 hover:bg-gray-100 h-12"
                disabled={isProcessing}
              >
                <FaTimes className="mr-2" size={12} /> Cancel
              </Button>
              
              <Button
                onClick={handlePayment}
                disabled={
                  (paymentMethod === 'cash' && cashAmount < total) ||
                  isProcessing
                }
                className="flex-1 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white h-12"
              >
                <FaCheckCircle className="mr-2" size={12} /> 
                Process Payment
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PaymentProcessor;
