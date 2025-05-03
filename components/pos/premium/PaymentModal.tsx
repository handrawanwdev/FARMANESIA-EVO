import React, { useState, useEffect } from 'react';
import { 
  FaTimes, 
  FaMoneyBillWave, 
  FaCreditCard, 
  FaQrcode, 
  FaWallet,
  FaReceipt,
  FaCheckCircle,
  FaPrint,
  FaWhatsapp
} from 'react-icons/fa';
import ReceiptPreview from './ReceiptPreview';
import { useReceiptSettings } from '../../../hooks/use-receipt-settings';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  total: number;
  onComplete: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ 
  isOpen, 
  onClose, 
  total,
  onComplete
}) => {
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [amountPaid, setAmountPaid] = useState<string>('');
  const [cashOptions, setCashOptions] = useState<number[]>([50000, 100000, 200000, 500000]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState('');
  const { receiptSettings } = useReceiptSettings();
  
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
  }, [isCompleted, receiptNumber]);
  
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
          items: [
            { quantity: 2, name: 'Paracetamol 500mg', price: 10000, subtotal: 20000 },
            { quantity: 1, name: 'Vitamin C 500mg', price: 15000, subtotal: 15000 }
          ],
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
        
        // Create HTML for the print window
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
              .header {
                font-size: 16pt;
                font-weight: bold;
                text-align: center;
                margin-bottom: 5mm;
              }
              .address {
                text-align: center;
                margin-bottom: 3mm;
              }
              .divider {
                border-top: 1px dashed #000;
                margin: 3mm 0;
              }
              .footer {
                font-style: italic;
                text-align: center;
                margin-top: 5mm;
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
            ${receiptSettings.showLogo ? `<div style="text-align:center;margin-bottom:5mm"><img src="${receiptSettings.logoUrl}" style="max-width:120px;max-height:80px"></div>` : ''}
            <div class="header">${receiptSettings.headerText}</div>
            <div class="address">${receiptSettings.storeAddress}</div>
            <div class="divider"></div>
            <div>
              <p>No. Transaksi: ${transactionData.receiptNumber}</p>
              <p>Tanggal: ${transactionData.date}</p>
              <p>Kasir: ${transactionData.cashier}</p>
            </div>
            <div class="divider"></div>
            <div style="font-weight:bold">
              Qty  Item              Harga     Subtotal
            </div>
            <div>
              ${transactionData.items.map(item => `
                <p>${item.quantity}x ${item.name.padEnd(20).substring(0, 20)} ${item.price.toLocaleString('id-ID').padStart(8)} ${item.subtotal.toLocaleString('id-ID').padStart(10)}</p>
              `).join('')}
            </div>
            <div class="divider"></div>
            <div>
              <p>Subtotal: ${transactionData.subtotal.toLocaleString('id-ID')}</p>
              <p>Diskon: ${transactionData.discount.toLocaleString('id-ID')}</p>
              <p>Pajak: ${transactionData.tax.toLocaleString('id-ID')}</p>
              <p style="font-weight:bold">Total: ${transactionData.total.toLocaleString('id-ID')}</p>
            </div>
            <div class="divider"></div>
            <div>
              <p>Metode Pembayaran: ${transactionData.paymentMethod}</p>
              <p>Diterima: Rp ${transactionData.amountPaid.toLocaleString('id-ID')}</p>
              <p>Kembalian: Rp ${transactionData.change.toLocaleString('id-ID')}</p>
            </div>
            <div class="divider"></div>
            <div class="footer">${receiptSettings.footerText}</div>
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
      
      alert(`Struk dicetak menggunakan konfigurasi yang tersimpan`);
    } else {
      // Use default settings
      alert('Struk dicetak dengan pengaturan default');
    }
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
                  <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 mb-3">
                    <FaQrcode size={24} />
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
                  <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${
                    paymentMethod === 'CARD' ? 'bg-blue-100 text-blue-600' : 
                    paymentMethod === 'QRIS' ? 'bg-purple-100 text-purple-600' : 
                    'bg-orange-100 text-orange-600'
                  }`}>
                    {paymentMethod === 'CARD' ? <FaCreditCard size={36} /> : 
                     paymentMethod === 'QRIS' ? <FaQrcode size={36} /> : 
                     <FaWallet size={36} />}
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    {paymentMethod === 'CARD' ? 'Gunakan Kartu Debit/Kredit' : 
                     paymentMethod === 'QRIS' ? 'Scan Kode QR' : 
                     'Pilih E-Wallet Anda'}
                  </h3>
                  
                  <p className="text-gray-600 mb-4">Total: {formatRupiah(total)}</p>
                  
                  {paymentMethod === 'QRIS' && (
                    <div className="w-48 h-48 mx-auto border-2 border-gray-200 rounded-lg p-3 bg-white">
                      <div className="w-full h-full bg-gray-100 rounded flex items-center justify-center">
                        <span className="text-xs text-gray-500">QR Code Simulator</span>
                      </div>
                    </div>
                  )}
                  
                  {paymentMethod === 'EWALLET' && (
                    <div className="flex justify-center space-x-4 mt-4">
                      <button className="p-2 border border-gray-200 rounded-lg">
                        <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                          <span className="text-xs text-gray-500">DANA</span>
                        </div>
                      </button>
                      <button className="p-2 border border-gray-200 rounded-lg">
                        <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                          <span className="text-xs text-gray-500">OVO</span>
                        </div>
                      </button>
                      <button className="p-2 border border-gray-200 rounded-lg">
                        <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                          <span className="text-xs text-gray-500">GoPay</span>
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
            <div className="lg:w-1/2 p-4 flex items-center justify-center bg-gray-50 border-r border-gray-200 overflow-auto">
              <ReceiptPreview 
                receiptSettings={receiptSettings}
                transactionData={{
                  receiptNumber: receiptNumber || generateReceiptNumber(),
                  date: new Date().toLocaleDateString('id-ID') + ' ' + new Date().toLocaleTimeString('id-ID'),
                  cashier: 'Admin',
                  items: [
                    { quantity: 2, name: 'Paracetamol 500mg', price: 10000, subtotal: 20000 },
                    { quantity: 1, name: 'Vitamin C 500mg', price: 15000, subtotal: 15000 }
                  ],
                  subtotal: total,
                  discount: 0,
                  tax: 0,
                  total: total,
                  paymentMethod: paymentMethod === 'CASH' ? 'Tunai' : 
                               paymentMethod === 'CARD' ? 'Kartu' : 
                               paymentMethod === 'QRIS' ? 'QRIS' : 'E-Wallet',
                  amountPaid: parseFloat(amountPaid.replace(/[^0-9]/g, '')),
                  change: calculateChange()
                }}
                widthScale={0.85}
              />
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
                    <span className="font-medium">{receiptNumber || generateReceiptNumber()}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Tanggal:</span>
                    <span className="font-medium">{new Date().toLocaleDateString('id-ID')}</span>
                  </div>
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
                  <button className="flex-1 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-medium flex items-center justify-center">
                    <FaWhatsapp className="mr-2" />
                    Kirim ke WhatsApp
                  </button>
                </div>
                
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
