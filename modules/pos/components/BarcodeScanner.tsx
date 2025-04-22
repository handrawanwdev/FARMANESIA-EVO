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
  const { toast } = useToast();
  const [barcode, setBarcode] = useState<string>('');
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('manual');
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [hasCamera, setHasCamera] = useState(true);
  const [permissionError, setPermissionError] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Focus the input when dialog opens and tab is on manual mode
  useEffect(() => {
    if (isDialogOpen && inputRef.current && activeTab === 'manual') {
      inputRef.current.focus();
    }
  }, [isDialogOpen, activeTab]);
  
  // Initialize camera when dialog opens and tab is on camera mode
  useEffect(() => {
    if (isDialogOpen && activeTab === 'camera' && !cameraStream && !permissionError) {
      startCamera();
    }
    
    // Cleanup camera resources when dialog closes
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        setCameraStream(null);
        setIsCameraActive(false);
      }
    };
  }, [isDialogOpen, activeTab, cameraStream, permissionError]);
  
  // Start camera scanning process when camera is active
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;
    
    if (isCameraActive && videoRef.current && canvasRef.current) {
      intervalId = setInterval(() => {
        scanBarcode();
      }, 500); // Scan every 500ms
    }
    
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isCameraActive]);

  // Initialize camera
  const startCamera = async () => {
    try {
      setIsScanning(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Use back camera on mobile if available
      });
      
      setCameraStream(stream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          if (videoRef.current) {
            videoRef.current.play()
              .then(() => {
                setIsCameraActive(true);
                setIsScanning(false);
              })
              .catch(err => {
                console.error('Error playing video:', err);
                setIsScanning(false);
              });
          }
        };
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setPermissionError(true);
      setHasCamera(false);
      setIsScanning(false);
      toast({
        title: "Akses Kamera Ditolak",
        description: "Mohon berikan izin untuk mengakses kamera atau gunakan input manual.",
        variant: "destructive"
      });
    }
  };
  
  // Function to scan barcode from video stream
  const scanBarcode = () => {
    if (!isCameraActive || !videoRef.current || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;
    
    const video = videoRef.current;
    
    // Make sure video dimensions are set
    if (video.videoWidth === 0 || video.videoHeight === 0) return;
    
    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw current video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Extract image data for processing
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    
    // Here you'd integrate a barcode detection library
    // For demo purposes, we'll use a mock detection
    // In a real implementation, you'd use a library like zxing-js, quagga.js, or jsQR
    
    // Mock barcode detection for demo purposes
    // In a real implementation, you'd call the library's detect function here
    mockDetectBarcode();
  };
  
  // Mock barcode detection (simulate finding a barcode randomly)
  const mockDetectBarcode = () => {
    // In a real implementation, this would be replaced with actual barcode detection
    // This is just to demonstrate the UI flow
    if (Math.random() < 0.01) { // 1% chance of detecting a barcode in each scan
      const mockBarcodes = [
        '8992696425514', // Paracetamol
        '8992858881004', // Vitamin C
        '8992858663807', // Amoxicillin
        '8992003618308', // Simvastatin
        '8992003578016'  // Antasida
      ];
      
      const randomBarcode = mockBarcodes[Math.floor(Math.random() * mockBarcodes.length)];
      handleBarcodeDetected(randomBarcode);
    }
  };
  
  // Process detected barcode
  const handleBarcodeDetected = (detectedBarcode: string) => {
    setBarcode(detectedBarcode);
    
    // Stop camera and close dialog
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
      setIsCameraActive(false);
    }
    
    // Send the barcode to parent component
    onScan(detectedBarcode);
    setIsDialogOpen(false);
  };

  const handleOpenScanner = () => {
    setIsDialogOpen(true);
    setPermissionError(false);
  };

  const handleCloseScanner = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
      setIsCameraActive(false);
    }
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
          
          <Tabs defaultValue="manual" value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex justify-center pt-4">
              <TabsList className="grid w-[80%] grid-cols-2">
                <TabsTrigger value="manual" className="flex items-center gap-2">
                  <FaKeyboard className="h-4 w-4" />
                  <span>Manual</span>
                </TabsTrigger>
                <TabsTrigger value="camera" className="flex items-center gap-2">
                  <FaCamera className="h-4 w-4" />
                  <span>Kamera</span>
                </TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="manual" className="p-6">
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 mb-4 flex flex-col items-center justify-center">
                <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-4">
                  <FaBarcode className="text-red-500" size={32} />
                </div>
                
                <p className="text-sm text-gray-600 mb-2 text-center">
                  Masukkan kode barcode secara manual atau gunakan alat pemindai barcode
                </p>
                
                <div className="mt-2 w-full">
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      ref={inputRef}
                      value={barcode}
                      onChange={(e) => setBarcode(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Masukkan atau pindai barcode"
                      className="border-red-200 focus:border-red-400 focus:ring-red-400"
                      autoComplete="off"
                    />
                    <Button 
                      onClick={handleScan}
                      className="bg-red-600 hover:bg-red-700 text-white"
                      disabled={!barcode.trim()}
                    >
                      <FaSearch className="mr-1" size={12} /> Cari
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="camera" className="p-6">
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 mb-4 flex flex-col items-center justify-center">
                {isScanning ? (
                  <div className="py-8 flex flex-col items-center">
                    <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-sm text-gray-600">Memulai kamera...</p>
                  </div>
                ) : permissionError ? (
                  <div className="py-8 flex flex-col items-center">
                    <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-4">
                      <FaCamera className="text-red-500" size={32} />
                    </div>
                    <p className="text-sm text-red-500 font-medium mb-2 text-center">
                      Akses kamera ditolak
                    </p>
                    <p className="text-xs text-gray-500 text-center max-w-xs mb-4">
                      Mohon berikan izin untuk mengakses kamera atau gunakan input manual
                    </p>
                    <Button 
                      variant="outline" 
                      onClick={startCamera}
                      className="border-red-200 text-red-600 hover:bg-red-50"
                    >
                      Coba Lagi
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center w-full">
                    <div className="relative w-full max-w-sm mx-auto mb-4 overflow-hidden rounded-lg shadow-sm">
                      <div className="aspect-video bg-black relative">
                        <video 
                          ref={videoRef} 
                          className="w-full h-full object-cover"
                          playsInline 
                          muted
                        ></video>
                        
                        {/* Overlay scanner animation */}
                        {isCameraActive && (
                          <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute left-0 right-0 h-0.5 bg-red-500 z-10 animate-scanner-line"></div>
                            <div className="absolute inset-0 border-2 border-red-500 border-opacity-50"></div>
                            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-red-500"></div>
                            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-red-500"></div>
                            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-red-500"></div>
                            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-red-500"></div>
                          </div>
                        )}
                      </div>
                      
                      {/* Scanner canvas (hidden) */}
                      <canvas ref={canvasRef} className="hidden"></canvas>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-4 text-center max-w-xs">
                      Arahkan kamera ke barcode produk untuk memindai secara otomatis
                    </p>
                    
                    <div className="flex items-center justify-center w-full gap-2">
                      <Input
                        type="text"
                        value={barcode}
                        onChange={(e) => setBarcode(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Atau masukkan kode barcode manual"
                        className="border-red-200 focus:border-red-400 focus:ring-red-400 max-w-xs"
                        autoComplete="off"
                      />
                      <Button 
                        onClick={handleScan}
                        className="bg-red-600 hover:bg-red-700 text-white"
                        disabled={!barcode.trim()}
                      >
                        <FaSearch className="mr-1" size={12} /> Cari
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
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
