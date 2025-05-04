import { useState, useEffect } from 'react';

// Tipe untuk posisi item pada struk
export interface ReceiptItemPosition {
  x: number;
  y: number;
}

// Tipe untuk item pada struk
export interface ReceiptItem {
  id: string;
  type: string;
  content: string;
  position: ReceiptItemPosition;
  visible: boolean;
}

// Tipe untuk pengaturan struk
export interface ReceiptSettings {
  paperSize: string;
  paperWidth: number;
  paperHeight: number;
  fontSize: number;
  headerText: string;
  footerText: string;
  showLogo: boolean;
  logoUrl: string;
  includeItemDiscount: boolean;
  includeSubtotal: boolean;
  includeTax: boolean;
  includeDateTime: boolean;
  includeOperator: boolean;
  includeCustomerInfo: boolean;
  receiptItems?: ReceiptItem[];
  storeAddress: string;
  fontFamily: string;
  fontWeight: string;
  textAlign: string;
}

// Default settings jika tidak ada di localStorage
export const defaultReceiptSettings: ReceiptSettings = {
  paperSize: '80mm',
  paperWidth: 80,
  paperHeight: 297,
  fontSize: 10,
  headerText: 'FARMANESIA APOTEK',
  footerText: 'Terima kasih telah berbelanja',
  showLogo: true,
  logoUrl: '/assets/images/farmanesia.png',
  includeItemDiscount: true,
  includeSubtotal: true,
  includeTax: true,
  includeDateTime: true,
  includeOperator: true,
  includeCustomerInfo: false,
  storeAddress: 'Jl. Farmasi No. 123, Jakarta',
  fontFamily: 'monospace',
  fontWeight: 'normal',
  textAlign: 'center',
  receiptItems: [
    { id: 'logo', type: 'logo', content: '/assets/images/farmanesia.png', position: { x: 0, y: 0 }, visible: true },
    { id: 'header', type: 'header', content: 'FARMANESIA APOTEK', position: { x: 0, y: 50 }, visible: true },
    { id: 'address', type: 'address', content: 'Jl. Farmasi No. 123, Jakarta', position: { x: 0, y: 80 }, visible: true },
    { id: 'divider1', type: 'divider', content: '', position: { x: 0, y: 110 }, visible: true },
    { id: 'transactionInfo', type: 'transactionInfo', content: 'No. Transaksi: INV-230501-0001\nTanggal: 01/05/2023 14:30\nKasir: Admin', position: { x: 0, y: 120 }, visible: true },
    { id: 'divider2', type: 'divider', content: '', position: { x: 0, y: 170 }, visible: true },
    { id: 'itemsHeader', type: 'itemsHeader', content: 'Qty  Item              Harga     Subtotal', position: { x: 0, y: 180 }, visible: true },
    { id: 'items', type: 'items', content: '2x  Paracetamol 500mg   10.000    20.000\n1x  Vitamin C 500mg     15.000    15.000', position: { x: 0, y: 200 }, visible: true },
    { id: 'divider3', type: 'divider', content: '', position: { x: 0, y: 240 }, visible: true },
    { id: 'summary', type: 'summary', content: 'Subtotal:   35.000\nDiskon:     0\nPajak:      3.500\nTotal:      38.500', position: { x: 0, y: 250 }, visible: true },
    { id: 'divider4', type: 'divider', content: '', position: { x: 0, y: 320 }, visible: true },
    { id: 'paymentInfo', type: 'paymentInfo', content: 'Metode Pembayaran: TUNAI\nDiterima: Rp 50.000\nKembalian: Rp 11.500', position: { x: 0, y: 330 }, visible: true },
    { id: 'divider5', type: 'divider', content: '', position: { x: 0, y: 390 }, visible: true },
    { id: 'footer', type: 'footer', content: 'Terima kasih telah berbelanja', position: { x: 0, y: 400 }, visible: true },
  ]
};

// Hook untuk mendapatkan dan mengatur pengaturan struk
export function useReceiptSettings() {
  const [receiptSettings, setReceiptSettings] = useState<ReceiptSettings>(defaultReceiptSettings);
  const [loading, setLoading] = useState(true);

  // Load settings dari localStorage saat komponen mount
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('pos-receipt-settings');
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        setReceiptSettings(parsedSettings);
      }
    } catch (error) {
      console.error('Error loading receipt settings:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fungsi untuk menyimpan pengaturan ke localStorage
  const saveReceiptSettings = (settings: ReceiptSettings) => {
    try {
      localStorage.setItem('pos-receipt-settings', JSON.stringify(settings));
      setReceiptSettings(settings);
    } catch (error) {
      console.error('Error saving receipt settings:', error);
    }
  };

  // Fungsi untuk update pengaturan tertentu
  const updateReceiptSetting = (key: keyof ReceiptSettings, value: any) => {
    const updatedSettings = { ...receiptSettings, [key]: value };
    saveReceiptSettings(updatedSettings);
  };

  return {
    receiptSettings,
    setReceiptSettings,
    saveReceiptSettings,
    updateReceiptSetting,
    loading
  };
}
