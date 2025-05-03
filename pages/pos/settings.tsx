import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { NextPage } from 'next';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import Draggable from 'react-draggable';
import { Button } from '../../components/ui/button';
import { useToast } from '../../components/ui/use-toast';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../../components/ui/select';
import { Checkbox } from '../../components/ui/checkbox';
import { Switch } from '../../components/ui/switch';
import { Textarea } from '../../components/ui/textarea';
import { Slider } from '../../components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '../../components/ui/popover';
import { 
  FaPrint, 
  FaCog, 
  FaSave, 
  FaWrench, 
  FaReceipt, 
  FaFile, 
  FaChevronRight,
  FaUserClock,
  FaUserCircle,
  FaClock,
  FaUpload,
  FaPlus,
  FaMinus,
  FaImage,
  FaFont,
  FaRuler,
  FaAlignLeft,
  FaAlignCenter,
  FaAlignRight,
  FaTrash,
  FaCopy,
  FaEye,
  FaEyeSlash,
  FaUndo,
  FaRedo,
  FaExpand,
  FaCompress
} from 'react-icons/fa';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '../../components/ui/dialog';

// Import the POS premium components
import PremiumSidebar from '../../components/pos/premium/PremiumSidebar';
import PremiumHeader from '../../components/pos/premium/PremiumHeader';

interface PrinterSettings {
  printerName: string;
  printerType: 'thermal' | 'inkjet' | 'laser' | 'dotmatrix';
  connectionType: 'usb' | 'bluetooth' | 'network' | 'serial';
  ipAddress?: string;
  port?: string;
  driverName?: string;
}

interface ReceiptItem {
  id: string;
  type: string; // header, footer, logo, item, etc.
  content: string;
  position: { x: number; y: number };
  visible: boolean;
}

interface ReceiptSettings {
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

const defaultPrinterSettings: PrinterSettings = {
  printerName: '',
  printerType: 'thermal',
  connectionType: 'usb',
  ipAddress: '',
  port: '',
  driverName: '',
};

const defaultReceiptSettings: ReceiptSettings = {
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
    { id: 'address', type: 'text', content: 'Jl. Farmasi No. 123, Jakarta', position: { x: 0, y: 80 }, visible: true },
    { id: 'divider1', type: 'divider', content: '-'.repeat(30), position: { x: 0, y: 100 }, visible: true },
    { id: 'datetime', type: 'datetime', content: new Date().toLocaleString(), position: { x: 0, y: 120 }, visible: true },
    { id: 'cashier', type: 'text', content: 'Kasir: Admin', position: { x: 0, y: 140 }, visible: true },
    { id: 'divider2', type: 'divider', content: '-'.repeat(30), position: { x: 0, y: 160 }, visible: true },
    { id: 'item-header', type: 'text', content: 'Item      Qty   Harga   Subtotal', position: { x: 0, y: 180 }, visible: true },
    { id: 'item1', type: 'item', content: 'Paracetamol 500mg   2   15.000   30.000', position: { x: 0, y: 200 }, visible: true },
    { id: 'item2', type: 'item', content: 'Vitamin C 500mg     1   25.000   25.000', position: { x: 0, y: 220 }, visible: true },
    { id: 'divider3', type: 'divider', content: '-'.repeat(30), position: { x: 0, y: 240 }, visible: true },
    { id: 'subtotal', type: 'text', content: 'Subtotal: Rp 55.000', position: { x: 0, y: 260 }, visible: true },
    { id: 'tax', type: 'text', content: 'Pajak: Rp 5.500', position: { x: 0, y: 280 }, visible: true },
    { id: 'total', type: 'text', content: 'Total: Rp 60.500', position: { x: 0, y: 300 }, visible: true },
    { id: 'divider4', type: 'divider', content: '-'.repeat(30), position: { x: 0, y: 320 }, visible: true },
    { id: 'footer', type: 'footer', content: 'Terima kasih telah berbelanja', position: { x: 0, y: 340 }, visible: true },
  ]
};

const SettingsPage: NextPage = () => {
  const [activeTab, setActiveTab] = useState<string>('printer');
  const [isTestingPrinter, setIsTestingPrinter] = useState<boolean>(false);
  
  // State untuk preview logo
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  
  // State untuk file yang diupload
  const [logoFile, setLogoFile] = useState<File | null>(null);
  
  const [printerSettings, setPrinterSettings] = useState<PrinterSettings>(defaultPrinterSettings);
  const [receiptSettings, setReceiptSettings] = useState<ReceiptSettings>(defaultReceiptSettings);
  
  const { toast } = useToast();
  const { data: session } = useSession();

  // Dummy functions untuk PremiumHeader
  const [searchQuery, setSearchQuery] = useState('');
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    // Tidak perlu implementasi pencarian pada halaman pengaturan
  };
  
  const handleScanBarcode = () => {
    // Dummy function, tidak perlu implementasi pada halaman pengaturan
    toast({
      title: "Informasi",
      description: "Fitur scan barcode hanya tersedia di halaman Kasir",
    });
  };
  
  // Dummy products array untuk PremiumHeader
  const dummyProducts: any[] = [];

  // Load saved settings on component mount
  useEffect(() => {
    const loadSettings = () => {
      try {
        const savedPrinterSettings = localStorage.getItem('pos-printer-settings');
        const savedReceiptSettings = localStorage.getItem('pos-receipt-settings');
        
        if (savedPrinterSettings) {
          setPrinterSettings(JSON.parse(savedPrinterSettings));
        }
        
        if (savedReceiptSettings) {
          const parsedSettings = JSON.parse(savedReceiptSettings);
          setReceiptSettings(parsedSettings);
          
          // Set logo preview from saved settings
          if (parsedSettings.logoUrl) {
            setLogoPreview(parsedSettings.logoUrl);
          }
        }
      } catch (error) {
        console.error('Error loading settings:', error);
        toast({
          title: 'Kesalahan',
          description: 'Gagal memuat pengaturan tersimpan',
          variant: 'destructive',
        });
      }
    };
    
    loadSettings();
  }, [toast]);
  
  // Save printer settings
  const handleSavePrinterSettings = () => {
    try {
      localStorage.setItem('pos-printer-settings', JSON.stringify(printerSettings));
      toast({
        title: 'Sukses',
        description: 'Pengaturan printer berhasil disimpan',
        variant: 'default',
      });
    } catch (error) {
      console.error('Error saving printer settings:', error);
      toast({
        title: 'Kesalahan',
        description: 'Gagal menyimpan pengaturan printer',
        variant: 'destructive',
      });
    }
  };
  
  // Save receipt settings
  const handleSaveReceiptSettings = () => {
    try {
      // Save logo jika ada
      if (logoFile) {
        saveLogoToStorage();
      }
      
      localStorage.setItem('pos-receipt-settings', JSON.stringify(receiptSettings));
      toast({
        title: 'Sukses',
        description: 'Pengaturan struk berhasil disimpan',
        variant: 'default',
      });
    } catch (error) {
      console.error('Error saving receipt settings:', error);
      toast({
        title: 'Kesalahan',
        description: 'Gagal menyimpan pengaturan struk',
        variant: 'destructive',
      });
    }
  };
  
  // Update printer settings
  const updatePrinterSetting = (key: keyof PrinterSettings, value: any) => {
    setPrinterSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };
  
  // Update receipt settings
  const updateReceiptSetting = (key: keyof ReceiptSettings, value: any) => {
    setReceiptSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };
  
  // Test print
  const handleTestPrint = async () => {
    setIsTestingPrinter(true);
    
    try {
      // Simulate printer test
      await new Promise((resolve) => setTimeout(resolve, 2000));
      toast({
        title: 'Sukses',
        description: 'Pengujian printer berhasil',
        variant: 'default',
      });
    } catch (error) {
      console.error('Error testing printer:', error);
      toast({
        title: 'Kesalahan',
        description: 'Gagal menguji printer',
        variant: 'destructive',
      });
    } finally {
      setIsTestingPrinter(false);
    }
  };
  
  // Reset to default settings
  const handleResetPrinterSettings = () => {
    setPrinterSettings(defaultPrinterSettings);
    toast({
      title: 'Reset',
      description: 'Pengaturan printer dikembalikan ke default',
    });
  };
  
  const handleResetReceiptSettings = () => {
    setReceiptSettings(defaultReceiptSettings);
    toast({
      title: 'Reset',
      description: 'Pengaturan struk dikembalikan ke default',
    });
  };

  // Handle logo upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validasi tipe file (hanya gambar)
      if (!file.type.startsWith('image/')) {
        toast({
          title: 'Error',
          description: 'File harus berupa gambar (JPG, PNG, GIF)',
          variant: 'destructive',
        });
        return;
      }
      
      setLogoFile(file);
      
      // Buat URL preview
      const objectUrl = URL.createObjectURL(file);
      setLogoPreview(objectUrl);
      
      // Update receipt settings with temporary object URL
      updateReceiptSetting('logoUrl', objectUrl);
      updateReceiptSetting('showLogo', true);
    }
  };
  
  // Simpan logo ke folder publik (dalam aplikasi sebenarnya, ini akan menggunakan API upload)
  const saveLogoToStorage = () => {
    // Dalam aplikasi sebenarnya, implementasi akan menggunakan API upload
    // Untuk demo, kita hanya menyimpan path-nya
    if (logoFile) {
      // Gunakan logoPreview yang sudah ada untuk demo
      // Dalam implementasi sebenarnya, ini akan menyimpan file ke server dan mendapatkan URL
      
      toast({
        title: 'Upload Berhasil',
        description: 'Logo berhasil diupload dan akan ditampilkan di struk',
        variant: 'default',
      });
    }
  };

  // Fungsi untuk mengupdate posisi item struk
  const updateReceiptItemPosition = (id: string, position: { x: number, y: number }) => {
    setReceiptSettings(prev => {
      const updatedItems = prev.receiptItems?.map(item => 
        item.id === id ? { ...item, position } : item
      );
      
      return {
        ...prev,
        receiptItems: updatedItems
      };
    });
  };
  
  // Fungsi untuk toggle visibility item struk
  const toggleReceiptItemVisibility = (id: string) => {
    setReceiptSettings(prev => {
      const updatedItems = prev.receiptItems?.map(item => 
        item.id === id ? { ...item, visible: !item.visible } : item
      );
      
      return {
        ...prev,
        receiptItems: updatedItems
      };
    });
  };

  // Component untuk preview receipt dengan elemen yang bisa di-drag
  const ReceiptPreview: React.FC<{ 
    receiptSettings: ReceiptSettings; 
    onUpdateItemPosition: (id: string, position: { x: number, y: number }) => void;
    onToggleItemVisibility: (id: string) => void;
    onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    logoPreview: string | null;
    fullScreenMode?: boolean;
  }> = ({ receiptSettings, onUpdateItemPosition, onToggleItemVisibility, onLogoUpload, logoPreview, fullScreenMode = false }) => {
    // Ref untuk receipt container
    const receiptRef = useRef<HTMLDivElement>(null);
    const [zoom, setZoom] = useState<number>(100);
    const [selectedItem, setSelectedItem] = useState<string | null>(null);
    const [showGrid, setShowGrid] = useState<boolean>(true);
    const [isAddingNewItem, setIsAddingNewItem] = useState<boolean>(false);
    const [newItemType, setNewItemType] = useState<string>('text');
    const [newItemContent, setNewItemContent] = useState<string>('');
    
    // Hitung skala dan ukuran preview berdasarkan ukuran kertas
    const previewScale = 2 * (zoom / 100); // Faktor skala untuk preview dengan zoom
    const previewWidth = receiptSettings.paperWidth * previewScale;
    const previewHeight = receiptSettings.paperHeight * previewScale;
    
    // Handler untuk drag stop
    const handleDragStop = (id: string, e: any, data: { x: number, y: number }) => {
      onUpdateItemPosition(id, { x: data.x, y: data.y });
    };

    // Handler untuk menambahkan item baru
    const handleAddNewItem = () => {
      if (!newItemContent) return;
      
      const newItem: ReceiptItem = {
        id: `custom-${Date.now()}`,
        type: newItemType,
        content: newItemContent,
        position: { x: 10, y: 10 },
        visible: true
      };
      
      // Tambahkan item baru ke receiptSettings
      const updatedItems = [...(receiptSettings.receiptItems || []), newItem];
      // Perbarui state
      // Implementasi penambahan item baru ke dalam receiptSettings
      
      // Reset form
      setNewItemContent('');
      setIsAddingNewItem(false);
    };
    
    // Style untuk container receipt preview - disesuaikan untuk mode fullscreen jika diperlukan
    const receiptStyle = {
      width: `${previewWidth}px`,
      height: `${previewHeight}px`,
      backgroundColor: 'white',
      position: 'relative' as 'relative',
      overflow: 'hidden' as 'hidden',
      border: '1px solid #ddd',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      fontSize: `${receiptSettings.fontSize * previewScale}px`,
      fontFamily: 'monospace',
      lineHeight: '1.5',
      margin: '0 auto',
      backgroundImage: showGrid ? 'linear-gradient(#f0f0f0 1px, transparent 1px), linear-gradient(90deg, #f0f0f0 1px, transparent 1px)' : 'none',
      backgroundSize: showGrid ? '20px 20px' : 'auto',
      transition: 'transform 0.3s ease, width 0.3s ease, height 0.3s ease',
    };

    // Container style khusus untuk mode fullscreen
    const containerStyle = fullScreenMode ? {
      height: 'calc(100vh - 150px)',
      maxHeight: 'unset',
    } : {};
    
    // Function untuk menghasilkan konten berdasarkan tipe item
    const renderItemContent = (item: ReceiptItem) => {
      switch (item.type) {
        case 'logo':
          return receiptSettings.showLogo && (
            <div className="relative">
              <img 
                src={logoPreview || receiptSettings.logoUrl} 
                alt="Logo" 
                className="max-w-[120px] max-h-[80px] object-contain"
              />
              <div className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <label htmlFor="logo-upload" className="cursor-pointer">
                  <FaUpload className="text-red-500 hover:text-red-700" size={14} />
                </label>
                <input 
                  id="logo-upload" 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={onLogoUpload}
                />
              </div>
            </div>
          );
        case 'header':
          return (
            <h2 
              style={{ 
                fontSize: '16px', 
                fontWeight: receiptSettings.fontWeight as any, 
                margin: '5px 0',
                textAlign: receiptSettings.textAlign as any,
                width: '100%',
                fontFamily: receiptSettings.fontFamily,
              }}
            >
              {item.content}
            </h2>
          );
        case 'footer':
          return (
            <p 
              style={{ 
                fontSize: '12px', 
                fontStyle: 'italic', 
                margin: '5px 0',
                textAlign: receiptSettings.textAlign as any,
                width: '100%',
                fontFamily: receiptSettings.fontFamily,
                fontWeight: receiptSettings.fontWeight as any,
              }}
            >
              {item.content}
            </p>
          );
        case 'divider':
          return (
            <div 
              style={{ 
                borderBottom: '1px dashed #ccc', 
                width: '100%', 
                margin: '5px 0' 
              }}
            ></div>
          );
        case 'datetime':
          return receiptSettings.includeDateTime && (
            <p 
              style={{ 
                fontSize: '12px', 
                margin: '2px 0' 
              }}
            >
              {new Date().toLocaleString('id-ID')}
            </p>
          );
        case 'item':
          return (
            <p 
              style={{ 
                fontSize: '11px', 
                margin: '2px 0', 
                whiteSpace: 'pre' 
              }}
            >
              {item.content}
            </p>
          );
        case 'image':
          return (
            <img 
              src={item.content}
              alt="Custom Image"
              style={{
                maxWidth: '100px',
                maxHeight: '60px',
                objectFit: 'contain'
              }}
            />
          );
        default:
          return (
            <p 
              style={{ 
                fontSize: '12px', 
                margin: '2px 0',
                fontFamily: receiptSettings.fontFamily,
                fontWeight: receiptSettings.fontWeight as any,
                textAlign: receiptSettings.textAlign as any,
              }}
            >
              {item.content}
            </p>
          );
      }
    };
    
    return (
      <div className="flex flex-col space-y-4">
        <div className="bg-white rounded-md shadow-sm p-4 border border-red-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium">Editor Struk</h3>
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowGrid(!showGrid)}
                className="flex items-center"
              >
                <FaRuler className="mr-2" /> {showGrid ? 'Sembunyikan Grid' : 'Tampilkan Grid'}
              </Button>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={() => setZoom(Math.max(50, zoom - 10))}
                  disabled={zoom <= 50}
                >
                  <FaMinus />
                </Button>
                <span className="text-sm font-medium w-16 text-center">{zoom}%</span>
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={() => setZoom(Math.min(200, zoom + 10))}
                  disabled={zoom >= 200}
                >
                  <FaPlus />
                </Button>
              </div>
              
              {!fullScreenMode && (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="ml-2">
                      <FaExpand className="mr-2" /> Editor Layar Penuh
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-[95vw] w-[95vw] max-h-[90vh] h-[90vh]">
                    <DialogHeader>
                      <DialogTitle>Editor Struk - Mode Layar Penuh</DialogTitle>
                      <DialogDescription>
                        Edit dan atur posisi elemen struk dengan lebih leluasa
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="h-full overflow-hidden">
                      <ReceiptPreview 
                        receiptSettings={receiptSettings}
                        onUpdateItemPosition={onUpdateItemPosition}
                        onToggleItemVisibility={onToggleItemVisibility}
                        onLogoUpload={onLogoUpload}
                        logoPreview={logoPreview}
                        fullScreenMode={true}
                      />
                    </div>
                    
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="outline">
                          <FaCompress className="mr-2" /> Tutup Editor Layar Penuh
                        </Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
          
          {/* Canvas area */}
          <div className="flex-1 pl-4">
            <div 
              className="bg-gray-100 rounded-md p-6 overflow-auto relative" 
              style={{ 
                maxHeight: fullScreenMode ? 'calc(90vh - 180px)' : '600px',
                ...containerStyle
              }}
            >
              <div className={`${fullScreenMode ? 'min-h-[80vh]' : 'min-h-[600px]'} w-full flex justify-center items-start`}>
                <div 
                  ref={receiptRef} 
                  style={receiptStyle}
                  className="shadow-lg mx-auto"
                >
                  {receiptSettings.receiptItems?.map((item) => (
                    item.visible && (
                      <Draggable
                        key={item.id}
                        defaultPosition={item.position}
                        bounds="parent"
                        grid={showGrid ? [10, 10] : [1, 1]}
                        onStop={(e, data) => handleDragStop(item.id, e, data)}
                        onStart={() => setSelectedItem(item.id)}
                      >
                        <div 
                          style={{ 
                            position: 'absolute', 
                            cursor: 'move',
                            padding: '4px',
                            zIndex: selectedItem === item.id ? 1100 : 1000,
                            border: selectedItem === item.id ? '2px dashed #f97316' : '1px dashed transparent',
                            borderRadius: '2px',
                            userSelect: 'none',
                            minWidth: '20px',
                            minHeight: '10px',
                          }}
                          className="group hover:border-red-300 active:border-red-600 select-none transition-all duration-200"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedItem(item.id);
                          }}
                        >
                          {renderItemContent(item)}
                          
                          {/* Controls that appear on hover */}
                          {selectedItem === item.id && (
                            <div className="absolute -top-8 right-0 bg-white rounded-md shadow-sm border border-gray-200 flex items-center p-1 space-x-1">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-6 w-6" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleItemVisibility(item.id);
                                }}
                              >
                                {item.visible ? <FaEye size={12} /> : <FaEyeSlash size={12} />}
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-6 w-6 text-red-500 hover:text-red-700" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Handle delete item
                                }}
                              >
                                <FaTrash size={12} />
                              </Button>
                            </div>
                          )}
                        </div>
                      </Draggable>
                    )
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Modal untuk menambahkan item baru */}
          {isAddingNewItem && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
              <div className="bg-white rounded-lg p-6 w-96 shadow-xl">
                <h3 className="text-lg font-medium mb-4">
                  {newItemType === 'text' && 'Tambah Teks'}
                  {newItemType === 'divider' && 'Tambah Pembatas'}
                  {newItemType === 'image' && 'Tambah Gambar'}
                </h3>
                
                {newItemType === 'text' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="text-content">Konten Teks</Label>
                      <Textarea 
                        id="text-content" 
                        value={newItemContent}
                        onChange={(e) => setNewItemContent(e.target.value)}
                        rows={3}
                      />
                    </div>
                  </div>
                )}
                
                {newItemType === 'divider' && (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-500">
                      Pembatas akan ditampilkan sebagai garis putus-putus pada struk
                    </p>
                    <Input 
                      type="hidden" 
                      value={'-'.repeat(30)} 
                      onChange={() => setNewItemContent('-'.repeat(30))}
                    />
                  </div>
                )}
                
                {newItemType === 'image' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="image-url">URL Gambar</Label>
                      <Input 
                        id="image-url" 
                        placeholder="https://example.com/image.jpg" 
                        value={newItemContent}
                        onChange={(e) => setNewItemContent(e.target.value)}
                      />
                    </div>
                    <p className="text-xs text-gray-500">
                      Masukkan URL gambar yang akan ditampilkan pada struk
                    </p>
                  </div>
                )}
                
                <div className="flex justify-end mt-6 space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsAddingNewItem(false)}
                  >
                    Batal
                  </Button>
                  <Button 
                    className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                    size="sm"
                    onClick={handleAddNewItem}
                  >
                    Tambahkan
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Element Properties Panel */}
        <div className="bg-white rounded-md shadow-sm p-4 border border-red-100">
          <h3 className="text-md font-medium mb-3">Komponen Struk</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {receiptSettings.receiptItems?.map((item) => (
              <div 
                key={item.id} 
                className={`flex items-center p-2 rounded-md cursor-pointer ${selectedItem === item.id ? 'bg-red-50 border border-red-200' : 'hover:bg-gray-50'}`}
                onClick={() => setSelectedItem(item.id)}
              >
                <Checkbox 
                  id={`visible-${item.id}`} 
                  checked={item.visible}
                  onCheckedChange={() => onToggleItemVisibility(item.id)}
                  className="mr-2"
                />
                <Label htmlFor={`visible-${item.id}`} className="cursor-pointer text-sm">
                  {item.id.charAt(0).toUpperCase() + item.id.slice(1).replace(/-/g, ' ')}
                </Label>
              </div>
            ))}
          </div>
        </div>
        
        {/* Upload Logo Section */}
        <div className="bg-white rounded-md shadow-sm p-4 border border-red-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-md font-medium">Logo Struk</h3>
            <Switch 
              checked={receiptSettings.showLogo} 
              onCheckedChange={(checked) => {
                // updateReceiptSetting('showLogo', checked)
              }}
            />
          </div>
          
          {receiptSettings.showLogo && (
            <div className="flex items-center space-x-4">
              <div className="border border-gray-200 rounded-md p-4 flex flex-col items-center w-48 h-48 justify-center">
                {logoPreview ? (
                  <div className="mb-2">
                    <img 
                      src={logoPreview} 
                      alt="Logo Preview" 
                      className="max-h-32 object-contain mx-auto"
                    />
                  </div>
                ) : receiptSettings.logoUrl ? (
                  <div className="mb-2">
                    <img 
                      src={receiptSettings.logoUrl} 
                      alt="Logo" 
                      className="max-h-32 object-contain mx-auto"
                    />
                  </div>
                ) : (
                  <div className="h-32 w-full flex items-center justify-center bg-gray-100 mb-2">
                    <p className="text-gray-400">Tidak ada logo</p>
                  </div>
                )}
              </div>
              
              <div className="flex-1 space-y-4">
                <div>
                  <label className="block w-full">
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      onClick={() => document.getElementById('logoUpload')?.click()}
                    >
                      <FaUpload className="mr-2" /> Pilih Logo
                    </Button>
                    <input 
                      id="logoUpload" 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={onLogoUpload}
                    />
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    Ukuran gambar yang direkomendasikan: 200x100 piksel, format PNG/JPG
                  </p>
                </div>
                
                <div className="pt-2">
                  <p className="text-sm font-medium mb-1">Posisi Logo</p>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                    >
                      <FaAlignLeft className="mr-2" /> Kiri
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                    >
                      <FaAlignCenter className="mr-2" /> Tengah
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                    >
                      <FaAlignRight className="mr-2" /> Kanan
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex justify-end mt-4">
          <Button 
            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600" 
            onClick={() => {
              // handleSaveReceiptSettings
            }}
          >
            <FaSave className="mr-2" /> Simpan Pengaturan
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* POS Sidebar - Same as in Kasir */}
      <PremiumSidebar />
      
      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Main content header - Gunakan PremiumHeader seperti di halaman Kasir */}
        <PremiumHeader 
          onSearch={handleSearch}
          cartItemCount={0}
          onScanBarcode={handleScanBarcode}
          products={dummyProducts}
        />
        
        {/* Main content body */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-gray-800">Pengaturan POS</h2>
            </div>
            
            <Tabs defaultValue="printer" onValueChange={setActiveTab} className="w-full">
              <div className="flex justify-between items-center mb-4">
                <TabsList className="bg-gray-100">
                  <TabsTrigger 
                    value="printer" 
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                  >
                    <FaPrint className="mr-2" /> Pengaturan Printer
                  </TabsTrigger>
                  <TabsTrigger 
                    value="receipt" 
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                  >
                    <FaReceipt className="mr-2" /> Format Struk
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Printer Settings Tab */}
              <TabsContent value="printer">
                <div className="grid grid-cols-12 gap-6">
                  <Card className="border-red-100 col-span-12 lg:col-span-4">
                    <CardHeader>
                      <CardTitle>Pengaturan Printer</CardTitle>
                      <CardDescription>Konfigurasi printer thermal untuk struk kasir</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="printerName">Nama Printer</Label>
                          <Input 
                            id="printerName" 
                            placeholder="Masukkan nama printer" 
                            value={printerSettings.printerName}
                            onChange={(e) => updatePrinterSetting('printerName', e.target.value)}
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="printerType">Jenis Printer</Label>
                          <Select 
                            value={printerSettings.printerType} 
                            onValueChange={(value) => updatePrinterSetting('printerType', value)}
                          >
                            <SelectTrigger id="printerType" className="w-full">
                              <SelectValue placeholder="Pilih jenis printer" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="thermal">Thermal Printer</SelectItem>
                              <SelectItem value="inkjet">Inkjet Printer</SelectItem>
                              <SelectItem value="laser">Laser Printer</SelectItem>
                              <SelectItem value="dotmatrix">Dot Matrix Printer</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="connectionType">Metode Koneksi</Label>
                          <Select 
                            value={printerSettings.connectionType} 
                            onValueChange={(value) => updatePrinterSetting('connectionType', value)}
                          >
                            <SelectTrigger id="connectionType" className="w-full">
                              <SelectValue placeholder="Pilih metode koneksi" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="usb">USB</SelectItem>
                              <SelectItem value="bluetooth">Bluetooth</SelectItem>
                              <SelectItem value="network">Network/LAN</SelectItem>
                              <SelectItem value="serial">Serial Port</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        {printerSettings.connectionType === 'network' && (
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="ipAddress">Alamat IP</Label>
                              <Input 
                                id="ipAddress" 
                                placeholder="192.168.1.1" 
                                value={printerSettings.ipAddress}
                                onChange={(e) => updatePrinterSetting('ipAddress', e.target.value)}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="port">Port</Label>
                              <Input 
                                id="port" 
                                placeholder="9100" 
                                value={printerSettings.port}
                                onChange={(e) => updatePrinterSetting('port', e.target.value)}
                              />
                            </div>
                          </div>
                        )}
                        
                        <div className="space-y-2">
                          <Label htmlFor="driverName">Nama Driver (Opsional)</Label>
                          <Input 
                            id="driverName" 
                            placeholder="Nama driver printer" 
                            value={printerSettings.driverName || ''}
                            onChange={(e) => updatePrinterSetting('driverName', e.target.value)}
                          />
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                        <Button variant="outline" onClick={handleResetPrinterSettings}>
                          <FaWrench className="mr-2" /> Reset Default
                        </Button>
                        <div className="space-x-2">
                          <Button 
                            variant="outline" 
                            onClick={handleTestPrint}
                            disabled={isTestingPrinter}
                          >
                            {isTestingPrinter ? 'Testing...' : 'Test Print'}
                          </Button>
                          <Button 
                            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600" 
                            onClick={handleSavePrinterSettings}
                          >
                            <FaSave className="mr-2" /> Simpan
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Receipt Settings Tab */}
              <TabsContent value="receipt">
                <div className="grid grid-cols-12 gap-6">
                  <Card className="border-red-100 col-span-12 lg:col-span-9">
                    <CardHeader>
                      <CardTitle>Konten Struk</CardTitle>
                      <CardDescription>Customisasi elemen yang ditampilkan pada struk kasir</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ReceiptPreview 
                        receiptSettings={receiptSettings}
                        onUpdateItemPosition={updateReceiptItemPosition}
                        onToggleItemVisibility={toggleReceiptItemVisibility}
                        onLogoUpload={handleLogoUpload}
                        logoPreview={logoPreview}
                      />
                    </CardContent>
                  </Card>
                  
                  <Card className="border-red-100 col-span-12 lg:col-span-3">
                    <CardHeader>
                      <CardTitle>Pengaturan Dasar</CardTitle>
                      <CardDescription>Konfigurasi ukuran dan konten struk</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="paperSize">Ukuran Kertas</Label>
                        <Select 
                          value={receiptSettings.paperSize} 
                          onValueChange={(value) => updateReceiptSetting('paperSize', value)}
                        >
                          <SelectTrigger id="paperSize" className="w-full">
                            <SelectValue placeholder="Pilih ukuran kertas" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="58mm">58mm (Thermal Kecil)</SelectItem>
                            <SelectItem value="80mm">80mm (Thermal Standar)</SelectItem>
                            <SelectItem value="a4">A4</SelectItem>
                            <SelectItem value="letter">Letter</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="paperWidth">Lebar (mm)</Label>
                          <Input 
                            id="paperWidth" 
                            type="number" 
                            value={receiptSettings.paperWidth}
                            onChange={(e) => updateReceiptSetting('paperWidth', parseInt(e.target.value))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="paperHeight">Tinggi (mm)</Label>
                          <Input 
                            id="paperHeight" 
                            type="number" 
                            value={receiptSettings.paperHeight}
                            onChange={(e) => updateReceiptSetting('paperHeight', parseInt(e.target.value))}
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="storeAddress">Alamat Apotek</Label>
                        <Textarea 
                          id="storeAddress" 
                          placeholder="Masukkan alamat apotek" 
                          value={receiptSettings.storeAddress}
                          onChange={(e) => updateReceiptSetting('storeAddress', e.target.value)}
                          rows={2}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="fontFamily">Jenis Font</Label>
                        <Select 
                          value={receiptSettings.fontFamily} 
                          onValueChange={(value) => updateReceiptSetting('fontFamily', value)}
                        >
                          <SelectTrigger id="fontFamily" className="w-full">
                            <SelectValue placeholder="Pilih jenis font" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="monospace">Monospace</SelectItem>
                            <SelectItem value="serif">Serif</SelectItem>
                            <SelectItem value="sans-serif">Sans-Serif</SelectItem>
                            <SelectItem value="courier">Courier</SelectItem>
                            <SelectItem value="arial">Arial</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="fontSize">Ukuran Font (pt)</Label>
                        <div className="flex items-center space-x-2">
                          <Slider 
                            defaultValue={[receiptSettings.fontSize]} 
                            min={8} 
                            max={16} 
                            step={1}
                            className="flex-1"
                            onValueChange={(value) => updateReceiptSetting('fontSize', value[0])}
                          />
                          <Input 
                            id="fontSize" 
                            type="number" 
                            value={receiptSettings.fontSize}
                            onChange={(e) => updateReceiptSetting('fontSize', parseInt(e.target.value))}
                            className="w-16"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="fontWeight">Ketebalan Font</Label>
                        <Select 
                          value={receiptSettings.fontWeight} 
                          onValueChange={(value) => updateReceiptSetting('fontWeight', value)}
                        >
                          <SelectTrigger id="fontWeight" className="w-full">
                            <SelectValue placeholder="Pilih ketebalan font" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="normal">Normal</SelectItem>
                            <SelectItem value="bold">Bold</SelectItem>
                            <SelectItem value="lighter">Lighter</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="textAlign">Perataan Teks</Label>
                        <div className="flex justify-between">
                          <Button 
                            type="button" 
                            variant={receiptSettings.textAlign === 'left' ? 'default' : 'outline'} 
                            className={`flex-1 ${receiptSettings.textAlign === 'left' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : ''}`}
                            onClick={() => updateReceiptSetting('textAlign', 'left')}
                          >
                            <FaAlignLeft />
                          </Button>
                          <Button 
                            type="button" 
                            variant={receiptSettings.textAlign === 'center' ? 'default' : 'outline'} 
                            className={`flex-1 ${receiptSettings.textAlign === 'center' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : ''}`}
                            onClick={() => updateReceiptSetting('textAlign', 'center')}
                          >
                            <FaAlignCenter />
                          </Button>
                          <Button 
                            type="button" 
                            variant={receiptSettings.textAlign === 'right' ? 'default' : 'outline'} 
                            className={`flex-1 ${receiptSettings.textAlign === 'right' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : ''}`}
                            onClick={() => updateReceiptSetting('textAlign', 'right')}
                          >
                            <FaAlignRight />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="headerText">Teks Header</Label>
                        <Input 
                          id="headerText" 
                          placeholder="Nama Toko/Apotek" 
                          value={receiptSettings.headerText}
                          onChange={(e) => updateReceiptSetting('headerText', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="footerText">Teks Footer</Label>
                        <Input 
                          id="footerText" 
                          placeholder="Pesan terima kasih" 
                          value={receiptSettings.footerText}
                          onChange={(e) => updateReceiptSetting('footerText', e.target.value)}
                        />
                      </div>
                      
                      <div className="pt-4 border-t border-gray-200">
                        <Button 
                          className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600" 
                          onClick={handleSaveReceiptSettings}
                        >
                          <FaSave className="mr-2" /> Simpan Pengaturan
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

// Export the settings page directly without wrapping
export default dynamic(() => Promise.resolve(SettingsPage), {
  ssr: false
});
