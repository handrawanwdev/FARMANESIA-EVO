import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import { useToast } from '@/components/ui/use-toast';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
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
  SelectGroup, 
  SelectItem, 
  SelectLabel, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { 
  Printer, 
  Settings, 
  Save, 
  RotateCw, 
  Check, 
  Trash2, 
  PlayCircle, 
  WifiOff, 
  Wifi, 
  AlertCircle 
} from 'lucide-react';
import { useRouter } from 'next/router';
import { thermalPrinterService, PrinterDevice } from '@/services/pos/thermal-printer-service';
import { useReceiptSettings } from '@/hooks/use-receipt-settings';

interface PrinterConfig {
  defaultPrinterId: string;
  autoConnect: boolean;
  defaultPaperWidth: number;
  saveLastPrinter: boolean;
  offlineMode: boolean;
  characterEncoding: string;
  printTestOnConnect: boolean;
  automaticCut: boolean;
  openCashDrawer: boolean;
}

const PrinterSettingsPage: NextPage = () => {
  // State for printer list
  const [availablePrinters, setAvailablePrinters] = useState<PrinterDevice[]>([]);
  const [selectedPrinter, setSelectedPrinter] = useState<PrinterDevice | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  
  // State for printer configuration
  const [printerConfig, setPrinterConfig] = useState<PrinterConfig>({
    defaultPrinterId: '',
    autoConnect: true,
    defaultPaperWidth: 80,
    saveLastPrinter: true,
    offlineMode: false,
    characterEncoding: 'cp437',
    printTestOnConnect: true,
    automaticCut: true,
    openCashDrawer: false,
  });
  
  const { receiptSettings, updateReceiptSettings } = useReceiptSettings();
  const { toast } = useToast();
  const router = useRouter();
  
  // Load saved printer settings
  useEffect(() => {
    // Load printers from localStorage or context
    const loadSavedSettings = () => {
      try {
        // Get saved printer config
        const savedConfig = localStorage.getItem('printerConfig');
        if (savedConfig) {
          const parsedConfig = JSON.parse(savedConfig);
          setPrinterConfig(prev => ({ ...prev, ...parsedConfig }));
        }
        
        // Check for saved printer
        const savedPrinterInfo = localStorage.getItem('selectedPrinter');
        if (savedPrinterInfo) {
          const savedPrinter = JSON.parse(savedPrinterInfo);
          setSelectedPrinter(savedPrinter);
        }
        
        // Load initial printer list
        refreshPrinterList();
      } catch (error) {
        console.error('Error loading saved printer settings:', error);
      }
    };
    
    loadSavedSettings();
  }, []);
  
  // Scan for available printers
  const refreshPrinterList = async () => {
    setIsScanning(true);
    try {
      const printers = await thermalPrinterService.getAvailablePrinters();
      setAvailablePrinters(printers);
      
      // Check if our selected printer is still in the list
      if (selectedPrinter) {
        const stillAvailable = printers.find(p => p.deviceId === selectedPrinter.deviceId);
        if (!stillAvailable) {
          setSelectedPrinter(null);
        }
      }
    } catch (error) {
      console.error('Error scanning for printers:', error);
      toast({
        title: 'Error Scanning',
        description: 'Failed to scan for available printers. Please check browser permissions.',
        variant: 'destructive',
      });
    } finally {
      setIsScanning(false);
    }
  };
  
  // Connect to selected printer
  const handleConnectPrinter = async (printer: PrinterDevice) => {
    setIsConnecting(true);
    try {
      const success = await thermalPrinterService.selectPrinter(printer);
      if (success) {
        setSelectedPrinter(printer);
        setPrinterConfig(prev => ({
          ...prev,
          defaultPrinterId: printer.deviceId
        }));
        
        toast({
          title: 'Printer Connected',
          description: `Successfully connected to ${printer.name}`,
          variant: 'default',
        });
        
        // Run test print if enabled
        if (printerConfig.printTestOnConnect) {
          await handleTestPrint();
        }
      } else {
        throw new Error('Failed to connect to printer');
      }
    } catch (error) {
      console.error('Error connecting to printer:', error);
      toast({
        title: 'Connection Failed',
        description: 'Could not connect to the selected printer.',
        variant: 'destructive',
      });
    } finally {
      setIsConnecting(false);
    }
  };
  
  // Test printer with sample receipt
  const handleTestPrint = async () => {
    if (!selectedPrinter) {
      toast({
        title: 'No Printer Selected',
        description: 'Please select and connect to a printer first.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsPrinting(true);
    try {
      const testReceipt = {
        storeName: receiptSettings.headerText || 'FARMANESIA PHARMACY',
        storeAddress: receiptSettings.storeAddress || 'Jl. Kesehatan No. 123, Jakarta',
        receiptTitle: 'TEST RECEIPT',
        receiptNumber: 'TST-' + new Date().getTime().toString().slice(-6),
        date: new Date().toLocaleString('id-ID'),
        cashier: 'Admin',
        items: [
          { name: 'Test Item 1', quantity: 1, price: 10000, subtotal: 10000 },
          { name: 'Test Item 2', quantity: 2, price: 15000, subtotal: 30000 }
        ],
        subtotal: 40000,
        discountAmount: 5000,
        taxAmount: 0,
        total: 35000,
        paymentMethod: 'Test',
        amountPaid: 50000,
        change: 15000,
        footerText: receiptSettings.footerText || 'Thank you for testing!'
      };
      
      const result = await thermalPrinterService.printReceipt(testReceipt);
      
      if (result) {
        toast({
          title: 'Test Print Successful',
          description: 'The test receipt was sent to the printer.',
          variant: 'default',
        });
      } else {
        throw new Error('Print operation failed');
      }
    } catch (error) {
      console.error('Error during test print:', error);
      toast({
        title: 'Test Print Failed',
        description: 'There was an error sending the test receipt to the printer.',
        variant: 'destructive',
      });
    } finally {
      setIsPrinting(false);
    }
  };
  
  // Save printer configuration
  const saveConfiguration = () => {
    try {
      // Save to localStorage
      localStorage.setItem('printerConfig', JSON.stringify(printerConfig));
      
      // Update receipt settings related to printer
      updateReceiptSettings({
        ...receiptSettings,
        paperWidth: printerConfig.defaultPaperWidth
      });
      
      toast({
        title: 'Settings Saved',
        description: 'Printer configuration has been saved successfully.',
        variant: 'default',
      });
    } catch (error) {
      console.error('Error saving printer configuration:', error);
      toast({
        title: 'Save Failed',
        description: 'Could not save printer configuration.',
        variant: 'destructive',
      });
    }
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Printer Settings</h1>
        <p className="text-gray-500">Configure and manage thermal printers for POS system</p>
      </div>
      
      <Tabs defaultValue="printers">
        <TabsList className="mb-6">
          <TabsTrigger value="printers">Available Printers</TabsTrigger>
          <TabsTrigger value="settings">Configuration</TabsTrigger>
          <TabsTrigger value="testing">Testing & Diagnostics</TabsTrigger>
        </TabsList>
        
        {/* Available Printers Tab */}
        <TabsContent value="printers">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Printer className="mr-2 h-6 w-6" /> 
                Available Printers
              </CardTitle>
              <CardDescription>
                Connect to thermal printers detected by your system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex justify-between items-center">
                <Button 
                  onClick={refreshPrinterList} 
                  disabled={isScanning}
                  variant="outline"
                >
                  {isScanning ? (
                    <>
                      <RotateCw className="mr-2 h-4 w-4 animate-spin" />
                      Scanning...
                    </>
                  ) : (
                    <>
                      <RotateCw className="mr-2 h-4 w-4" />
                      Refresh List
                    </>
                  )}
                </Button>
                <div className="text-sm text-gray-500">
                  {availablePrinters.length} printers found
                </div>
              </div>
              
              {availablePrinters.length === 0 && !isScanning ? (
                <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                  <Printer className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-700 mb-1">No printers detected</h3>
                  <p className="text-gray-500 text-center mb-4">
                    Ensure your thermal printer is connected and powered on.
                  </p>
                  <Button onClick={refreshPrinterList} variant="outline">
                    Scan for Printers
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {availablePrinters.map((printer) => (
                    <div 
                      key={printer.deviceId}
                      className={`flex items-center justify-between p-4 border rounded-lg ${
                        selectedPrinter?.deviceId === printer.deviceId 
                          ? 'bg-orange-50 border-orange-300' 
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center">
                        <Printer className={`h-5 w-5 mr-3 ${printer.connected ? 'text-green-500' : 'text-gray-400'}`} />
                        <div>
                          <div className="font-medium">{printer.name || 'Unknown Printer'}</div>
                          <div className="text-sm text-gray-500">
                            {printer.type} • 
                            {printer.connected ? (
                              <span className="text-green-600 ml-1">Connected</span>
                            ) : (
                              <span className="text-gray-500 ml-1">Not connected</span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <Button
                        onClick={() => handleConnectPrinter(printer)}
                        variant={selectedPrinter?.deviceId === printer.deviceId ? "outline" : "default"}
                        disabled={isConnecting}
                        className={selectedPrinter?.deviceId === printer.deviceId 
                          ? "bg-white text-green-600 border-green-300" 
                          : "bg-gradient-to-r from-red-600 to-orange-500 text-white"}
                        size="sm"
                      >
                        {isConnecting && selectedPrinter?.deviceId === printer.deviceId ? (
                          <RotateCw className="mr-2 h-3 w-3 animate-spin" />
                        ) : selectedPrinter?.deviceId === printer.deviceId ? (
                          <Check className="mr-2 h-3 w-3" />
                        ) : null}
                        
                        {selectedPrinter?.deviceId === printer.deviceId 
                          ? 'Connected' 
                          : 'Connect'}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Configuration Tab */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="mr-2 h-6 w-6" /> 
                Printer Configuration
              </CardTitle>
              <CardDescription>
                Configure default printer settings and behavior
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="autoConnect" className="flex-1">Auto-connect at startup</Label>
                    <Switch 
                      id="autoConnect"
                      checked={printerConfig.autoConnect}
                      onCheckedChange={(checked) => {
                        setPrinterConfig(prev => ({...prev, autoConnect: checked}));
                      }}
                    />
                  </div>
                  <p className="text-sm text-gray-500">
                    Automatically connect to the default printer when the app starts
                  </p>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="saveLastPrinter" className="flex-1">Remember last used printer</Label>
                    <Switch 
                      id="saveLastPrinter"
                      checked={printerConfig.saveLastPrinter}
                      onCheckedChange={(checked) => {
                        setPrinterConfig(prev => ({...prev, saveLastPrinter: checked}));
                      }}
                    />
                  </div>
                  <p className="text-sm text-gray-500">
                    Save the last connected printer for future sessions
                  </p>
                </div>
                
                <div className="space-y-1">
                  <Label htmlFor="paperWidth">Paper Width</Label>
                  <Select 
                    value={printerConfig.defaultPaperWidth.toString()}
                    onValueChange={(value) => {
                      setPrinterConfig(prev => ({...prev, defaultPaperWidth: parseInt(value)}));
                    }}
                  >
                    <SelectTrigger id="paperWidth">
                      <SelectValue placeholder="Select paper width" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Printer Paper Width</SelectLabel>
                        <SelectItem value="58">58mm Printer</SelectItem>
                        <SelectItem value="80">80mm Printer</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-gray-500">
                    Standard width for your thermal printer paper
                  </p>
                </div>
                
                <div className="space-y-1">
                  <Label htmlFor="characterEncoding">Character Encoding</Label>
                  <Select 
                    value={printerConfig.characterEncoding}
                    onValueChange={(value) => {
                      setPrinterConfig(prev => ({...prev, characterEncoding: value}));
                    }}
                  >
                    <SelectTrigger id="characterEncoding">
                      <SelectValue placeholder="Select encoding" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Character Encoding</SelectLabel>
                        <SelectItem value="cp437">CP437 (US/Western Europe)</SelectItem>
                        <SelectItem value="cp850">CP850 (Multilingual)</SelectItem>
                        <SelectItem value="cp852">CP852 (Central European)</SelectItem>
                        <SelectItem value="cp860">CP860 (Portuguese)</SelectItem>
                        <SelectItem value="cp866">CP866 (Cyrillic/Russian)</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-gray-500">
                    Character encoding for your language/region
                  </p>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="automaticCut" className="flex-1">Automatic paper cut</Label>
                    <Switch 
                      id="automaticCut"
                      checked={printerConfig.automaticCut}
                      onCheckedChange={(checked) => {
                        setPrinterConfig(prev => ({...prev, automaticCut: checked}));
                      }}
                    />
                  </div>
                  <p className="text-sm text-gray-500">
                    Automatically cut paper after printing (if printer supports this feature)
                  </p>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="openCashDrawer" className="flex-1">Open cash drawer after print</Label>
                    <Switch 
                      id="openCashDrawer"
                      checked={printerConfig.openCashDrawer}
                      onCheckedChange={(checked) => {
                        setPrinterConfig(prev => ({...prev, openCashDrawer: checked}));
                      }}
                    />
                  </div>
                  <p className="text-sm text-gray-500">
                    Send signal to open the cash drawer after printing receipt
                  </p>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="offlineMode" className="flex-1">
                      <div className="flex items-center">
                        <WifiOff className="h-4 w-4 mr-2 text-orange-500" />
                        <span>Offline mode</span>
                      </div>
                    </Label>
                    <Switch 
                      id="offlineMode"
                      checked={printerConfig.offlineMode}
                      onCheckedChange={(checked) => {
                        setPrinterConfig(prev => ({...prev, offlineMode: checked}));
                      }}
                    />
                  </div>
                  <p className="text-sm text-gray-500">
                    Enable mock printing mode when no printer is available (for testing or offline operation)
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button 
                className="bg-gradient-to-r from-red-600 to-orange-500 text-white"
                onClick={saveConfiguration}
              >
                <Save className="mr-2 h-4 w-4" /> Save Settings
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Testing Tab */}
        <TabsContent value="testing">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PlayCircle className="mr-2 h-6 w-6" /> 
                Testing & Diagnostics
              </CardTitle>
              <CardDescription>
                Test printer functionality and troubleshoot connectivity issues
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-medium mb-2 flex items-center">
                    {selectedPrinter ? (
                      <>
                        <Wifi className="h-4 w-4 mr-2 text-green-500" />
                        Connected Printer
                      </>
                    ) : (
                      <>
                        <WifiOff className="h-4 w-4 mr-2 text-orange-500" />
                        No Printer Connected
                      </>
                    )}
                  </h3>
                  
                  {selectedPrinter ? (
                    <div className="text-sm space-y-1">
                      <div><span className="font-medium">Name:</span> {selectedPrinter.name}</div>
                      <div><span className="font-medium">Type:</span> {selectedPrinter.type}</div>
                      <div><span className="font-medium">Status:</span> {selectedPrinter.connected ? 'Connected' : 'Not Connected'}</div>
                      <div><span className="font-medium">Paper width:</span> {printerConfig.defaultPaperWidth}mm</div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      No printer is currently connected. Please go to the Available Printers tab to connect.
                    </p>
                  )}
                </div>
                
                <div className="space-y-3">
                  <Button 
                    onClick={handleTestPrint}
                    disabled={!selectedPrinter || isPrinting}
                    className="w-full bg-gradient-to-r from-red-600 to-orange-500 text-white"
                  >
                    {isPrinting ? (
                      <>
                        <RotateCw className="mr-2 h-4 w-4 animate-spin" />
                        Printing...
                      </>
                    ) : (
                      <>
                        <Printer className="mr-2 h-4 w-4" />
                        Print Test Receipt
                      </>
                    )}
                  </Button>
                  
                  <div className="text-sm text-gray-500">
                    Prints a test receipt to verify printer configuration and connectivity
                  </div>
                </div>
                
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <h3 className="text-md font-medium mb-2 flex items-center text-orange-800">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Troubleshooting Tips
                  </h3>
                  <ul className="text-sm text-orange-700 list-disc pl-5 space-y-1">
                    <li>Ensure your thermal printer is powered on and connected to your device</li>
                    <li>Browser must support Web Serial API (Chrome, Edge, Opera)</li>
                    <li>You may need to grant permission when prompted by your browser</li>
                    <li>USB thermal printers typically require drivers to be installed on your system</li>
                    <li>If issues persist, try refreshing the page or reconnecting the printer</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PrinterSettingsPage;
