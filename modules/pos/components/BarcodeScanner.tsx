import React, { useState, useRef, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FaBarcode, FaSearch, FaTimes, FaCamera, FaKeyboard } from 'react-icons/fa';
import { useToast } from '@/components/ui/use-toast';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
}

const BarcodeScanner: React.FC<BarcodeScannerProps> = ({
  onScan
}) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('manual');
  const [barcode, setBarcode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();
  
  useEffect(() => {
    if (isDialogOpen) {
      // Reset state when dialog opens
      setBarcode('');
      setError(null);
      setScanResult(null);
      setIsScanning(false);
    } else {
      // Clean up camera when dialog closes
      stopCamera();
    }
  }, [isDialogOpen]);
  
  const handleOpenScanner = () => {
    setIsDialogOpen(true);
  };
  
  // Start camera for barcode scanning
  const startCamera = async () => {
    try {
      if (!videoRef.current) return;
      
      setIsScanning(true);
      setError(null);
      
      const constraints = {
        video: {
          facingMode: 'environment', // Use back camera on mobile
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      videoRef.current.srcObject = stream;
      videoRef.current.play();
      
      // Start scanning frames
      requestAnimationFrame(scanFrame);
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Could not access camera. Please check permissions.');
      setIsScanning(false);
    }
  };
  
  // Stop camera and release resources
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };
  
  // Toggle camera on/off
  const toggleCamera = () => {
    if (isScanning) {
      stopCamera();
    } else {
      startCamera();
    }
  };
  
  // Mock barcode detection (in a real app, would use a barcode library)
  const mockDetectBarcode = () => {
    // Simulate processing time
    setTimeout(() => {
      // Generate mock barcode for demo
      const mockCode = 'PROD' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
      handleBarcodeDetected(mockCode);
    }, 1500);
  };
  
  // Process detected barcode
  const handleBarcodeDetected = (detectedCode: string) => {
    setScanResult(detectedCode);
    setBarcode(detectedCode);
    stopCamera();
    
    toast({
      title: "Barcode Detected",
      description: `Found barcode: ${detectedCode}`,
      variant: "default",
    });
  };
  
  // Scan video frame for barcodes
  const scanFrame = () => {
    if (!isScanning || !videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    
    if (context && video.readyState === video.HAVE_ENOUGH_DATA) {
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Get image data for processing
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      
      // Process image data to detect barcodes
      detectBarcodeFromImageData(imageData);
    }
    
    // Continue scanning
    if (isScanning) {
      requestAnimationFrame(scanFrame);
    }
  };
  
  // Detect barcode from image data
  const detectBarcodeFromImageData = (imageData: ImageData) => {
    // In a real implementation, you'd use a library like zxing-js, quagga.js, or jsQR
    
    // Mock barcode detection for demo purposes
    // In a real implementation, this would be replaced with actual barcode detection
    // This is just to demonstrate the UI flow
    mockDetectBarcode();
  };
  
  // Handle manual barcode submission
  const handleScan = () => {
    if (!barcode.trim()) return;
    
    onScan(barcode.trim());
    setIsDialogOpen(false);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleScan();
    }
  };

  return (
    <div className="inline-block">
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
          
          <Tabs defaultValue="manual" value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-none border-b">
              <TabsTrigger value="manual" className="rounded-none data-[state=active]:bg-white">
                <FaKeyboard className="mr-2" />
                Manual Input
              </TabsTrigger>
              <TabsTrigger value="camera" className="rounded-none data-[state=active]:bg-white">
                <FaCamera className="mr-2" />
                Camera Scan
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="manual" className="p-4 space-y-4">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Enter Barcode Manually
                  </label>
                  <Input
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Scan or type barcode number"
                    className="border-gray-300"
                    autoFocus
                  />
                </div>
                
                <div className="flex justify-between">
                  <Button
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleScan}
                    disabled={!barcode.trim()}
                    className="bg-gradient-to-r from-red-600 to-orange-500 text-white"
                  >
                    <FaSearch className="mr-1" /> Search Product
                  </Button>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="camera" className="space-y-4">
              <div className="relative">
                {error && (
                  <div className="p-4 bg-red-50 text-red-600 text-sm rounded mb-2">
                    {error}
                  </div>
                )}
                
                <div className="flex justify-center relative">
                  <div className="w-full h-64 bg-black relative rounded overflow-hidden">
                    <video
                      ref={videoRef}
                      className="absolute inset-0 w-full h-full object-cover"
                      playsInline
                      muted
                    />
                    <canvas
                      ref={canvasRef}
                      className="absolute inset-0 w-full h-full object-cover opacity-0"
                    />
                    
                    {!isScanning && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/80 text-white">
                        <FaCamera size={40} className="mb-2 opacity-60" />
                        <p className="text-sm opacity-80 mb-4">Camera is turned off</p>
                        <Button
                          onClick={toggleCamera}
                          className="bg-gradient-to-r from-red-600 to-orange-500 text-white"
                        >
                          <FaCamera className="mr-1" size={12} /> Use Camera
                        </Button>
                      </div>
                    )}
                    
                    {isScanning && (
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="relative w-full h-full">
                          <div className="absolute inset-0 border-2 border-white/30 rounded-sm"></div>
                          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 h-1/3 border-2 border-red-500 rounded-sm"></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                {isScanning && (
                  <div className="mt-4 flex justify-between">
                    <Button variant="outline" onClick={toggleCamera}>
                      <FaTimes className="mr-1" size={12} /> Stop Camera
                    </Button>
                    <Button 
                      onClick={handleScan}
                      disabled={!barcode.trim()}
                    >
                      <FaSearch className="mr-1" size={12} /> Cari
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BarcodeScanner;
