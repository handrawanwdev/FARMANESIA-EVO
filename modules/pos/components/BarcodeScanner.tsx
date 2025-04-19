import React, { useState, useRef } from 'react';
import { 
  Dialog, 
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FaBarcode, FaSearch, FaTimes, FaCamera } from 'react-icons/fa';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
}

const BarcodeScanner: React.FC<BarcodeScannerProps> = ({
  onScan
}) => {
  const [barcode, setBarcode] = useState<string>('');
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the input when dialog opens
  React.useEffect(() => {
    if (isDialogOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isDialogOpen]);

  const handleOpenScanner = () => {
    setIsDialogOpen(true);
  };

  const handleCloseScanner = () => {
    setIsDialogOpen(false);
    setBarcode('');
  };

  const handleScan = () => {
    if (barcode.trim()) {
      onScan(barcode.trim());
      setBarcode('');
      setIsDialogOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleScan();
    }
  };

  return (
    <>
      <Button 
        variant="outline" 
        onClick={handleOpenScanner}
        className="flex items-center gap-2 bg-white border-red-200 text-red-600 hover:bg-red-50"
      >
        <FaBarcode size={16} />
        <span>Scan Barcode</span>
      </Button>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md rounded-xl overflow-hidden p-0">
          <div className="bg-gradient-to-r from-red-600 to-orange-500 p-4">
            <DialogTitle className="text-white flex items-center gap-2">
              <FaBarcode />
              Barcode Scanner
            </DialogTitle>
          </div>
          
          <div className="p-6">
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 mb-4 flex flex-col items-center justify-center">
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-4">
                <FaBarcode className="text-red-500" size={32} />
              </div>
              
              <p className="text-sm text-gray-600 mb-2 text-center">
                Enter the barcode manually or use a barcode scanner device
              </p>
              
              <div className="mt-2 w-full">
                <div className="flex gap-2">
                  <Input
                    type="text"
                    ref={inputRef}
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter or scan barcode"
                    className="border-red-200 focus:border-red-400 focus:ring-red-400"
                    autoComplete="off"
                  />
                  <Button 
                    onClick={handleScan}
                    className="bg-red-600 hover:bg-red-700 text-white"
                    disabled={!barcode.trim()}
                  >
                    <FaSearch className="mr-1" size={12} /> Search
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={handleCloseScanner}
                className="text-gray-600 border-gray-200"
              >
                <FaTimes className="mr-1" size={12} /> Cancel
              </Button>
              
              <Button
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => {
                  // This would integrate with device camera in a real implementation
                  alert("Camera scanning functionality would be implemented here. Currently using manual input only.");
                }}
              >
                <FaCamera className="mr-1" size={12} /> Use Camera
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BarcodeScanner;
