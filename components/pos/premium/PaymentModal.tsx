import React, { useState, useEffect, useRef } from 'react';
import { 
  FaTimes, 
  FaMoneyBillWave, 
  FaCreditCard, 
  FaQrcode, 
  FaWallet,
  FaReceipt,
  FaCheckCircle,
  FaPrint,
  FaWhatsapp,
  FaUser
} from 'react-icons/fa';
import Image from 'next/image';
import ReceiptPreview from './ReceiptPreview';
import { useReceiptSettings } from '../../../hooks/use-receipt-settings';
import { Customer } from './CustomerSelectModal';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  total: number;
  onComplete: () => void;
  customer: Customer | null;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ 
  isOpen, 
  onClose, 
  total,
  onComplete,
  customer
}) => {
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [amountPaid, setAmountPaid] = useState<string>('');
  const [cashOptions, setCashOptions] = useState<number[]>([50000, 100000, 200000, 500000]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState('');
  const { receiptSettings } = useReceiptSettings();
  
  // State untuk WhatsApp
  const [showWhatsAppInput, setShowWhatsAppInput] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const whatsappInputRef = useRef<HTMLInputElement>(null);
  
  // Format to Rupiah
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  // Calculate change
  const calculateChange = () => {
    const paid = parseFloat(amountPaid.replace(/[^0-9]/g, ''));
    return isNaN(paid) ? 0 : Math.max(0, paid - total);
  };
  
  // Retrieve cart items from parent component
  const [cartItems, setCartItems] = useState<Array<{
    quantity: number;
    name: string;
    price: number;
    subtotal: number;
  }>>([
    { quantity: 2, name: 'Paracetamol 500mg', price: 10000, subtotal: 20000 },
    { quantity: 1, name: 'Vitamin C 500mg', price: 15000, subtotal: 15000 }
  ]);

  // Handle payment method selection
  const handleSelectPaymentMethod = (method: string) => {
    setPaymentMethod(method);
    if (method === 'CASH') {
      // Pre-fill with an option higher than total
      const defaultOption = cashOptions.find(option => option > total);
      if (defaultOption) {
        setAmountPaid(defaultOption.toString());
      }
    } else {
      // For non-cash methods, amount paid is automatically the total
      setAmountPaid(total.toString());
    }
  };
  
  // Handle payment process
  const handleProcessPayment = () => {
    // Validate payment
    if (paymentMethod === 'CASH' && parseFloat(amountPaid) < total) {
      alert('Jumlah bayar kurang dari total belanja');
      return;
    }
    
    // Process completed
    setIsCompleted(true);
    
    // Generate receipt number
    generateReceiptNumber();
  };
  
  // Generate receipt number
  const generateReceiptNumber = () => {
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    
    const newReceiptNumber = `INV-${year}${month}${day}-${random}`;
    setReceiptNumber(newReceiptNumber);
    return newReceiptNumber;
  };
  
  useEffect(() => {
    if (isCompleted && receiptNumber === '') {
      generateReceiptNumber();
    }
    
    // Reset WhatsApp state when modal opens/closes
    if (!isOpen) {
      setShowWhatsAppInput(false);
      setWhatsappNumber('');
    }
    
    // Pre-fill whatsapp number if customer is selected
    if (customer && customer.phone) {
      setWhatsappNumber(customer.phone);
    } else {
      setWhatsappNumber('');
    }
  }, [isCompleted, receiptNumber, isOpen, customer]);
  
  // Focus whatsapp input when shown
  useEffect(() => {
    if (showWhatsAppInput && whatsappInputRef.current) {
      whatsappInputRef.current.focus();
    }
  }, [showWhatsAppInput]);
  
  // Handle print receipt
  const handlePrintReceipt = () => {
    // Check if receipt settings exist
    const receiptSettingsStr = localStorage.getItem('pos-receipt-settings');
    const printerSettings = localStorage.getItem('pos-printer-settings');
    
    // If settings exist, use them for printing
    if (receiptSettingsStr && printerSettings) {
      // Create a new window for printing
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        // Prepare transaction data for receipt
        const transactionData = {
          receiptNumber: receiptNumber || generateReceiptNumber(),
          date: new Date().toLocaleString('id-ID'),
          cashier: 'Admin',
          items: cartItems,
          subtotal: total,
          discount: 0,
          tax: 0,
          total: total,
          paymentMethod: paymentMethod === 'CASH' ? 'Tunai' : 
                         paymentMethod === 'CARD' ? 'Kartu' : 
                         paymentMethod === 'QRIS' ? 'QRIS' : 'E-Wallet',
          amountPaid: parseFloat(amountPaid.replace(/[^0-9]/g, '')),
          change: calculateChange(),
          customer: customer
        };
        
        // Create HTML for the print window using the customized receipt template
        const receiptHTML = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Struk Pembayaran - ${transactionData.receiptNumber}</title>
            <style>
              body {
                font-family: ${receiptSettings.fontFamily};
                font-size: ${receiptSettings.fontSize}pt;
                font-weight: ${receiptSettings.fontWeight};
                text-align: ${receiptSettings.textAlign};
                width: ${receiptSettings.paperWidth}mm;
                margin: 0 auto;
                padding: 5mm;
              }
              .receipt-container {
                width: 100%;
              }
              .receipt-logo {
                text-align: center;
                margin-bottom: 8px;
              }
              .receipt-logo img {
                max-width: 120px;
                max-height: 80px;
              }
              .receipt-header {
                font-size: 16pt;
                font-weight: bold;
                text-align: center;
                margin-bottom: 5px;
              }
              .receipt-address {
                text-align: center;
                margin-bottom: 8px;
              }
              .receipt-divider {
                border-top: 1px dashed #000;
                margin: 8px 0;
              }
              .receipt-items-header {
                font-weight: bold;
                display: flex;
                margin-bottom: 5px;
              }
              .receipt-items-header .qty {
                width: 30px;
              }
              .receipt-items-header .item {
                flex: 1;
              }
              .receipt-items-header .price {
                width: 80px;
                text-align: right;
              }
              .receipt-items-header .subtotal {
                width: 100px;
                text-align: right;
              }
              .receipt-item {
                display: flex;
                margin-bottom: 3px;
              }
              .receipt-item .qty {
                width: 30px;
              }
              .receipt-item .item {
                flex: 1;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }
              .receipt-item .price {
                width: 80px;
                text-align: right;
              }
              .receipt-item .subtotal {
                width: 100px;
                text-align: right;
              }
              .receipt-summary {
                margin: 8px 0;
              }
              .receipt-summary-row {
                display: flex;
                justify-content: space-between;
                margin-bottom: 3px;
              }
              .receipt-summary-row.total {
                font-weight: bold;
              }
              .receipt-payment {
                margin: 8px 0;
              }
              .receipt-footer {
                font-style: italic;
                text-align: center;
                margin-top: 8px;
              }
              .receipt-customer {
                margin: 8px 0;
              }
              @media print {
                body {
                  width: ${receiptSettings.paperWidth}mm;
                  padding: 0;
                }
              }
            </style>
          </head>
          <body>
            <div class="receipt-container">
              ${receiptSettings.showLogo ? `
                <div class="receipt-logo">
                  <img src="${receiptSettings.logoUrl}" alt="Logo">
                </div>
              ` : ''}
              
              <div class="receipt-header">${receiptSettings.headerText}</div>
              
              <div class="receipt-address">${receiptSettings.storeAddress}</div>
              
              <div class="receipt-divider"></div>
              
              <div class="receipt-info">
                <p>No. Transaksi: ${transactionData.receiptNumber}</p>
                <p>Tanggal: ${transactionData.date}</p>
                <p>Kasir: ${transactionData.cashier}</p>
                ${transactionData.customer ? `<p>Pelanggan: ${transactionData.customer.name}</p>` : ''}
              </div>
              
              <div class="receipt-divider"></div>
              
              <div class="receipt-items-header">
                <div class="qty">Qty</div>
                <div class="item">Item</div>
                <div class="price">Harga</div>
                <div class="subtotal">Subtotal</div>
              </div>
              
              ${transactionData.items.map(item => `
                <div class="receipt-item">
                  <div class="qty">${item.quantity}x</div>
                  <div class="item">${item.name}</div>
                  <div class="price">${item.price.toLocaleString('id-ID')}</div>
                  <div class="subtotal">${item.subtotal.toLocaleString('id-ID')}</div>
                </div>
              `).join('')}
              
              <div class="receipt-divider"></div>
              
              <div class="receipt-summary">
                <div class="receipt-summary-row">
                  <span>Subtotal:</span>
                  <span>${transactionData.subtotal.toLocaleString('id-ID')}</span>
                </div>
                <div class="receipt-summary-row">
                  <span>Diskon:</span>
                  <span>${transactionData.discount.toLocaleString('id-ID')}</span>
                </div>
                <div class="receipt-summary-row">
                  <span>Pajak:</span>
                  <span>${transactionData.tax.toLocaleString('id-ID')}</span>
                </div>
                <div class="receipt-summary-row total">
                  <span>Total:</span>
                  <span>${transactionData.total.toLocaleString('id-ID')}</span>
                </div>
              </div>
              
              <div class="receipt-divider"></div>
              
              <div class="receipt-payment">
                <p>Metode Pembayaran: ${transactionData.paymentMethod}</p>
                ${transactionData.paymentMethod === 'Tunai' ? `
                  <p>Diterima: Rp ${transactionData.amountPaid.toLocaleString('id-ID')}</p>
                  <p>Kembalian: Rp ${transactionData.change.toLocaleString('id-ID')}</p>
                ` : ''}
              </div>
              
              ${transactionData.customer ? `
                <div class="receipt-divider"></div>
                <div class="receipt-customer">
                  <p>Pelanggan: ${transactionData.customer.name}</p>
                  <p>ID: ${transactionData.customer.id}</p>
                  <p>Telepon: ${transactionData.customer.phone}</p>
                </div>
              ` : ''}
              
              <div class="receipt-divider"></div>
              
              <div class="receipt-footer">${receiptSettings.footerText}</div>
            </div>
          </body>
          </html>
        `;
        
        printWindow.document.open();
        printWindow.document.write(receiptHTML);
        printWindow.document.close();
        
        // Print the content
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 500);
      }
    } else {
      // Use default settings
      alert('Pengaturan struk tidak ditemukan. Silakan konfigurasikan pengaturan struk terlebih dahulu.');
    }
  };
  
  // Handle WhatsApp send
  const handleWhatsAppSend = () => {
    // Check if customer exists and has phone number
    if (customer && customer.phone) {
      // Use customer's phone
      sendWhatsAppMessage(customer.phone);
    } else if (showWhatsAppInput) {
      // Validate and use input number
      if (!whatsappNumber.trim()) {
        alert('Silakan masukkan nomor WhatsApp yang valid');
        return;
      }
      
      // Clean and validate the number
      let cleanNumber = whatsappNumber.replace(/\D/g, '');
      
      // Make sure it starts with country code
      if (cleanNumber.startsWith('0')) {
        cleanNumber = '62' + cleanNumber.substring(1);
      } else if (!cleanNumber.startsWith('62')) {
        cleanNumber = '62' + cleanNumber;
      }
      
      sendWhatsAppMessage(cleanNumber);
    } else {
      // Show input if not customer and input not shown
      setShowWhatsAppInput(true);
    }
  };
  
  // Function to actually send the WhatsApp message
  const sendWhatsAppMessage = (phoneNumber: string) => {
    // Prepare transaction data for receipt
    const transactionData = {
      receiptNumber: receiptNumber || generateReceiptNumber(),
      date: new Date().toLocaleString('id-ID'),
      cashier: 'Admin',
      items: cartItems,
      subtotal: total,
      discount: 0,
      tax: 0,
      total: total,
      paymentMethod: paymentMethod === 'CASH' ? 'Tunai' : 
                    paymentMethod === 'CARD' ? 'Kartu' : 
                    paymentMethod === 'QRIS' ? 'QRIS' : 'E-Wallet',
      amountPaid: parseFloat(amountPaid.replace(/[^0-9]/g, '')),
      change: calculateChange()
    };
    
    // Create message text
    const message = `*STRUK PEMBAYARAN* - ${transactionData.receiptNumber}\n\n` +
      `Tanggal: ${transactionData.date}\n` +
      `Kasir: ${transactionData.cashier}\n` +
      (customer ? `Pelanggan: ${customer.name}\n` : '') +
      `\n*DETAIL PEMBELIAN*\n` +
      transactionData.items.map(item => 
        `${item.quantity}x ${item.name} @ ${item.price.toLocaleString('id-ID')} = ${item.subtotal.toLocaleString('id-ID')}`
      ).join('\n') +
      `\n\nSubtotal: ${transactionData.subtotal.toLocaleString('id-ID')}\n` +
      `Diskon: ${transactionData.discount.toLocaleString('id-ID')}\n` +
      `Pajak: ${transactionData.tax.toLocaleString('id-ID')}\n` +
      `Total: ${transactionData.total.toLocaleString('id-ID')}\n` +
      `\nMetode Pembayaran: ${transactionData.paymentMethod}\n` +
      (paymentMethod === 'CASH' ? 
        `Diterima: ${transactionData.amountPaid.toLocaleString('id-ID')}\n` +
        `Kembalian: ${transactionData.change.toLocaleString('id-ID')}\n` : '') +
      `\n${receiptSettings.footerText}`;
    
    // Encode message for URL
    const encodedMessage = encodeURIComponent(message);
    
    // Open WhatsApp web or app with pre-filled message
    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
    
    // Hide input after sending
    setShowWhatsAppInput(false);
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col"
        style={{ maxHeight: 'calc(100vh - 40px)' }}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-red-600 to-orange-600 p-4 text-white relative">
          <button 
            className="absolute right-4 top-4 text-white hover:text-gray-200 transition-colors"
            onClick={onClose}
          >
            <FaTimes size={20} />
          </button>
          <h2 className="text-xl font-bold">Pembayaran</h2>
          <p className="text-sm text-white text-opacity-90">
            {isCompleted ? 'Transaksi Berhasil' : 'Pilih metode pembayaran'}
          </p>
        </div>
        
        {/* Modal Content */}
        {!isCompleted ? (
          <div className="p-6">
            {/* Customer Information (if available) */}
            {customer && (
              <div className="mb-6 p-4 border border-gray-200 rounded-xl bg-gray-50">
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center text-white mr-2">
                    <FaUser size={14} />
                  </div>
                  <h3 className="font-medium">Informasi Pelanggan</h3>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500">Nama:</span>
                    <span className="ml-2 font-medium">{customer.name}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">ID:</span>
                    <span className="ml-2 font-medium">{customer.id}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Telepon:</span>
                    <span className="ml-2 font-medium">{customer.phone}</span>
                  </div>
                  {customer.points !== undefined && (
                    <div>
                      <span className="text-gray-500">Poin:</span>
                      <span className="ml-2 font-medium text-red-600">{customer.points}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Payment Methods */}
            {!paymentMethod && (
              <div className="grid grid-cols-2 gap-4 mb-6">
                <button
                  className="p-4 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all flex flex-col items-center"
                  onClick={() => handleSelectPaymentMethod('CASH')}
                >
                  <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-3">
                    <FaMoneyBillWave size={24} />
                  </div>
                  <span className="font-medium text-gray-800">Tunai</span>
                </button>
                
                <button
                  className="p-4 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all flex flex-col items-center"
                  onClick={() => handleSelectPaymentMethod('CARD')}
                >
                  <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mb-3">
                    <FaCreditCard size={24} />
                  </div>
                  <span className="font-medium text-gray-800">Kartu Debit/Kredit</span>
                </button>
                
                <button
                  className="p-4 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all flex flex-col items-center"
                  onClick={() => handleSelectPaymentMethod('QRIS')}
                >
                  <div className="w-16 h-16 flex items-center justify-center mb-2">
                    <Image 
                      src="/assets/QRIS.png" 
                      alt="QRIS" 
                      width={64} 
                      height={64}
                      className="object-contain" 
                    />
                  </div>
                  <span className="font-medium text-gray-800">QRIS</span>
                </button>
                
                <button
                  className="p-4 border-2 border-gray-200 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all flex flex-col items-center"
                  onClick={() => handleSelectPaymentMethod('EWALLET')}
                >
                  <div className="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 mb-3">
                    <FaWallet size={24} />
                  </div>
                  <span className="font-medium text-gray-800">E-Wallet</span>
                </button>
              </div>
            )}
            
            {/* Cash Payment Form */}
            {paymentMethod === 'CASH' && (
              <div className="space-y-6">
                <div className="flex items-center">
                  <button 
                    className="text-gray-500 hover:text-gray-700" 
                    onClick={() => setPaymentMethod(null)}
                  >
                    <FaTimes className="mr-2" />
                  </button>
                  <span className="font-medium text-gray-800">Pembayaran Tunai</span>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Pembayaran</label>
                  <div className="text-2xl font-bold text-gray-800">{formatRupiah(total)}</div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah Uang</label>
                  <input
                    type="text"
                    className="w-full p-3 border-2 border-gray-200 rounded-xl text-lg font-bold focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                    value={amountPaid ? formatRupiah(parseInt(amountPaid)) : ''}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9]/g, '');
                      setAmountPaid(value);
                    }}
                  />
                  
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {cashOptions.map((option) => (
                      <button
                        key={option}
                        className={`py-2 px-3 rounded-lg text-sm font-medium transition-all hover:shadow-sm ${
                          parseInt(amountPaid) === option
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                        onClick={() => setAmountPaid(option.toString())}
                      >
                        {formatRupiah(option)}
                      </button>
                    ))}
                  </div>
                </div>
                
                {parseInt(amountPaid) >= total && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kembalian</label>
                    <div className="text-2xl font-bold text-green-600">{formatRupiah(calculateChange())}</div>
                  </div>
                )}
              </div>
            )}
            
            {/* Card/QRIS/E-Wallet Payment */}
            {(paymentMethod === 'CARD' || paymentMethod === 'QRIS' || paymentMethod === 'EWALLET') && (
              <div className="space-y-6">
                <div className="flex items-center">
                  <button 
                    className="text-gray-500 hover:text-gray-700" 
                    onClick={() => setPaymentMethod(null)}
                  >
                    <FaTimes className="mr-2" />
                  </button>
                  <span className="font-medium text-gray-800">
                    {paymentMethod === 'CARD' ? 'Pembayaran Kartu' : 
                     paymentMethod === 'QRIS' ? 'Pembayaran QRIS' : 
                     'Pembayaran E-Wallet'}
                  </span>
                </div>
                
                <div className="text-center py-8">
                  <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center mb-4">
                    {paymentMethod === 'CARD' ? <FaCreditCard size={36} /> : 
                     paymentMethod === 'QRIS' ? <Image 
                      src="/assets/QRIS.png" 
                      alt="QRIS" 
                      width={64} 
                      height={64}
                      className="object-contain" 
                    /> : 
                     <FaWallet size={36} />}
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    {paymentMethod === 'CARD' ? 'Gunakan Kartu Debit/Kredit' : 
                     paymentMethod === 'QRIS' ? 'Scan Kode QR' : 
                     'Pilih E-Wallet Anda'}
                  </h3>
                  
                  <p className="text-gray-600 mb-4">Total: {formatRupiah(total)}</p>
                  
                  {paymentMethod === 'QRIS' && (
                    <div className="w-64 h-64 mx-auto border-2 border-gray-200 rounded-lg p-3 bg-white">
                      <div className="w-full h-full flex items-center justify-center">
                        <Image 
                          src="/assets/QRIS.png" 
                          alt="QRIS Code" 
                          width={220} 
                          height={220}
                          className="object-contain" 
                        />
                      </div>
                    </div>
                  )}
                  
                  {paymentMethod === 'EWALLET' && (
                    <div className="flex justify-center space-x-4 mt-4">
                      <button className="p-2 border border-gray-200 rounded-lg hover:border-red-300 transition-colors">
                        <div className="w-16 h-16 flex items-center justify-center">
                          <Image 
                            src="/assets/dana.png" 
                            alt="DANA" 
                            width={60} 
                            height={60} 
                            className="object-contain" 
                          />
                        </div>
                      </button>
                      <button className="p-2 border border-gray-200 rounded-lg hover:border-red-300 transition-colors">
                        <div className="w-16 h-16 flex items-center justify-center">
                          <Image 
                            src="/assets/ovo.png" 
                            alt="OVO" 
                            width={60} 
                            height={60} 
                            className="object-contain" 
                          />
                        </div>
                      </button>
                      <button className="p-2 border border-gray-200 rounded-lg hover:border-red-300 transition-colors">
                        <div className="w-16 h-16 flex items-center justify-center">
                          <Image 
                            src="/assets/gopay.png" 
                            alt="GoPay" 
                            width={60} 
                            height={60} 
                            className="object-contain" 
                          />
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Process Payment Button */}
            {paymentMethod && (
              <div className="mt-8">
                <button
                  className={`w-full py-3 rounded-xl font-medium text-white relative overflow-hidden ${
                    paymentMethod === 'CASH' && parseInt(amountPaid) < total
                      ? 'bg-gray-300 cursor-not-allowed'
                      : 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 shadow-lg'
                  }`}
                  disabled={paymentMethod === 'CASH' && parseInt(amountPaid) < total}
                  onClick={handleProcessPayment}
                >
                  Proses Pembayaran
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row h-full overflow-hidden">
            {/* Kolom Kiri - Struk Preview */}
            <div className="lg:w-1/2 border-r border-gray-200 bg-gray-50 flex items-center justify-center p-4 overflow-hidden">
              <div 
                className="struk-container overflow-auto scrollbar-thin scrollbar-thumb-red-400 scrollbar-track-gray-100"
                style={{
                  width: '280px',  // Slightly wider to accommodate scrollbar
                  maxHeight: '500px', // Max height for the container
                  padding: '8px',
                  backgroundColor: '#fef2f2', // Light red background
                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.15)',
                  borderRadius: '8px',
                  border: '1px solid rgba(252, 165, 165, 0.5)' // Light red border
                }}
              >
                <div className="bg-gradient-to-r from-red-500 to-orange-400 text-white text-center text-sm font-medium py-1 px-3 rounded-t-md mb-2">
                  Preview Struk
                </div>
                <ReceiptPreview 
                  receiptSettings={{
                    ...receiptSettings,
                    paperWidth: 265,
                    paperHeight: 996
                  }}
                  transactionData={{
                    receiptNumber,
                    date: new Date().toLocaleString('id-ID'),
                    cashier: 'Admin',
                    items: cartItems,
                    subtotal: total,
                    discount: 0,
                    tax: 0,
                    total,
                    paymentMethod: paymentMethod === 'CASH' ? 'Tunai' : 
                                  paymentMethod === 'CARD' ? 'Kartu' : 
                                  paymentMethod === 'QRIS' ? 'QRIS' : 'E-Wallet',
                    amountPaid: parseFloat(amountPaid.replace(/[^0-9]/g, '')),
                    change: calculateChange(),
                    customer
                  }}
                  widthScale={1}
                  useConfiguredLayout={false} // Using non-configured layout for better adaptive height
                  className="receipt-preview shadow-sm mb-2" // Add class for custom styling
                />
              </div>
            </div>
            
            {/* Kolom Kanan - Status dan Tombol */}
            <div className="lg:w-1/2 p-6 flex flex-col justify-between">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-4">
                  <FaCheckCircle size={40} />
                </div>
                
                <h3 className="text-xl font-bold text-gray-800 mb-2">Pembayaran Berhasil!</h3>
                <p className="text-gray-600 mb-6">Transaksi telah selesai</p>
                
                <div className="border-2 border-gray-100 rounded-xl p-4 mb-6 text-left">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">No. Transaksi:</span>
                    <span className="font-medium">{receiptNumber}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Tanggal:</span>
                    <span className="font-medium">{new Date().toLocaleDateString('id-ID')}</span>
                  </div>
                  {customer && (
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Pelanggan:</span>
                      <span className="font-medium">{customer.name}</span>
                    </div>
                  )}
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Metode Pembayaran:</span>
                    <span className="font-medium">
                      {paymentMethod === 'CASH' ? 'Tunai' : 
                       paymentMethod === 'CARD' ? 'Kartu' : 
                       paymentMethod === 'QRIS' ? 'QRIS' : 'E-Wallet'}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Total:</span>
                    <span className="font-bold text-gray-800">{formatRupiah(total)}</span>
                  </div>
                  {paymentMethod === 'CASH' && (
                    <>
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-600">Dibayar:</span>
                        <span className="font-medium">{formatRupiah(parseInt(amountPaid))}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Kembalian:</span>
                        <span className="font-medium text-green-600">{formatRupiah(calculateChange())}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
              
              <div className="mt-auto">
                <div className="flex space-x-3 mb-4">
                  <button className="flex-1 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-medium flex items-center justify-center" onClick={handlePrintReceipt}>
                    <FaPrint className="mr-2" />
                    Cetak Struk
                  </button>
                  <button className="flex-1 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-medium flex items-center justify-center" onClick={handleWhatsAppSend}>
                    <FaWhatsapp className="mr-2" />
                    Kirim ke WhatsApp
                  </button>
                </div>
                
                {/* WhatsApp Number Input */}
                {showWhatsAppInput && (
                  <div className="mb-4">
                    <div className="relative">
                      <input
                        ref={whatsappInputRef}
                        type="tel"
                        className="w-full py-3 pl-10 pr-4 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Masukkan nomor WhatsApp..."
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleWhatsAppSend()}
                      />
                      <FaWhatsapp className="absolute left-3 top-3.5 text-green-500" />
                      <button 
                        className="absolute right-3 top-2.5 bg-green-500 text-white p-1 rounded-lg hover:bg-green-600"
                        onClick={handleWhatsAppSend}
                      >
                        <FaWhatsapp />
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Format: 08xxxxxxxxxx atau 628xxxxxxxxxx</p>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-3">
                  <button
                    className="py-3 rounded-xl font-medium text-white bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 shadow-lg"
                    onClick={onComplete}
                  >
                    Transaksi Baru
                  </button>
                  <button
                    className="py-3 rounded-xl font-medium border-2 border-gray-300 text-gray-700 hover:bg-gray-100"
                    onClick={onClose}
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
