import React from 'react';
import { ReceiptSettings, ReceiptItem } from '../../../hooks/use-receipt-settings';
import { Customer } from './CustomerSelectModal';

interface ReceiptPreviewProps {
  receiptSettings: ReceiptSettings;
  transactionData?: {
    receiptNumber: string;
    date: string;
    cashier: string;
    items: Array<{
      quantity: number;
      name: string;
      price: number;
      subtotal: number;
    }>;
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    paymentMethod: string;
    amountPaid: number;
    change: number;
    customer?: Customer | null;
  };
  className?: string;
  widthScale?: number;
  showGrid?: boolean;
}

const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({
  receiptSettings,
  transactionData,
  className = '',
  widthScale = 1,
  showGrid = false,
}) => {
  // Default ukuran kertas dan skala
  const paperWidth = receiptSettings.paperWidth;
  const paperHeight = receiptSettings.paperHeight;
  const scale = widthScale;

  // Render konten item berdasarkan tipe
  const renderItemContent = (item: ReceiptItem) => {
    // Jika item tidak visible, tidak perlu render
    if (!item.visible) return null;

    // Semua tampilan teks menggunakan pengaturan font dari receiptSettings
    const textStyle = {
      fontFamily: receiptSettings.fontFamily,
      fontWeight: receiptSettings.fontWeight as any,
      fontSize: receiptSettings.fontSize + 'pt',
      textAlign: receiptSettings.textAlign as any,
      width: '100%'
    };

    // Tampilkan konten berdasarkan tipe
    switch (item.type) {
      case 'logo':
        return receiptSettings.showLogo && (
          <div className="relative">
            <img 
              src={receiptSettings.logoUrl} 
              alt="Logo" 
              className="max-w-[120px] max-h-[80px] object-contain"
            />
          </div>
        );
      
      case 'header':
        return (
          <h2 
            style={{ 
              ...textStyle,
              fontSize: '16pt', 
              margin: '5px 0',
            }}
          >
            {receiptSettings.headerText}
          </h2>
        );
      
      case 'address':
        return (
          <p style={textStyle}>
            {receiptSettings.storeAddress}
          </p>
        );
      
      case 'divider':
        return (
          <div className="w-full border-t border-gray-300 my-2" />
        );
      
      case 'transactionInfo':
        if (!transactionData) return (
          <p style={textStyle}>
            No. Transaksi: INV-230501-0001<br />
            Tanggal: 01/05/2023 14:30<br />
            Kasir: Admin
          </p>
        );
        
        return (
          <p style={textStyle}>
            No. Transaksi: {transactionData.receiptNumber}<br />
            Tanggal: {transactionData.date}<br />
            Kasir: {transactionData.cashier}
            {transactionData.customer && (<><br />Pelanggan: {transactionData.customer.name}</>)}
          </p>
        );
      
      case 'itemsHeader':
        return (
          <p style={{ ...textStyle, fontWeight: 'bold' }}>
            Qty  Item              Harga     Subtotal
          </p>
        );
      
      case 'items':
        if (!transactionData) return (
          <p style={textStyle}>
            2x  Paracetamol 500mg   10.000    20.000<br />
            1x  Vitamin C 500mg     15.000    15.000
          </p>
        );
        
        return (
          <div style={textStyle}>
            {transactionData.items.map((item, idx) => (
              <p key={idx}>
                {item.quantity}x {item.name.padEnd(20).substring(0, 20)} {item.price.toLocaleString('id-ID').padStart(8)} {item.subtotal.toLocaleString('id-ID').padStart(10)}
              </p>
            ))}
          </div>
        );
      
      case 'summary':
        if (!transactionData) return (
          <p style={textStyle}>
            Subtotal:   35.000<br />
            Diskon:     0<br />
            Pajak:      3.500<br />
            Total:      38.500
          </p>
        );
        
        return (
          <p style={textStyle}>
            Subtotal:   {transactionData.subtotal.toLocaleString('id-ID')}<br />
            Diskon:     {transactionData.discount.toLocaleString('id-ID')}<br />
            Pajak:      {transactionData.tax.toLocaleString('id-ID')}<br />
            Total:      {transactionData.total.toLocaleString('id-ID')}
          </p>
        );
      
      case 'paymentInfo':
        if (!transactionData) return (
          <p style={textStyle}>
            Metode Pembayaran: TUNAI<br />
            Diterima: Rp 50.000<br />
            Kembalian: Rp 11.500
          </p>
        );
        
        return (
          <p style={textStyle}>
            Metode Pembayaran: {transactionData.paymentMethod}<br />
            Diterima: Rp {transactionData.amountPaid.toLocaleString('id-ID')}<br />
            Kembalian: Rp {transactionData.change.toLocaleString('id-ID')}
          </p>
        );
      
      case 'footer':
        return (
          <p style={{ 
            ...textStyle,
            fontStyle: 'italic', 
            margin: '5px 0',
          }}>
            {receiptSettings.footerText}
          </p>
        );
      
      default:
        return (
          <p style={textStyle}>
            {item.content}
          </p>
        );
    }
  };

  return (
    <div 
      className={`relative bg-white border shadow-sm mx-auto overflow-hidden ${className}`}
      style={{
        width: `${paperWidth * scale}mm`,
        minHeight: `${paperHeight * scale}mm`,
        maxHeight: `${paperHeight * scale}mm`,
      }}
    >
      {/* Grid untuk bantuan visual (opsional) */}
      {showGrid && (
        <div 
          className="absolute inset-0 pointer-events-none" 
          style={{
            backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)',
            backgroundSize: `${10 * scale}mm ${10 * scale}mm`,
          }}
        />
      )}
      
      {/* Konten struk berdasarkan posisi item */}
      {receiptSettings.receiptItems?.map((item) => (
        item.visible && (
          <div 
            key={item.id}
            className="absolute"
            style={{
              left: `${item.position.x * scale}mm`,
              top: `${item.position.y * scale}mm`,
              width: `${paperWidth * scale}mm`,
              padding: '0 10px',
              boxSizing: 'border-box',
            }}
          >
            {renderItemContent(item)}
          </div>
        )
      ))}
    </div>
  );
};

export default ReceiptPreview;
