import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from '@/components/ui/card';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import { 
  FaCog, 
  FaPrint, 
  FaFileInvoice, 
  FaWrench, 
  FaSave, 
  FaPaperPlane,
  FaHome,
  FaBarcode,
  FaShoppingCart,
  FaReceipt,
  FaPercentage,
  FaBoxes,
  FaUsers,
  FaChartLine,
  FaBars,
  FaChevronRight,
  FaUserClock,
  FaUserCircle,
  FaClock
} from 'react-icons/fa';

interface PrinterSettings {
  printerName: string;
  printerType: 'thermal' | 'inkjet' | 'laser' | 'dotmatrix';
  connectionType: 'usb' | 'bluetooth' | 'network' | 'serial';
  ipAddress?: string;
  port?: string;
  driverName?: string;
}

interface ReceiptSettings {
  paperSize: '58mm' | '80mm' | 'a4' | 'letter';
  paperWidth: number;
  paperHeight: number;
  fontSize: number;
  headerText: string;
  footerText: string;
  showLogo: boolean;
  showBarcode: boolean;
  showTimestamp: boolean;
  showCashierName: boolean;
  showCustomerInfo: boolean;
  showTaxDetails: boolean;
  additionalText: string;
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
  showBarcode: true,
  showTimestamp: true,
  showCashierName: true,
  showCustomerInfo: true,
  showTaxDetails: true,
  additionalText: '',
};

const SettingsPage: NextPage = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<string>('printer');
  const [isTestingPrinter, setIsTestingPrinter] = useState<boolean>(false);
  const [printerSettings, setPrinterSettings] = useState<PrinterSettings>(defaultPrinterSettings);
  const [receiptSettings, setReceiptSettings] = useState<ReceiptSettings>(defaultReceiptSettings);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  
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
          setReceiptSettings(JSON.parse(savedReceiptSettings));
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
  
  // Toggle sidebar
  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="flex h-screen max-h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <div className={`bg-gradient-to-b from-red-700 to-red-900 text-white flex flex-col h-full transition-all duration-300 ${isSidebarCollapsed ? 'w-16' : 'w-60'}`}>
        <div className="p-3 border-b border-red-800 flex items-center justify-between h-14">
          <button className="text-white p-1 rounded hover:bg-red-800 w-full flex justify-center" onClick={toggleSidebar}>
            <FaChevronRight size={16} className={isSidebarCollapsed ? '' : 'transform rotate-180'} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto hide-scrollbar">
          <nav className="mt-2">
            <Link href="/pos" className="flex items-center px-3 py-2.5 text-red-100 hover:bg-red-800 hover:text-white justify-center">
              <span className="text-xl"><FaHome /></span>
              {!isSidebarCollapsed && <span className="ml-3 text-sm">Dashboard</span>}
            </Link>
            <Link href="/pos/kasir" className="flex items-center px-3 py-2.5 text-red-100 hover:bg-red-800 hover:text-white justify-center">
              <span className="text-xl"><FaShoppingCart /></span>
              {!isSidebarCollapsed && <span className="ml-3 text-sm">Kasir</span>}
            </Link>
            <Link href="/pos/transaksi" className="flex items-center px-3 py-2.5 text-red-100 hover:bg-red-800 hover:text-white justify-center">
              <span className="text-xl"><FaReceipt /></span>
              {!isSidebarCollapsed && <span className="ml-3 text-sm">Transaksi</span>}
            </Link>
            <Link href="/pos/discounts" className="flex items-center px-3 py-2.5 text-red-100 hover:bg-red-800 hover:text-white justify-center">
              <span className="text-xl"><FaPercentage /></span>
              {!isSidebarCollapsed && <span className="ml-3 text-sm">Diskon</span>}
            </Link>
            <Link href="/inventory/products" className="flex items-center px-3 py-2.5 text-red-100 hover:bg-red-800 hover:text-white justify-center">
              <span className="text-xl"><FaBoxes /></span>
              {!isSidebarCollapsed && <span className="ml-3 text-sm">Produk</span>}
            </Link>
            <Link href="/customers" className="flex items-center px-3 py-2.5 text-red-100 hover:bg-red-800 hover:text-white justify-center">
              <span className="text-xl"><FaUsers /></span>
              {!isSidebarCollapsed && <span className="ml-3 text-sm">Pelanggan</span>}
            </Link>
            <Link href="/pos/reports" className="flex items-center px-3 py-2.5 text-red-100 hover:bg-red-800 hover:text-white justify-center">
              <span className="text-xl"><FaChartLine /></span>
              {!isSidebarCollapsed && <span className="ml-3 text-sm">Laporan</span>}
            </Link>
            <Link href="/pos/settings" className="flex items-center px-3 py-2.5 bg-red-800 text-white justify-center">
              <span className="text-xl"><FaCog /></span>
              {!isSidebarCollapsed && <span className="ml-3 text-sm">Pengaturan</span>}
            </Link>
          </nav>
        </div>
        
        <div className="p-3 border-t border-red-800 flex items-center justify-center">
          <div className="text-xs text-red-200">©</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 z-10">
          <div className="px-4 sm:px-6">
            <div className="flex justify-between items-center py-2">
              <div className="flex items-center space-x-3">
                <button 
                  onClick={toggleSidebar} 
                  className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-md"
                >
                  <FaBars size={16} />
                </button>
                <Link href="/dashboard" className="flex items-center">
                  <FaHome className="h-5 w-5 text-red-500" />
                  <span className="ml-2 text-sm font-medium text-gray-700">Dashboard</span>
                </Link>
                <div className="h-5 border-r border-gray-300" />
                <h1 className="text-lg font-bold text-gray-900">Point of Sale</h1>
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Real-time clock */}
                <div className="flex items-center mr-4">
                  <div className="p-2 bg-red-50 rounded-lg mr-3">
                    <FaClock className="text-red-500" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-gray-800">{new Date().toLocaleTimeString('id-ID')}</p>
                    <p className="text-sm text-gray-500">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>

                {/* Barcode Button */}
                <Link href="/pos/kasir" className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg hover:from-red-700 hover:to-orange-600 transition-colors shadow-sm">
                  <FaBarcode size={14} />
                  <span className="text-xs font-medium">Scan Barcode</span>
                </Link>

                {/* Settings active */}
                <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg shadow-sm">
                  <FaCog size={14} />
                  <span className="text-xs font-medium">Pengaturan Struk</span>
                </div>

                {/* Shift button */}
                <button className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg hover:from-red-700 hover:to-orange-600 transition-colors shadow-sm">
                  <FaUserClock size={14} />
                  <span className="text-xs font-medium">Buka Shift</span>
                </button>

                <div className="ml-3 flex items-center">
                  <div className="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center mr-2">
                    <FaUserCircle className="text-red-500" size={14} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-800">Kasir</p>
                    <p className="text-[10px] text-gray-500">Online</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="container mx-auto max-w-5xl">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Pengaturan Struk & Printer</h2>
              <p className="text-gray-600 text-sm">Konfigurasi printer dan tampilan struk untuk Point of Sale</p>
            </div>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="printer" className="data-[state=active]:bg-gradient-to-r from-red-600 to-orange-500 data-[state=active]:text-white">
                  <FaPrint className="mr-2" /> Pengaturan Printer
                </TabsTrigger>
                <TabsTrigger value="receipt" className="data-[state=active]:bg-gradient-to-r from-red-600 to-orange-500 data-[state=active]:text-white">
                  <FaFileInvoice className="mr-2" /> Format Struk
                </TabsTrigger>
              </TabsList>
              
              {/* Printer Settings Tab */}
              <TabsContent value="printer" className="mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Printer Configuration */}
                  <Card>
                    <CardHeader className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                      <CardTitle className="flex items-center">
                        <FaPrint className="mr-2" /> Konfigurasi Printer
                      </CardTitle>
                      <CardDescription className="text-white/80">
                        Pilih dan konfigurasi printer yang digunakan
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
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
                  
                  {/* Advanced Settings */}
                  <Card>
                    <CardHeader className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                      <CardTitle className="flex items-center">
                        <FaWrench className="mr-2" /> Pengaturan Lanjutan
                      </CardTitle>
                      <CardDescription className="text-white/80">
                        Konfigurasi lanjutan untuk printer
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <p className="text-sm text-gray-600">
                          Pengaturan lanjutan memungkinkan kontrol yang lebih detail terhadap printer dan proses pencetakan.
                        </p>
                        
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="autoDetect" className="cursor-pointer">
                              Auto-detect printer
                            </Label>
                            <Switch id="autoDetect" />
                          </div>
                          <p className="text-xs text-gray-500">Deteksi otomatis printer yang terhubung</p>
                        </div>
                        
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="cashDrawer" className="cursor-pointer">
                              Cash drawer activation
                            </Label>
                            <Switch id="cashDrawer" />
                          </div>
                          <p className="text-xs text-gray-500">Buka cash drawer otomatis setelah transaksi</p>
                        </div>
                        
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="printPreview" className="cursor-pointer">
                              Print preview
                            </Label>
                            <Switch id="printPreview" />
                          </div>
                          <p className="text-xs text-gray-500">Tampilkan preview sebelum print</p>
                        </div>
                        
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="savePDF" className="cursor-pointer">
                              Simpan salinan sebagai PDF
                            </Label>
                            <Switch id="savePDF" />
                          </div>
                          <p className="text-xs text-gray-500">Simpan salinan struk sebagai file PDF</p>
                        </div>
                      </div>
                      
                      <div className="flex justify-end mt-6 pt-4 border-t border-gray-200">
                        <Button 
                          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600" 
                          onClick={handleSavePrinterSettings}
                        >
                          <FaSave className="mr-2" /> Simpan Pengaturan
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              {/* Receipt Format Tab */}
              <TabsContent value="receipt" className="mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Receipt Settings */}
                  <Card>
                    <CardHeader className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                      <CardTitle className="flex items-center">
                        <FaFileInvoice className="mr-2" /> Format Struk
                      </CardTitle>
                      <CardDescription className="text-white/80">
                        Kustomisasi tampilan dan konten struk
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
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
                          <Label htmlFor="fontSize">Ukuran Font (pt)</Label>
                          <Input 
                            id="fontSize" 
                            type="number" 
                            value={receiptSettings.fontSize}
                            onChange={(e) => updateReceiptSetting('fontSize', parseInt(e.target.value))}
                          />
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
                      </div>
                      
                      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                        <Button variant="outline" onClick={handleResetReceiptSettings}>
                          <FaWrench className="mr-2" /> Reset Default
                        </Button>
                        <Button 
                          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600" 
                          onClick={handleSaveReceiptSettings}
                        >
                          <FaSave className="mr-2" /> Simpan
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Receipt Content */}
                  <Card>
                    <CardHeader className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                      <CardTitle className="flex items-center">
                        <FaReceipt className="mr-2" /> Konten Struk
                      </CardTitle>
                      <CardDescription className="text-white/80">
                        Pilih informasi yang ditampilkan pada struk
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="showLogo" 
                            checked={receiptSettings.showLogo}
                            onCheckedChange={(checked) => updateReceiptSetting('showLogo', checked)}
                          />
                          <Label htmlFor="showLogo" className="cursor-pointer">Tampilkan Logo</Label>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="showBarcode" 
                            checked={receiptSettings.showBarcode}
                            onCheckedChange={(checked) => updateReceiptSetting('showBarcode', checked)}
                          />
                          <Label htmlFor="showBarcode" className="cursor-pointer">Tampilkan Barcode/QR</Label>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="showTimestamp" 
                            checked={receiptSettings.showTimestamp}
                            onCheckedChange={(checked) => updateReceiptSetting('showTimestamp', checked)}
                          />
                          <Label htmlFor="showTimestamp" className="cursor-pointer">Tampilkan Waktu Transaksi</Label>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="showCashierName" 
                            checked={receiptSettings.showCashierName}
                            onCheckedChange={(checked) => updateReceiptSetting('showCashierName', checked)}
                          />
                          <Label htmlFor="showCashierName" className="cursor-pointer">Tampilkan Nama Kasir</Label>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="showCustomerInfo" 
                            checked={receiptSettings.showCustomerInfo}
                            onCheckedChange={(checked) => updateReceiptSetting('showCustomerInfo', checked)}
                          />
                          <Label htmlFor="showCustomerInfo" className="cursor-pointer">Tampilkan Info Pelanggan</Label>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="showTaxDetails" 
                            checked={receiptSettings.showTaxDetails}
                            onCheckedChange={(checked) => updateReceiptSetting('showTaxDetails', checked)}
                          />
                          <Label htmlFor="showTaxDetails" className="cursor-pointer">Tampilkan Detail Pajak</Label>
                        </div>
                        
                        <div className="space-y-2 pt-2">
                          <Label htmlFor="additionalText">Teks Tambahan</Label>
                          <Input 
                            id="additionalText" 
                            placeholder="Informasi tambahan" 
                            value={receiptSettings.additionalText}
                            onChange={(e) => updateReceiptSetting('additionalText', e.target.value)}
                          />
                        </div>
                      </div>
                      
                      <div className="flex justify-end mt-6 pt-4 border-t border-gray-200">
                        <Button 
                          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600" 
                          onClick={handleSaveReceiptSettings}
                        >
                          <FaSave className="mr-2" /> Simpan
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Receipt Preview */}
                  <Card className="md:col-span-2">
                    <CardHeader className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                      <CardTitle className="flex items-center">
                        <FaPaperPlane className="mr-2" /> Preview Struk
                      </CardTitle>
                      <CardDescription className="text-white/80">
                        Lihat tampilan struk dengan pengaturan saat ini
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="bg-white border rounded-md p-6 mb-4 mx-auto" style={{ maxWidth: `${receiptSettings.paperWidth}mm` }}>
                        <div className="text-center space-y-2">
                          {receiptSettings.showLogo && (
                            <div className="mx-auto bg-gray-200 rounded-full w-12 h-12 flex items-center justify-center mb-3">
                              <span className="text-lg font-bold">FA</span>
                            </div>
                          )}
                          
                          <h3 className="font-bold text-lg">{receiptSettings.headerText}</h3>
                          <p className="text-xs">Jl. Farmasi No. 123, Jakarta</p>
                          <p className="text-xs">Telp: (021) 555-1234</p>
                          
                          <Separator className="my-3" />
                          
                          {receiptSettings.showTimestamp && (
                            <div className="flex text-xs justify-between">
                              <span>Tanggal:</span>
                              <span>{new Date().toLocaleDateString('id-ID')}</span>
                            </div>
                          )}
                          
                          {receiptSettings.showTimestamp && (
                            <div className="flex text-xs justify-between">
                              <span>Waktu:</span>
                              <span>{new Date().toLocaleTimeString('id-ID')}</span>
                            </div>
                          )}
                          
                          {receiptSettings.showCashierName && (
                            <div className="flex text-xs justify-between">
                              <span>Kasir:</span>
                              <span>Kasir Demo</span>
                            </div>
                          )}
                          
                          <Separator className="my-3" />
                          
                          <p className="font-bold text-xs">STRUK PEMBELIAN</p>
                          
                          <div className="space-y-1 mt-2">
                            <div className="flex text-xs justify-between">
                              <span>Paracetamol 500mg</span>
                              <span>Rp15.000</span>
                            </div>
                            <div className="text-xs text-right">3 x Rp5.000</div>
                            
                            <div className="flex text-xs justify-between">
                              <span>Vitamin C 1000mg</span>
                              <span>Rp25.000</span>
                            </div>
                            <div className="text-xs text-right">1 x Rp25.000</div>
                          </div>
                          
                          <Separator className="my-3" />
                          
                          <div className="flex text-xs justify-between font-bold">
                            <span>Total:</span>
                            <span>Rp40.000</span>
                          </div>
                          
                          <div className="flex text-xs justify-between mt-1">
                            <span>Tunai:</span>
                            <span>Rp50.000</span>
                          </div>
                          
                          <div className="flex text-xs justify-between">
                            <span>Kembali:</span>
                            <span>Rp10.000</span>
                          </div>
                          
                          {receiptSettings.showTaxDetails && (
                            <div className="text-xs mt-2">
                              <div className="flex justify-between">
                                <span>PPN (11%):</span>
                                <span>Rp4.400</span>
                              </div>
                            </div>
                          )}
                          
                          <Separator className="my-3" />
                          
                          <p className="text-xs">{receiptSettings.footerText}</p>
                          
                          {receiptSettings.additionalText && (
                            <p className="text-xs mt-1">{receiptSettings.additionalText}</p>
                          )}
                          
                          {receiptSettings.showBarcode && (
                            <div className="mt-3 mx-auto bg-gray-200 h-10 w-32"></div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex justify-center mt-4">
                        <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                          <FaPrint className="mr-2" /> Print Test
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
