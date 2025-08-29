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
  FaUser,
  FaFilePdf,
  FaSpinner
} from 'react-icons/fa';
import Image from 'next/image';
import ReceiptPreview from './ReceiptPreview';
import ReceiptPrintButton from './ReceiptPrintButton';
import { useReceiptSettings } from '../../../hooks/use-receipt-settings';
import { Customer } from './CustomerSelectModal';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { usePaymentProcessor } from '@/hooks/use-payment-processor';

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
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfLink, setPdfLink] = useState<string | null>(null);
  const { processPayment, checkPaymentStatus } = usePaymentProcessor();
  
  // State untuk WhatsApp
  const [showWhatsAppInput, setShowWhatsAppInput] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const whatsappInputRef = useRef<HTMLInputElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);
  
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
  const handleProcessPayment = async () => {
    // Validate payment
    if (paymentMethod === 'CASH' && parseFloat(amountPaid) < total) {
      alert('Jumlah bayar kurang dari total belanja');
      return;
    }
    
    try {
      // Generate receipt number first
      const newReceiptNumber = generateReceiptNumber();
      setReceiptNumber(newReceiptNumber);
      
      // Prepare transaction data for POS API
      const transactionData = {
        id: newReceiptNumber,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        customerId: customer?.id || 'GUEST',
        customerName: customer?.name || 'Guest',
        cashierId: 'CASHIER_01', // Should come from session
        cashierName: 'Kasir Aktif', // Should come from session
        branchId: 'BR001',
        items: cartItems.map(item => ({
          productId: item.name.replace(/\s+/g, '_').toUpperCase(),
          productName: item.name,
          quantity: item.quantity,
          unitPrice: item.price,
          discount: 0,
          subtotal: item.subtotal
        })),
        totalItems: cartItems.length,
        subtotal: cartItems.reduce((sum, item) => sum + item.subtotal, 0),
        discount: 0,
        tax: Math.floor(cartItems.reduce((sum, item) => sum + item.subtotal, 0) * 0.11),
        total: total,
        paymentMethod: (paymentMethod?.toLowerCase() || 'cash') as 'cash' | 'card' | 'qris' | 'ewallet',
        status: 'completed' as 'completed' | 'pending' | 'cancelled',
        notes: `Pembayaran via ${paymentMethod}`
      };
      
      // Save transaction to POS API
      const transactionResponse = await fetch('/api/pos/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transactionData)
      });

      if (transactionResponse.ok) {
        const transactionResult = await transactionResponse.json();
        console.log('Transaction saved successfully:', transactionResult);

        // Auto-create finance journal entry
        try {
          const { processPOSTransactionToFinance } = await import('@/services/integration/pos-finance-integration');
          const completeTransactionData = {
            ...transactionData,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          const financeResult = await processPOSTransactionToFinance(completeTransactionData);
          
          if (financeResult.success) {
            console.log('Finance journal entry created automatically:', financeResult.journalEntryId);
          } else {
            console.warn('Failed to create automatic finance entry:', financeResult.error);
          }
        } catch (financeError) {
          console.warn('Finance integration not available:', financeError);
        }
      }
      
      // Process payment gateway if not cash
      if (paymentMethod !== 'CASH') {
        const paymentRequest = {
          amount: total,
          orderId: newReceiptNumber,
          customerName: customer?.name || 'Guest',
          customerEmail: customer?.email || 'guest@example.com',
          customerPhone: customer?.phone || '',
          paymentMethod: paymentMethod || 'CASH',
          description: `Payment for order ${newReceiptNumber}`,
          items: cartItems.map(item => ({
            id: item.name,
            name: item.name,
            quantity: item.quantity,
            price: item.price
          }))
        };

        const response = await processPayment(
          paymentMethod as any,
          {
            transactionId: newReceiptNumber,
            customerId: customer?.id,
            customerName: customer?.name || 'Guest',
            customerEmail: customer?.email || 'guest@example.com',
            customerPhone: customer?.phone || '',
            items: cartItems.map(item => ({
              id: item.name.replace(/\s+/g, '_').toUpperCase(),
              name: item.name,
              price: item.price,
              quantity: item.quantity
            })),
            subtotal: cartItems.reduce((sum, item) => sum + item.subtotal, 0),
            discount: 0,
            tax: Math.floor(cartItems.reduce((sum, item) => sum + item.subtotal, 0) * 0.11),
            total: total
          },
          paymentMethod === 'CASH' ? parseFloat(amountPaid) : total
        );
        
        if (response.success) {
          console.log('Payment processed successfully:', response);
        } else {
          console.error('Payment processing failed:', response.message);
        }
      }
      
      // Process completed
      setIsCompleted(true);
    } catch (error) {
      console.error('Payment error:', error);
      alert('Terjadi kesalahan saat memproses pembayaran. Silakan coba lagi.');
    }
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
  
  // Handle print receipt via browser printing
  const handlePrintReceipt = () => {
    window.print();
  };
  
  // Handle thermal printer success
  const handleThermalPrintSuccess = () => {
    console.log('Receipt printed successfully on thermal printer');
  };
  
  // Handle thermal printer error
  const handleThermalPrintError = (error: string) => {
    console.error('Thermal printer error:', error);
  };
  
  // Handle WhatsApp send
  const handleWhatsAppSend = async () => {
    // Set generating PDF state
    setIsGeneratingPdf(true);
    
    try {
      // Check if customer exists and has phone number
      if (customer && customer.phone) {
        // Use customer's phone
        await sendWhatsAppMessage(customer.phone);
      } else if (showWhatsAppInput) {
        // Validate and use input number
        if (!whatsappNumber.trim()) {
          alert('Silakan masukkan nomor WhatsApp yang valid');
          setIsGeneratingPdf(false);
          return;
        }
        
        // Clean up and format phone number
        let cleanNumber = whatsappNumber.replace(/\D/g, '');
        
        // Add country code if not present
        if (cleanNumber.startsWith('0')) {
          cleanNumber = '62' + cleanNumber.substring(1);
        } else if (!cleanNumber.startsWith('62')) {
          cleanNumber = '62' + cleanNumber;
        }
        
        await sendWhatsAppMessage(cleanNumber);
      } else {
        // Show input if not customer and input not shown
        setShowWhatsAppInput(true);
        setIsGeneratingPdf(false);
      }
    } catch (error) {
      console.error('Error sending WhatsApp message:', error);
      alert('Gagal mengirim struk via WhatsApp. Silakan coba lagi.');
      setIsGeneratingPdf(false);
    }
  };
  
  // Function to actually send the WhatsApp message
  const sendWhatsAppMessage = async (phoneNumber: string) => {
    try {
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
        customer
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
      
      // Generate the PDF
      const pdfBlob = await createReceiptPdf(transactionData);
      
      // Create a link to download the PDF
      const pdfUrl = URL.createObjectURL(pdfBlob);
      setPdfLink(pdfUrl);
      
      // Encode message for URL
      const encodedMessage = encodeURIComponent(message);
      
      // Open WhatsApp with the text message
      window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
      
      // Hide input after sending
      setShowWhatsAppInput(false);
      setIsGeneratingPdf(false);
    } catch (error) {
      console.error('Error in sendWhatsAppMessage:', error);
      setIsGeneratingPdf(false);
      throw error;
    }
  };
  
  // Function to create receipt PDF
  const createReceiptPdf = async (transactionData: any) => {
    try {
      // Temukan elemen receipt preview
      const receiptElement = document.querySelector('.receipt-preview');
      
      if (!receiptElement) {
        throw new Error('Receipt element not found');
      }
      
      // Buat clone dari receipt element untuk diproses
      const receiptClone = receiptElement.cloneNode(true) as HTMLElement;
      
      // Persiapkan container untuk menampung clone dengan ukuran yang sama persis
      const containerDiv = document.createElement('div');
      containerDiv.style.position = 'absolute';
      containerDiv.style.top = '-9999px';
      containerDiv.style.left = '0';
      containerDiv.style.width = '265px'; // Lebar tetap sesuai struk preview
      containerDiv.style.backgroundColor = 'white';
      containerDiv.style.fontFamily = 'Courier New, monospace';
      containerDiv.style.padding = '0';
      containerDiv.style.margin = '0';
      
      // Tambahkan clone ke container
      containerDiv.appendChild(receiptClone);
      document.body.appendChild(containerDiv);
      
      // Pastikan gaya yang tepat pada elemen clone
      Array.from(receiptClone.querySelectorAll('*')).forEach((el) => {
        if (el instanceof HTMLElement) {
          el.style.fontFamily = 'Courier New, monospace';
          // Pastikan tidak ada overflow yang terpotong
          el.style.overflow = 'visible';
        }
      });
      
      // Beri waktu untuk rendering yang tepat
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Ambil gambar dari elemen yang sudah disiapkan
      const canvas = await html2canvas(receiptClone, {
        scale: 2, // Skala lebih tinggi untuk kualitas lebih baik
        logging: false,
        backgroundColor: 'white',
        windowWidth: 265, // Pastikan ukuran window sama
        width: 265,
        height: receiptClone.scrollHeight || receiptElement.scrollHeight,
        useCORS: true,
        allowTaint: true,
        onclone: (document, element) => {
          // Pastikan semua gaya terwarisi dengan benar
          element.style.width = '265px';
          element.style.height = 'auto';
          element.style.maxHeight = 'none';
        }
      });
      
      // Hitung dimensi untuk thermal printer 80mm
      const paperWidthMm = 80; // Lebar standar printer thermal 80mm
      const canvasAspectRatio = canvas.height / canvas.width;
      const paperHeightMm = paperWidthMm * canvasAspectRatio;
      
      // Buat PDF dengan ukuran yang tepat
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [paperWidthMm, paperHeightMm + 2] // Tambah 2mm untuk margin aman
      });
      
      // Tambahkan gambar ke PDF
      pdf.addImage(
        canvas.toDataURL('image/png', 1.0), // Kualitas maksimum
        'PNG',
        0, // X position
        1, // Y position - sedikit margin atas
        paperWidthMm,
        paperHeightMm
      );
      
      // Bersihkan elemen temporary
      document.body.removeChild(containerDiv);
      
      // Simpan PDF
      return pdf.output('blob');
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      
      try {
        // Fallback method: gunakan pendekatan yang lebih sederhana
        console.log('Trying fallback PDF generation method...');
        
        // Buat PDF dengan format A6 (mirip receipt)
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a6'
        });
        
        // Buat text content berdasarkan data transaksi
        let y = 10;
        
        // Header
        pdf.setFontSize(12);
        pdf.setFont('courier', 'bold');
        pdf.text(receiptSettings.headerText || 'FARMANESIA APOTEK', 10, y);
        y += 5;
        
        pdf.setFontSize(10);
        pdf.setFont('courier', 'normal');
        if (receiptSettings.storeAddress) {
          pdf.text(receiptSettings.storeAddress, 10, y);
          y += 5;
        }
        
        pdf.text('-'.repeat(30), 10, y); y += 5;
        
        pdf.text(`No: ${transactionData.receiptNumber || generateReceiptNumber()}`, 10, y); y += 5;
        pdf.text(`Tanggal: ${new Date().toLocaleString('id-ID')}`, 10, y); y += 5;
        pdf.text(`Kasir: Admin`, 10, y); y += 5;
        
        if (transactionData.customer) {
          pdf.text(`Pelanggan: ${transactionData.customer.name}`, 10, y); y += 5;
        }
        
        pdf.text('-'.repeat(30), 10, y); y += 5;
        pdf.text('DETAIL PEMBELIAN:', 10, y); y += 5;
        
        // Items
        transactionData.items.forEach((item: any) => {
          pdf.text(`${item.quantity}x ${item.name}`, 10, y); y += 4;
          pdf.text(`     ${item.price.toLocaleString('id-ID')} = ${item.subtotal.toLocaleString('id-ID')}`, 10, y); y += 5;
        });
        
        pdf.text('-'.repeat(30), 10, y); y += 5;
        
        // Summary
        pdf.text(`Subtotal: ${transactionData.subtotal.toLocaleString('id-ID')}`, 10, y); y += 5;
        pdf.text(`Diskon: ${transactionData.discount.toLocaleString('id-ID')}`, 10, y); y += 5;
        pdf.text(`Pajak: ${transactionData.tax.toLocaleString('id-ID')}`, 10, y); y += 5;
        pdf.text(`TOTAL: ${transactionData.total.toLocaleString('id-ID')}`, 10, y); y += 7;
        
        // Payment
        const payMethod = transactionData.paymentMethod === 'CASH' ? 'Tunai' : 
                        transactionData.paymentMethod === 'CARD' ? 'Kartu' : 
                        transactionData.paymentMethod === 'QRIS' ? 'QRIS' : 'E-Wallet';
        
        pdf.text(`Metode Pembayaran: ${payMethod}`, 10, y); y += 5;
        
        if (transactionData.paymentMethod === 'CASH') {
          pdf.text(`Diterima: ${transactionData.amountPaid.toLocaleString('id-ID')}`, 10, y); y += 5;
          pdf.text(`Kembalian: ${transactionData.change.toLocaleString('id-ID')}`, 10, y); y += 5;
        }
        
        y += 5;
        pdf.text(receiptSettings.footerText || 'Terima kasih telah berbelanja!', 10, y);
        
        return pdf.output('blob');
      } catch (fallbackError) {
        console.error('Even fallback PDF failed:', fallbackError);
        alert('Gagal membuat PDF struk. Silakan gunakan fitur cetak langsung.');
        return new Blob(['Error creating PDF'], { type: 'application/pdf' });
      }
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
                <div className="flex space-x-4 mb-4">
                  <div className="flex items-center justify-center space-x-2">
                    <button className="flex items-center justify-center px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg" onClick={handlePrintReceipt}>
                      <FaPrint className="mr-2" /> Cetak Browser
                    </button>
                    
                    <ReceiptPrintButton 
                      receiptSettings={receiptSettings}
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
                      onPrintSuccess={handleThermalPrintSuccess}
                      onPrintError={handleThermalPrintError}
                    />
                  </div>
                  
                  {pdfLink ? (
                    <a 
                      href={pdfLink} 
                      download={`struk-${receiptNumber}.pdf`}
                      className="flex-1 py-3 rounded-xl bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500 text-white font-medium flex items-center justify-center"
                    >
                      <FaFilePdf className="mr-2" />
                      Download PDF
                    </a>
                  ) : (
                    <button
                      className="flex-1 py-3 rounded-xl bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500 text-white font-medium flex items-center justify-center"
                      onClick={handleWhatsAppSend}
                      disabled={isGeneratingPdf}
                    >
                      {isGeneratingPdf ? (
                        <>
                          <FaSpinner className="mr-2 animate-spin" />
                          Menyiapkan PDF...
                        </>
                      ) : (
                        <>
                          <FaWhatsapp className="mr-2" />
                          Buat Struk PDF
                        </>
                      )}
                    </button>
                  )}
                </div>
                
                {pdfLink && (
                  <div className="mb-4">
                    <div className="p-3 border border-red-100 rounded-lg bg-red-50 mb-3">
                      <p className="text-sm text-gray-700">
                        <span className="font-medium text-red-600">Petunjuk:</span> PDF struk telah siap. Silakan:
                      </p>
                      <ol className="ml-5 mt-1 text-sm text-gray-700 list-decimal">
                        <li>Klik tombol "Download PDF" untuk menyimpan struk</li>
                        <li>Buka WhatsApp dengan tombol di bawah</li>
                        <li>Lampirkan PDF struk yang telah didownload ke chat WhatsApp</li>
                      </ol>
                    </div>
                    
                    <button
                      className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-medium flex items-center justify-center"
                      onClick={() => {
                        // Get the phone number
                        let phoneNumber = '';
                        if (customer && customer.phone) {
                          phoneNumber = customer.phone;
                        } else if (whatsappNumber) {
                          // Clean and format phone number
                          phoneNumber = whatsappNumber.replace(/\D/g, '');
                          
                          // Add country code if not present
                          if (phoneNumber.startsWith('0')) {
                            phoneNumber = '62' + phoneNumber.substring(1);
                          } else if (!phoneNumber.startsWith('62')) {
                            phoneNumber = '62' + phoneNumber;
                          }
                        }
                        
                        // Open WhatsApp
                        if (phoneNumber) {
                          window.open(`https://wa.me/${phoneNumber}`, '_blank');
                        } else {
                          window.open('https://web.whatsapp.com/', '_blank');
                        }
                      }}
                    >
                      <FaWhatsapp className="mr-2" />
                      Buka WhatsApp
                    </button>
                  </div>
                )}
                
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
