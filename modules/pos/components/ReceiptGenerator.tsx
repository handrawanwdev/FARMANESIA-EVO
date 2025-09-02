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
import { SimplifiedProduct } from '@/types/simplified-products';
import { 
  FaCheckCircle, 
  FaPrint, 
  FaWhatsapp, 
  FaEnvelope,
  FaFileInvoice,
  FaTimes
} from 'react-icons/fa';

// Define product type with stock information
interface ProductWithStock extends SimplifiedProduct {
  stock: number;
  minStock: number;
  buyPrice: number;
  barcode?: string;
  sku?: string;
  priceWithDiscount?: number;
}

interface CartItem {
  product: ProductWithStock;
  quantity: number;
  subtotal: number;
  discount?: number;
}

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  type: string;
  createdAt: string;
}

interface ReceiptGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  // Nuevos props
  items?: CartItem[];
  customerName?: string;
  cashierName?: string;
  date?: string;
  change?: number;
  onPrint?: () => void;
  // Props antiguos para compatibilidad
  cartItems?: CartItem[];
  customer?: Customer | null;
  paymentMethod: 'cash' | 'card' | 'qris' | 'ewallet' | null;
  // Prescription tracking
  hasPrescription?: boolean;
  cashAmount?: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  onSendToWhatsApp: (phoneNumber: string) => void;
}

// Function to format currency in IDR
const formatIDR = (value: number): string => {
  if (value === undefined || value === null || isNaN(value)) {
    return 'Rp 0';
  }
  return `Rp ${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
};

const ReceiptGenerator: React.FC<ReceiptGeneratorProps> = ({
  isOpen,
  onClose,
  // Usar items o cartItems (compatibilidad hacia atrás)
  items = [],
  cartItems = [],
  // Usar customerName o customer?.name
  customerName,
  customer,
  cashierName = 'Kasir',
  paymentMethod,
  cashAmount = 0,
  change = 0,
  date = new Date().toISOString(),
  subtotal,
  discount,
  tax,
  total,
  onPrint,
  onSendToWhatsApp
}) => {
  // Para compatibilidad, usar items si está disponible, de lo contrario usar cartItems
  const displayItems = items.length > 0 ? items : cartItems;
  // Para compatibilidad, usar customerName si está disponible, de lo contrario usar customer?.name
  const displayCustomerName = customerName || customer?.name || 'Pelanggan Umum';
  const [showWaDialog, setShowWaDialog] = useState(false);
  const [isWhatsappOpen, setIsWhatsappOpen] = useState(false);
  const [isWhatsappInputVisible, setIsWhatsappInputVisible] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('');

  // Generate transaction ID
  const transactionId = React.useMemo(() => {
    const date = new Date();
    const year = date.getFullYear().toString().slice(2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    
    return `INV${year}${month}${day}-${random}`;
  }, []);

  const generateReceiptText = () => {
    const customerInfo = `Customer: ${displayCustomerName}\n`;
    const dateTime = `Date: ${new Date(date).toLocaleString('id-ID')}\n`;
    let itemsText = '\nItems:\n';
    displayItems.forEach((item, index) => {
      itemsText += `${index + 1}. ${item.product.name} x${item.quantity} - ${formatIDR(item.subtotal)}\n`;
    });
    const subtotalText = `Subtotal: ${formatIDR(subtotal)}\n`;
    const discountText = discount > 0 ? `Discount: -${formatIDR(discount)}\n` : '';
    const taxText = `Tax: ${formatIDR(tax)}\n`;
    const totalText = `Total: ${formatIDR(total)}\n`;
    const paymentMethodText = `Payment Method: ${getPaymentMethodDisplay()}\n`;
    const cashAmountText = paymentMethod === 'cash' ? `Cash Amount: ${formatIDR(cashAmount)}\n` : '';
    const changeText = paymentMethod === 'cash' ? `Change: ${formatIDR(change)}\n` : '';

    return customerInfo + dateTime + itemsText + subtotalText + discountText + taxText + totalText + paymentMethodText + cashAmountText + changeText;
  };

  // Handle sending receipt to WhatsApp
  const handleSendToWhatsApp = () => {
    if (!whatsappNumber) {
      setIsWhatsappInputVisible(true);
      return;
    }
    
    onSendToWhatsApp(whatsappNumber);
  };

  // Format payment method for display
  const getPaymentMethodDisplay = (): string => {
    switch (paymentMethod) {
      case 'cash': return 'Tunai';
      case 'card': return 'Kartu Kredit/Debit';
      case 'qris': return 'QRIS';
      case 'ewallet': return 'E-Wallet';
      default: return 'Tidak Diketahui';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 overflow-hidden rounded-xl max-h-[90vh] flex flex-col">
        {/* Receipt Header with Success Message */}
        <div className="bg-gradient-to-r from-red-600 to-orange-500 p-3 text-white flex-shrink-0">
          <div className="flex items-center justify-between mb-2">
            <DialogTitle className="text-base font-bold text-white flex items-center gap-2 m-0">
              <FaFileInvoice />
              Bukti Pembayaran
            </DialogTitle>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.print()}
              className="border-white text-white hover:bg-white hover:bg-opacity-10"
            >
              <FaPrint className="mr-1" size={12} /> Cetak
            </Button>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <FaCheckCircle className="text-white" size={18} />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Pembayaran Berhasil</h3>
              <p className="opacity-80 text-xs">ID Transaksi: {transactionId}</p>
            </div>
          </div>
        </div>
        
        {/* Receipt Content */}
        <div className="px-3 py-3 overflow-y-auto flex-grow">
          <div className="p-3 bg-white">
            <div className="text-center mb-3">
              <h2 className="font-bold text-base text-red-600">FARMANESIA</h2>
              <div className="h-0.5 w-24 bg-gradient-to-r from-red-600 to-orange-500 mx-auto my-1"></div>
              <p className="text-gray-600 text-xs">Jl. Pharmacy No. 123, Jakarta</p>
              <p className="text-gray-600 text-xs">Tel: (021) 123-4567</p>
              <p className="text-gray-600 text-xs">{new Date(date).toLocaleString('id-ID')}</p>
            </div>
          
          </div>

          {/* Transaction Info */}
          <div className="flex justify-between items-center mb-3 text-xs">
            <div className="space-y-1">
              <p className="text-gray-500" suppressHydrationWarning>Tanggal: <span className="text-gray-800 font-medium">{new Date().toLocaleDateString('id-ID', {day: '2-digit', month: 'long', year: 'numeric'})}</span></p>
              <p className="text-gray-500" suppressHydrationWarning>Waktu: <span className="text-gray-800 font-medium">{new Date().toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit'})}</span></p>
            </div>
            <div className="space-y-1 text-right">
              <p className="text-gray-500">Kasir: <span className="text-gray-800 font-medium">Admin</span></p>
              {displayCustomerName && (
                <p className="text-gray-500">Pelanggan: <span className="text-gray-800 font-medium">{displayCustomerName}</span></p>
              )}
            </div>
          </div>
          
          {/* Items */}
          <div className="mb-3">
            <h3 className="font-medium text-gray-800 mb-2 text-xs uppercase">Detail Pembelian</h3>
            <div className="bg-gray-50 rounded-xl overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-red-600">
                    <th className="text-left py-2">Produk</th>
                    <th className="text-center py-2">Jumlah</th>
                    <th className="text-right py-2">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {displayItems.map((item, index) => (
                    <tr key={index} className="border-b border-gray-100">
                      <td className="py-2">
                        <div>{item.product.name}</div>
                        <div className="text-xs text-gray-500">{formatIDR(item.product.price)} x {item.quantity}</div>
                      </td>
                      <td className="text-center py-2">{item.quantity}</td>
                      <td className="text-right py-2">{formatIDR(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* Summary */}
          <div className="bg-gray-50 rounded-xl p-3 mb-3">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{formatIDR(subtotal)}</span>
              </div>
              
              {discount > 0 && (
                <div className="flex justify-between py-1 text-red-600">
                  <div className="flex justify-between py-1 text-red-600">
                    <span className="font-medium">Diskon</span>
                    <span>-{formatIDR(discount)}</span>
                  </div>
                </div>
              )}
              
              <div className="flex justify-between py-1">
                <span className="font-medium">Pajak</span>
                <span>{formatIDR(tax)}</span>
              </div>
              
              <div className="flex justify-between py-1 border-t border-gray-200">
                <span className="font-semibold">Total</span>
                <span className="font-bold text-red-600">{formatIDR(total)}</span>
              </div>
              
              <div className="flex justify-between py-1">
                <span className="font-medium">Metode Pembayaran</span>
                <span>{
                  paymentMethod === 'cash' ? 'Tunai' :
                  paymentMethod === 'card' ? 'Kartu' :
                  paymentMethod === 'qris' ? 'QRIS' :
                  paymentMethod === 'ewallet' ? 'e-Wallet' : '-'
                }</span>
              </div>
              
              {paymentMethod === 'cash' && (
                <>
                  <div className="flex justify-between py-1">
                    <span className="font-medium">Uang Diterima</span>
                    <span>{formatIDR(cashAmount)}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="font-medium">Kembalian</span>
                    <span>{formatIDR(change)}</span>
                  </div>
                </>
              )}
            </div>
          </div>
          
          {/* Footer */}
          <div className="text-center border-t border-gray-100 pt-3">
            <p className="font-medium text-gray-800">Terima Kasih Atas Kunjungan Anda</p>
            <p className="text-gray-500 text-xs mt-1">Simpan struk ini sebagai bukti pembayaran</p>
          </div>
        </div>
        
        {/* WhatsApp Input */}
        {isWhatsappInputVisible && (
          <div className="px-6 pb-6">
            <div className="border border-red-100 rounded-xl p-4 bg-red-50">
              <h4 className="text-sm font-medium text-gray-800 mb-3">Masukkan Nomor WhatsApp</h4>
              <div className="flex gap-2">
                <Input
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="border-red-200 focus:border-red-400 focus:ring-red-400"
                />
                <Button 
                  onClick={() => onSendToWhatsApp(whatsappNumber)}
                  disabled={!whatsappNumber || whatsappNumber.length < 10}
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                >
                  Kirim
                </Button>
              </div>
            </div>
          </div>
        )}
        
        {/* Footer Actions */}
        <div className="p-3 bg-gray-50 border-t border-gray-200 flex-shrink-0">
          <div className="flex justify-between">
            <Button 
              variant="outline" 
              className="flex items-center gap-1"
              onClick={onClose}
            >
              <FaTimes size={14} />
              Tutup
            </Button>
            
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex items-center gap-1 border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => {
                  if (onPrint) onPrint();
                }}
              >
                <FaPrint size={14} />
                Cetak
              </Button>
              
              <Button 
                variant="outline" 
                className="flex items-center gap-1 border-green-200 text-green-600 hover:bg-green-50"
                onClick={() => setIsWhatsappOpen(true)}
              >
                <FaWhatsapp size={14} />
                WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReceiptGenerator;
