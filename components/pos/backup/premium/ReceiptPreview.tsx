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

  // Konstanta untuk thermal printer
  const THERMAL_PRINTER_PADDING = 10; // Padding dalam pixel
  const THERMAL_ITEM_SPACING = 4; // Spacing antar item dalam pixel
  const ITEM_SECTION_SPACING = 8; // Spacing between sections

  // Render konten item berdasarkan tipe
  const renderItemContent = (item: ReceiptItem) => {
    // Jika item tidak visible, tidak perlu render
    if (!item.visible) return null;

    // Semua tampilan teks menggunakan pengaturan font dari receiptSettings
    const textStyle = {
      fontFamily: "'Courier New', monospace", // Using monospace font for better alignment
      fontWeight: receiptSettings.fontWeight as any,
      fontSize: receiptSettings.fontSize + 'pt',
      textAlign: receiptSettings.textAlign as any,
      width: '100%',
      lineHeight: '1.2', // Tighter line height for thermal receipts
      letterSpacing: '-0.2px', // Slightly tighter letter spacing
      margin: `${THERMAL_ITEM_SPACING}px 0`,
      padding: 0
    };

    // Tampilkan konten berdasarkan tipe
    switch (item.type) {
      case 'logo':
        return receiptSettings.showLogo && (
          <div className="thermal-receipt-logo flex justify-center my-1">
            <img 
              src={receiptSettings.logoUrl} 
              alt="Logo" 
              className="max-w-[90px] max-h-[60px] object-contain"
              style={{ marginBottom: THERMAL_ITEM_SPACING }}
            />
          </div>
        );
      
      case 'header':
        return (
          <h2 
            style={{ 
              ...textStyle,
              fontSize: '14pt', 
              margin: `${THERMAL_ITEM_SPACING}px 0`,
              fontWeight: 'bold',
              textAlign: 'center'
            }}
            className="thermal-receipt-header"
          >
            {receiptSettings.headerText}
          </h2>
        );
      
      case 'address':
        return (
          <p style={{
            ...textStyle,
            fontSize: '8pt',
            textAlign: 'center',
            marginBottom: THERMAL_ITEM_SPACING * 2
          }} className="thermal-receipt-address">
            {receiptSettings.storeAddress}
          </p>
        );
      
      case 'divider':
        return (
          <div className="thermal-receipt-divider" style={{
            borderTop: '1px dashed #999',
            width: '100%',
            margin: `${ITEM_SECTION_SPACING}px 0`
          }} />
        );
      
      case 'transactionInfo':
        if (!transactionData) return (
          <p style={{...textStyle, fontSize: '9pt'}} className="thermal-receipt-info">
            No. Transaksi: INV-230501-0001<br />
            Tanggal: 01/05/2023 14:30<br />
            Kasir: Admin
          </p>
        );
        
        return (
          <p style={{...textStyle, fontSize: '9pt'}} className="thermal-receipt-info">
            No. Transaksi: {transactionData.receiptNumber}<br />
            Tanggal: {transactionData.date}<br />
            Kasir: {transactionData.cashier}
            {transactionData.customer && (<><br />Pelanggan: {transactionData.customer.name}</>)}
          </p>
        );
      
      case 'itemsHeader':
        return (
          <div style={{...textStyle, fontWeight: 'bold', fontSize: '9pt'}} className="thermal-receipt-items-header">
            <div className="flex justify-between border-b border-dashed border-gray-400 pb-1">
              <span className="w-8 text-left">Qty</span>
              <span className="flex-1 text-left">Item</span>
              <span className="w-16 text-right">Harga</span>
              <span className="w-20 text-right">Subtotal</span>
            </div>
          </div>
        );
      
      case 'items':
        if (!transactionData) return (
          <div style={{...textStyle, fontSize: '9pt'}} className="thermal-receipt-items">
            <div className="py-1 mb-2">
              <div className="flex justify-between">
                <span className="w-8 text-left">2</span>
                <span className="w-[calc(100%-104px)] text-left break-words">Paracetamol 500mg</span>
                <span className="w-16 text-right">10.000</span>
                <span className="w-20 text-right">20.000</span>
              </div>
            </div>
            <div className="py-1 mb-2">
              <div className="flex justify-between">
                <span className="w-8 text-left">1</span>
                <span className="w-[calc(100%-104px)] text-left break-words">Vitamin C 500mg</span>
                <span className="w-16 text-right">15.000</span>
                <span className="w-20 text-right">15.000</span>
              </div>
            </div>
          </div>
        );
        
        return (
          <div style={{...textStyle, fontSize: '9pt'}} className="thermal-receipt-items">
            {transactionData.items.map((item, idx) => (
              <div key={idx} className="py-1 mb-2">
                <div className="flex justify-between">
                  <span className="w-8 text-left">{item.quantity}</span>
                  <span className="w-[calc(100%-104px)] text-left break-words">{item.name}</span>
                  <span className="w-16 text-right">{item.price.toLocaleString('id-ID')}</span>
                  <span className="w-20 text-right">{item.subtotal.toLocaleString('id-ID')}</span>
                </div>
              </div>
            ))}
          </div>
        );
      
      case 'summary':
        if (!transactionData) return (
          <div style={{...textStyle, fontSize: '9pt'}} className="thermal-receipt-summary">
            <div className="flex justify-between py-1">
              <span>Subtotal:</span>
              <span>35.000</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Diskon:</span>
              <span>0</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Pajak:</span>
              <span>3.500</span>
            </div>
            <div className="flex justify-between py-1 font-bold border-t border-dashed border-gray-400 mt-1 pt-1">
              <span>Total:</span>
              <span>38.500</span>
            </div>
          </div>
        );
        
        return (
          <div style={{...textStyle, fontSize: '9pt'}} className="thermal-receipt-summary">
            <div className="flex justify-between py-1">
              <span>Subtotal:</span>
              <span>{transactionData.subtotal.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Diskon:</span>
              <span>{transactionData.discount.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Pajak:</span>
              <span>{transactionData.tax.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between py-1 font-bold border-t border-dashed border-gray-400 mt-1 pt-1">
              <span>Total:</span>
              <span>{transactionData.total.toLocaleString('id-ID')}</span>
            </div>
          </div>
        );
      
      case 'paymentInfo':
        if (!transactionData) return (
          <div style={{...textStyle, fontSize: '9pt'}} className="thermal-receipt-payment">
            <div className="pt-1">
              <div className="flex justify-between">
                <span>Metode Pembayaran:</span>
                <span>TUNAI</span>
              </div>
              <div className="flex justify-between">
                <span>Diterima:</span>
                <span>Rp 50.000</span>
              </div>
              <div className="flex justify-between">
                <span>Kembalian:</span>
                <span>Rp 11.500</span>
              </div>
            </div>
          </div>
        );
        
        return (
          <div style={{...textStyle, fontSize: '9pt'}} className="thermal-receipt-payment">
            <div className="pt-1">
              <div className="flex justify-between">
                <span>Metode Pembayaran:</span>
                <span>{transactionData.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>Diterima:</span>
                <span>Rp {transactionData.amountPaid.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Kembalian:</span>
                <span>Rp {transactionData.change.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>
        );
      
      case 'footer':
        return (
          <p style={{ 
            ...textStyle,
            fontStyle: 'italic', 
            fontSize: '8pt',
            textAlign: 'center',
            margin: `${THERMAL_ITEM_SPACING * 3}px 0 ${THERMAL_ITEM_SPACING}px`,
          }} className="thermal-receipt-footer">
            {receiptSettings.footerText}
          </p>
        );
      
      default:
        return (
          <p style={{...textStyle, fontSize: '9pt'}} className="thermal-receipt-content">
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
        minHeight: `${Math.min(200, paperHeight * scale)}px`, // Minimum height
        height: 'auto', // Auto height to adapt to content
        maxHeight: useConfiguredLayout ? `${paperHeight * scale}px` : 'none', // Only constrain height for configured layout
        border: '1px solid rgba(229, 231, 235, 1)',
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        overflowY: 'auto', // Add scrolling if needed
        fontFamily: "'Courier New', monospace",
        fontSize: `${receiptSettings.fontSize}pt`,
        paddingLeft: THERMAL_PRINTER_PADDING,
        paddingRight: THERMAL_PRINTER_PADDING,
        paddingTop: THERMAL_PRINTER_PADDING,
        paddingBottom: THERMAL_PRINTER_PADDING,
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
        <div className="flex flex-col items-center w-full px-1 pt-2">
          {receiptSettings.showLogo && (
            <div className="mb-2 flex justify-center">
              <img 
                src={receiptSettings.logoUrl} 
                alt="Logo" 
                className="max-w-[90px] max-h-[60px] object-contain"
              />
            </div>
          )}
          
          <h2 
            style={{ 
              fontFamily: "'Courier New', monospace",
              fontSize: '14pt', 
              fontWeight: 'bold', 
              margin: `${THERMAL_ITEM_SPACING}px 0`,
              textAlign: 'center',
              width: '100%',
            }}
            className="thermal-receipt-header"
          >
            {receiptSettings.headerText}
          </h2>
          
          <p
            style={{ 
              fontFamily: "'Courier New', monospace",
              fontSize: '8pt',
              fontWeight: receiptSettings.fontWeight as any, 
              textAlign: 'center',
              width: '100%',
              marginBottom: THERMAL_ITEM_SPACING * 2
            }}
            className="thermal-receipt-address"
          >
            {receiptSettings.storeAddress}
          </p>
          
          <div className="w-full border-t border-dashed border-gray-400 my-2" />
          
          <div 
            style={{ 
              fontFamily: "'Courier New', monospace",
              fontSize: '9pt',
              fontWeight: receiptSettings.fontWeight as any, 
              textAlign: 'left',
              width: '100%',
            }}
            className="mb-2 thermal-receipt-info"
          >
            <div className="flex justify-between py-1">
              <span>No. Transaksi:</span>
              <span>{transactionData?.receiptNumber || 'INV-230501-0001'}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Tanggal:</span>
              <span>{transactionData?.date || '01/05/2023 14:30'}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Kasir:</span>
              <span>{transactionData?.cashier || 'Admin'}</span>
            </div>
            {transactionData?.customer && 
              <div className="flex justify-between py-1">
                <span>Pelanggan:</span>
                <span>{transactionData.customer.name}</span>
              </div>
            }
          </div>
          
          <div className="w-full border-t border-dashed border-gray-400 my-2" />
          
          <div 
            style={{ 
              fontFamily: "'Courier New', monospace",
              fontSize: '9pt',
              fontWeight: 'bold',
              width: '100%',
            }}
            className="mb-1 thermal-receipt-items-header"
          >
            <div className="flex justify-between border-b border-dashed border-gray-400 pb-1">
              <span className="w-8 text-left">Qty</span>
              <span className="flex-1 text-left">Item</span>
              <span className="w-16 text-right">Harga</span>
              <span className="w-20 text-right">Subtotal</span>
            </div>
          </div>
          
          <div 
            style={{ 
              fontFamily: "'Courier New', monospace",
              fontSize: '9pt',
              width: '100%',
            }}
            className="mb-2 thermal-receipt-items"
          >
            {(transactionData?.items || [
              { quantity: 2, name: 'Paracetamol 500mg', price: 10000, subtotal: 20000 },
              { quantity: 1, name: 'Vitamin C 500mg', price: 15000, subtotal: 15000 }
            ]).map((item, idx) => (
              <div key={idx} className="py-1 mb-2">
                <div className="flex justify-between">
                  <span className="w-8 text-left">{item.quantity}</span>
                  <span className="w-[calc(100%-104px)] text-left break-words">{item.name}</span>
                  <span className="w-16 text-right">{item.price.toLocaleString('id-ID')}</span>
                  <span className="w-20 text-right">{item.subtotal.toLocaleString('id-ID')}</span>
                </div>
              </div>
            ))}
          </div>
          
          <div className="w-full border-t border-dashed border-gray-400 my-2" />
          
          <div 
            style={{ 
              fontFamily: "'Courier New', monospace",
              fontSize: '9pt',
              width: '100%',
            }}
            className="mb-2 thermal-receipt-summary"
          >
            <div className="flex justify-between py-1">
              <span>Subtotal:</span>
              <span>{(transactionData?.subtotal || 35000).toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Diskon:</span>
              <span>{(transactionData?.discount || 0).toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Pajak:</span>
              <span>{(transactionData?.tax || 0).toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between py-1 font-bold border-t border-dashed border-gray-400 mt-1 pt-1">
              <span>Total:</span>
              <span>{(transactionData?.total || 35000).toLocaleString('id-ID')}</span>
            </div>
          </div>
          
          {transactionData && (
            <>
              <div className="w-full border-t border-dashed border-gray-400 my-2" />
              
              <div 
                style={{ 
                  fontFamily: "'Courier New', monospace",
                  fontSize: '9pt',
                  width: '100%',
                }}
                className="mb-2 thermal-receipt-payment"
              >
                <div className="flex justify-between py-1">
                  <span>Metode Pembayaran:</span>
                  <span>{transactionData.paymentMethod}</span>
                </div>
                {transactionData.paymentMethod === 'Tunai' && (
                  <>
                    <div className="flex justify-between py-1">
                      <span>Diterima:</span>
                      <span>Rp {transactionData.amountPaid.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span>Kembalian:</span>
                      <span>Rp {transactionData.change.toLocaleString('id-ID')}</span>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
          
          <div className="w-full border-t border-dashed border-gray-400 my-2" />
          
          <p 
            style={{ 
              fontFamily: "'Courier New', monospace",
              fontSize: '8pt',
              fontStyle: 'italic',
              fontWeight: receiptSettings.fontWeight as any, 
              textAlign: 'center',
              width: '100%',
              margin: `${THERMAL_ITEM_SPACING * 3}px 0 ${THERMAL_ITEM_SPACING}px`,
            }}
            className="thermal-receipt-footer"
          >
            {receiptSettings.footerText}
          </p>
        </div>
      )}
    </div>
  );
};

export default ReceiptPreview;
