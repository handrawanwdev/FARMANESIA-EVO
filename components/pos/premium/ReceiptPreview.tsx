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
  useConfiguredLayout?: boolean;
}

const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({
  receiptSettings,
  transactionData,
  className = '',
  widthScale = 1,
  showGrid = false,
  useConfiguredLayout = false,
}) => {
  // Default ukuran kertas dan skala
  const paperWidth = receiptSettings.paperWidth || 265;
  const paperHeight = receiptSettings.paperHeight || 996;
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
      className={`relative bg-white ${className}`}
      style={{
        width: `${paperWidth * scale}px`,
        height: `${paperHeight * scale}px`,
        maxHeight: `${paperHeight * scale}px`,
        border: '1px solid rgba(229, 231, 235, 1)',
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        overflowY: 'hidden',
        fontFamily: receiptSettings.fontFamily,
        fontSize: `${receiptSettings.fontSize}pt`,
      }}
    >
      {/* Grid untuk bantuan visual (opsional) */}
      {showGrid && (
        <div 
          className="absolute inset-0 pointer-events-none" 
          style={{
            backgroundImage: 'linear-gradient(to right, rgba(239, 68, 68, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(239, 68, 68, 0.05) 1px, transparent 1px)',
            backgroundSize: `${10 * scale}px ${10 * scale}px`,
          }}
        />
      )}
      
      {/* Konten struk berdasarkan posisi item */}
      {useConfiguredLayout && receiptSettings.receiptItems?.map((item) => (
        item.visible && (
          <div 
            key={item.id}
            className="absolute"
            style={{
              left: `${item.position.x * scale}px`,
              top: `${item.position.y * scale}px`,
              width: `${paperWidth * scale - 20}px`,
              padding: '0 10px',
              boxSizing: 'border-box',
            }}
          >
            {renderItemContent(item)}
          </div>
        )
      ))}
      
      {/* Tampilan struk standar jika tidak menggunakan configured layout */}
      {!useConfiguredLayout && (
        <div className="p-3 flex flex-col items-center w-full">
          {receiptSettings.showLogo && (
            <div className="mb-4 flex justify-center">
              <img 
                src={receiptSettings.logoUrl} 
                alt="Logo" 
                className="max-w-[120px] max-h-[80px] object-contain"
              />
            </div>
          )}
          
          <h2 
            style={{ 
              fontFamily: receiptSettings.fontFamily,
              fontSize: '16pt', 
              fontWeight: receiptSettings.fontWeight as any, 
              margin: '5px 0',
              textAlign: receiptSettings.textAlign as any,
              width: '100%',
            }}
          >
            {receiptSettings.headerText}
          </h2>
          
          <p
            style={{ 
              fontFamily: receiptSettings.fontFamily,
              fontSize: `${receiptSettings.fontSize}pt`,
              fontWeight: receiptSettings.fontWeight as any, 
              textAlign: receiptSettings.textAlign as any,
              width: '100%',
            }}
          >
            {receiptSettings.storeAddress}
          </p>
          
          <div className="w-full border-t border-gray-300 my-2" />
          
          <div 
            style={{ 
              fontFamily: receiptSettings.fontFamily,
              fontSize: `${receiptSettings.fontSize}pt`,
              fontWeight: receiptSettings.fontWeight as any, 
              textAlign: 'left',
              width: '100%',
            }}
            className="mb-2"
          >
            <p>No. Transaksi: {transactionData?.receiptNumber || 'INV-230501-0001'}</p>
            <p>Tanggal: {transactionData?.date || '01/05/2023 14:30'}</p>
            <p>Kasir: {transactionData?.cashier || 'Admin'}</p>
            {transactionData?.customer && <p>Pelanggan: {transactionData.customer.name}</p>}
          </div>
          
          <div className="w-full border-t border-gray-300 my-2" />
          
          <div 
            style={{ 
              fontFamily: receiptSettings.fontFamily,
              fontSize: `${receiptSettings.fontSize}pt`,
              fontWeight: 'bold',
              width: '100%',
            }}
            className="mb-1"
          >
            <div className="flex">
              <span className="w-8">Qty</span>
              <span className="flex-1">Item</span>
              <span className="w-20 text-right">Harga</span>
              <span className="w-24 text-right">Subtotal</span>
            </div>
          </div>
          
          <div 
            style={{ 
              fontFamily: receiptSettings.fontFamily,
              fontSize: `${receiptSettings.fontSize}pt`,
              width: '100%',
            }}
            className="mb-2"
          >
            {(transactionData?.items || [
              { quantity: 2, name: 'Paracetamol 500mg', price: 10000, subtotal: 20000 },
              { quantity: 1, name: 'Vitamin C 500mg', price: 15000, subtotal: 15000 }
            ]).map((item, idx) => (
              <div key={idx} className="flex">
                <span className="w-8">{item.quantity}x</span>
                <span className="flex-1">{item.name}</span>
                <span className="w-20 text-right">{item.price.toLocaleString('id-ID')}</span>
                <span className="w-24 text-right">{item.subtotal.toLocaleString('id-ID')}</span>
              </div>
            ))}
          </div>
          
          <div className="w-full border-t border-gray-300 my-2" />
          
          <div 
            style={{ 
              fontFamily: receiptSettings.fontFamily,
              fontSize: `${receiptSettings.fontSize}pt`,
              width: '100%',
            }}
            className="mb-2"
          >
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{(transactionData?.subtotal || 35000).toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between">
              <span>Diskon:</span>
              <span>{(transactionData?.discount || 0).toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between">
              <span>Pajak:</span>
              <span>{(transactionData?.tax || 0).toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Total:</span>
              <span>{(transactionData?.total || 35000).toLocaleString('id-ID')}</span>
            </div>
          </div>
          
          {transactionData && (
            <>
              <div className="w-full border-t border-gray-300 my-2" />
              
              <div 
                style={{ 
                  fontFamily: receiptSettings.fontFamily,
                  fontSize: `${receiptSettings.fontSize}pt`,
                  width: '100%',
                }}
                className="mb-2"
              >
                <p>Metode Pembayaran: {transactionData.paymentMethod}</p>
                {transactionData.paymentMethod === 'Tunai' && (
                  <>
                    <p>Diterima: Rp {transactionData.amountPaid.toLocaleString('id-ID')}</p>
                    <p>Kembalian: Rp {transactionData.change.toLocaleString('id-ID')}</p>
                  </>
                )}
              </div>
            </>
          )}
          
          <div className="w-full border-t border-gray-300 my-2" />
          
          <p 
            style={{ 
              fontFamily: receiptSettings.fontFamily,
              fontSize: `${receiptSettings.fontSize}pt`,
              fontStyle: 'italic',
              fontWeight: receiptSettings.fontWeight as any, 
              textAlign: receiptSettings.textAlign as any,
              width: '100%',
            }}
          >
            {receiptSettings.footerText}
          </p>
        </div>
      )}
    </div>
  );
};

export default ReceiptPreview;
