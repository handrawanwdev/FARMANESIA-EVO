import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Printer, Settings, Check, AlertCircle } from 'lucide-react';
import { thermalPrinterService, PrinterDevice, ReceiptTemplate } from '@/services/pos/thermal-printer-service';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ReceiptSettings } from '@/hooks/use-receipt-settings';

interface ReceiptPrintButtonProps {
  receiptSettings: ReceiptSettings;
  transactionData: {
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
    customer?: {
      id: string;
      name: string;
      phone?: string;
      email?: string;
    } | null;
  };
  variant?: 'default' | 'outline' | 'ghost';
  onPrintSuccess?: () => void;
  onPrintError?: (error: string) => void;
}

const ReceiptPrintButton: React.FC<ReceiptPrintButtonProps> = ({
  receiptSettings,
  transactionData,
  variant = 'default',
  onPrintSuccess,
  onPrintError
}) => {
  const [isPrinting, setIsPrinting] = useState(false);
  const [availablePrinters, setAvailablePrinters] = useState<PrinterDevice[]>([]);
  const [selectedPrinter, setSelectedPrinter] = useState<PrinterDevice | null>(null);
  const [showPrinterDialog, setShowPrinterDialog] = useState(false);
  const { toast } = useToast();

  // Check for saved printer on component mount
  React.useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const savedPrinter = localStorage.getItem('selectedPrinter');
        if (savedPrinter) {
          setSelectedPrinter(JSON.parse(savedPrinter));
        }
      } catch (error) {
        console.error('Failed to load saved printer:', error);
      }
    }
  }, []);

  // Handle direct printing to thermal printer
  const handlePrint = async () => {
    try {
      setIsPrinting(true);
      
      // Convert receipt to template format for printer service
      const receiptTemplate: ReceiptTemplate = {
        storeName: receiptSettings.headerText || 'FARMANESIA',
        storeAddress: receiptSettings.storeAddress || 'Jl. Kesehatan No. 123, Jakarta',
        receiptTitle: 'STRUK PEMBELIAN',
        receiptNumber: transactionData.receiptNumber,
        date: transactionData.date,
        cashier: transactionData.cashier,
        items: transactionData.items,
        subtotal: transactionData.subtotal,
        discountAmount: transactionData.discount,
        taxAmount: transactionData.tax,
        total: transactionData.total,
        paymentMethod: transactionData.paymentMethod,
        amountPaid: transactionData.amountPaid,
        change: transactionData.change,
        footerText: receiptSettings.footerText || 'Terima Kasih Atas Kunjungan Anda'
      };
      
      // Print the receipt
      const result = await thermalPrinterService.printReceipt(receiptTemplate);
      
      if (result) {
        toast({
          title: "Struk Berhasil Dicetak",
          description: `Dicetak ke ${selectedPrinter?.name || 'printer'} dengan sukses.`,
          variant: "default"
        });
        if (onPrintSuccess) onPrintSuccess();
      } else {
        toast({
          title: "Gagal Mencetak",
          description: "Printer tidak merespon atau tidak tersedia.",
          variant: "destructive"
        });
        if (onPrintError) onPrintError("Printer tidak merespon");
      }
    } catch (error: any) {
      console.error('Printing error:', error);
      toast({
        title: "Error Cetak",
        description: error.message || "Terjadi kesalahan saat mencetak struk.",
        variant: "destructive"
      });
      if (onPrintError) onPrintError(error.message);
    } finally {
      setIsPrinting(false);
    }
  };
  
  // Show printer selection dialog
  const handleShowPrinterDialog = async () => {
    try {
      const printers = await thermalPrinterService.getAvailablePrinters();
      setAvailablePrinters(printers);
      setShowPrinterDialog(true);
    } catch (error: any) {
      console.error('Error getting printers:', error);
      toast({
        title: "Error",
        description: "Gagal mendapatkan daftar printer. Pastikan browser mendukung Web Serial API.",
        variant: "destructive"
      });
    }
  };
  
  // Handle printer selection
  const handleSelectPrinter = async (printer: PrinterDevice) => {
    try {
      const success = await thermalPrinterService.selectPrinter(printer);
      if (success) {
        setSelectedPrinter(printer);
        toast({
          title: "Printer Terhubung",
          description: `${printer.name} berhasil dipilih sebagai printer.`,
          variant: "default"
        });
        setShowPrinterDialog(false);
      } else {
        toast({
          title: "Gagal Menghubungkan",
          description: `Tidak dapat terhubung ke ${printer.name}.`,
          variant: "destructive"
        });
      }
    } catch (error: any) {
      console.error('Printer selection error:', error);
      toast({
        title: "Error",
        description: error.message || "Terjadi kesalahan saat memilih printer.",
        variant: "destructive"
      });
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant={variant}
          className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
          onClick={handleShowPrinterDialog}>
          <Settings className="w-4 h-4 mr-1" />
        </Button>
        
        <Button
          onClick={handlePrint}
          disabled={isPrinting}
          variant={variant}
          className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600">
          {isPrinting ? (
            <>
              <span className="spinner mr-2"></span> Mencetak...
            </>
          ) : (
            <>
              <Printer className="w-4 h-4 mr-2" /> Cetak Struk
            </>
          )}
        </Button>
      </div>
      
      {/* Printer Selection Dialog */}
      <Dialog open={showPrinterDialog} onOpenChange={setShowPrinterDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Pilih Printer Thermal</DialogTitle>
            <DialogDescription>
              Pilih printer thermal yang akan digunakan untuk mencetak struk.
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-4 space-y-2">
            {availablePrinters.length === 0 ? (
              <div className="flex items-center justify-center p-4 bg-orange-50 text-orange-700 rounded-md">
                <AlertCircle className="w-5 h-5 mr-2" />
                <span>Tidak ada printer terdeteksi. Pastikan printer sudah terhubung.</span>
              </div>
            ) : (
              availablePrinters.map((printer) => (
                <div 
                  key={printer.deviceId} 
                  className={`flex items-center justify-between p-3 rounded-md cursor-pointer hover:bg-gray-100 ${selectedPrinter?.deviceId === printer.deviceId ? 'bg-red-50 border border-red-200' : 'border'}`}
                  onClick={() => handleSelectPrinter(printer)}
                >
                  <div className="flex items-center">
                    <Printer className="w-5 h-5 mr-3 text-gray-500" />
                    <div>
                      <div className="font-medium">{printer.name}</div>
                      <div className="text-sm text-gray-500">{printer.type} • {printer.connected ? 'Terhubung' : 'Tidak Terhubung'}</div>
                    </div>
                  </div>
                  
                  {selectedPrinter?.deviceId === printer.deviceId && (
                    <Check className="w-5 h-5 text-red-500" />
                  )}
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ReceiptPrintButton;
