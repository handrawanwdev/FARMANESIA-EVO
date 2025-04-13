import React, { useState, useEffect } from 'react';
import { FaReceipt, FaEdit, FaSave, FaCog, FaImage, FaFont, FaRuler, FaUndo, FaInfoCircle } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'react-hot-toast';

// Receipt template default
const defaultReceiptTemplate = {
  header: {
    storeName: 'FARMAX',
    tagline: 'Apotek & Retail Farmasi',
    address: 'Jl. Contoh No. 123, Jakarta',
    phone: '(021) 123-4567',
    showLogo: true,
    logoAlignment: 'center',
  },
  content: {
    showItemCode: true,
    showDiscount: true,
    showTax: true,
    itemNameLength: 20,
    fontSizeItems: 'normal',
  },
  footer: {
    thankYouMessage: 'Terima kasih telah berbelanja di FARMAX',
    showSocialMedia: true,
    socialMediaHandles: {
      instagram: '@farmax.id',
      whatsapp: '08123456789',
    },
    additionalInfo: 'Obat tidak dapat ditukar/dikembalikan',
    showBarcodeQR: true,
  },
  style: {
    paperWidth: 80, // mm
    primaryColor: '#f97316', // orange-500
    fontFamily: 'sans',
    dividerStyle: 'dashed',
  }
};

interface ReceiptCustomizerProps {
  onSave: (template: any) => Promise<void>;
  initialTemplate?: any;
}

/**
 * Receipt Customizer Component
 * Allows customization of receipt design, content, and layout
 */
const ReceiptCustomizer: React.FC<ReceiptCustomizerProps> = ({
  onSave,
  initialTemplate
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('header');
  const [receiptTemplate, setReceiptTemplate] = useState(defaultReceiptTemplate);
  const [isLoading, setIsLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  // Initialize with provided template if available
  useEffect(() => {
    if (initialTemplate) {
      setReceiptTemplate({
        ...defaultReceiptTemplate,
        ...initialTemplate
      });
    }
  }, [initialTemplate]);

  // Generic handler for all changes
  const handleChange = (section: string, field: string, value: any) => {
    setReceiptTemplate(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  // Nested field handler (for social media)
  const handleNestedChange = (section: string, nestedField: string, field: string, value: any) => {
    setReceiptTemplate(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [nestedField]: {
          ...prev[section][nestedField],
          [field]: value
        }
      }
    }));
  };

  // Save handler
  const handleSave = async () => {
    setIsLoading(true);
    try {
      await onSave(receiptTemplate);
      toast.success('Template struk berhasil disimpan');
      setIsOpen(false);
    } catch (err) {
      toast.error('Gagal menyimpan template struk');
      console.error('Error saving receipt template:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Reset to defaults
  const handleReset = () => {
    setReceiptTemplate(defaultReceiptTemplate);
    toast.success('Template direset ke pengaturan awal');
  };

  // Receipt preview component
  const ReceiptPreview = () => (
    <div className="bg-white border border-gray-200 shadow-sm p-4 mx-auto" style={{ width: `${receiptTemplate.style.paperWidth * 3.5}px`, maxWidth: '100%' }}>
      <div className="text-center space-y-1 border-b pb-3" style={{ color: receiptTemplate.style.primaryColor }}>
        {receiptTemplate.header.showLogo && (
          <div className={`flex items-center justify-${receiptTemplate.header.logoAlignment} mb-2`}>
            <div className="w-16 h-16 bg-gray-200 flex items-center justify-center text-gray-400">
              <FaImage size={24} />
            </div>
          </div>
        )}
        <div className="font-bold text-lg">{receiptTemplate.header.storeName}</div>
        <div className="text-sm">{receiptTemplate.header.tagline}</div>
        <div className="text-xs">{receiptTemplate.header.address}</div>
        <div className="text-xs">{receiptTemplate.header.phone}</div>
      </div>
      
      <div className="py-2 border-b border-dashed">
        <div className="flex justify-between text-xs">
          <span>No. Transaksi:</span>
          <span>TRX-SAMPLE</span>
        </div>
        <div className="flex justify-between text-xs">
          <span>Tanggal:</span>
          <span>13 Apr 2025, 08:00</span>
        </div>
        <div className="flex justify-between text-xs">
          <span>Kasir:</span>
          <span>Admin</span>
        </div>
      </div>
      
      <div className="py-2 border-b border-dashed">
        <div className="text-xs font-semibold mb-1">ITEM</div>
        {[
          { name: 'Paracetamol 500mg', code: 'P001', qty: 2, price: 15000, disc: 0 },
          { name: 'Vitamin C 1000mg', code: 'V001', qty: 1, price: 25000, disc: 5000 }
        ].map((item, i) => (
          <div key={i} className="text-xs mb-1">
            <div className="flex justify-between">
              <span>{truncateText(item.name, receiptTemplate.content.itemNameLength)}</span>
              <span>{formatPrice(item.price)}</span>
            </div>
            <div className="flex justify-between text-gray-500 pl-2">
              <div>
                {receiptTemplate.content.showItemCode && <span>{item.code} | </span>}
                <span>{item.qty} x {formatPrice(item.price)}</span>
              </div>
              {receiptTemplate.content.showDiscount && item.disc > 0 && (
                <span>-{formatPrice(item.disc)}</span>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="py-2 border-b border-dashed">
        <div className="flex justify-between text-xs">
          <span>Subtotal:</span>
          <span>{formatPrice(55000)}</span>
        </div>
        {receiptTemplate.content.showDiscount && (
          <div className="flex justify-between text-xs">
            <span>Diskon:</span>
            <span>-{formatPrice(5000)}</span>
          </div>
        )}
        {receiptTemplate.content.showTax && (
          <div className="flex justify-between text-xs">
            <span>Pajak (11%):</span>
            <span>{formatPrice(5500)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold mt-1">
          <span>TOTAL:</span>
          <span>{formatPrice(55500)}</span>
        </div>
      </div>
      
      <div className="pt-2 text-center space-y-1">
        <div className="text-sm">{receiptTemplate.footer.thankYouMessage}</div>
        
        {receiptTemplate.footer.showSocialMedia && (
          <div className="text-xs text-gray-500 space-x-2">
            <span>{receiptTemplate.footer.socialMediaHandles.instagram}</span>
            <span>{receiptTemplate.footer.socialMediaHandles.whatsapp}</span>
          </div>
        )}
        
        <div className="text-xs text-gray-500">{receiptTemplate.footer.additionalInfo}</div>
        
        {receiptTemplate.footer.showBarcodeQR && (
          <div className="flex justify-center mt-2">
            <div className="w-16 h-16 bg-gray-200 flex items-center justify-center text-gray-400">
              <FaReceipt size={24} />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Helper function to truncate text
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Helper function to format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)}
        className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white"
      >
        <FaReceipt className="mr-2 h-4 w-4" />
        Kustomisasi Struk
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <FaReceipt className="mr-2 h-5 w-5 text-red-500" />
              Kustomisasi Template Struk
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-medium">Pengaturan Struk</h3>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleReset}
                  >
                    <FaUndo className="mr-1 h-3 w-3" />
                    Reset
                  </Button>
                  <Button 
                    size="sm"
                    onClick={() => setPreviewMode(!previewMode)}
                    className="bg-red-100 hover:bg-red-200 text-red-800 border-red-200"
                  >
                    <FaReceipt className="mr-1 h-3 w-3" />
                    {previewMode ? 'Edit' : 'Preview'}
                  </Button>
                </div>
              </div>

              {previewMode ? (
                <ReceiptPreview />
              ) : (
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid grid-cols-4 mb-4">
                    <TabsTrigger value="header" className="data-[state=active]:bg-red-500 data-[state=active]:text-white">
                      Header
                    </TabsTrigger>
                    <TabsTrigger value="content" className="data-[state=active]:bg-red-500 data-[state=active]:text-white">
                      Konten
                    </TabsTrigger>
                    <TabsTrigger value="footer" className="data-[state=active]:bg-red-500 data-[state=active]:text-white">
                      Footer
                    </TabsTrigger>
                    <TabsTrigger value="style" className="data-[state=active]:bg-red-500 data-[state=active]:text-white">
                      Style
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="header" className="space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="storeName">Nama Toko</Label>
                        <Input
                          id="storeName"
                          value={receiptTemplate.header.storeName}
                          onChange={(e) => handleChange('header', 'storeName', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="tagline">Tagline</Label>
                        <Input
                          id="tagline"
                          value={receiptTemplate.header.tagline}
                          onChange={(e) => handleChange('header', 'tagline', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="address">Alamat</Label>
                        <Input
                          id="address"
                          value={receiptTemplate.header.address}
                          onChange={(e) => handleChange('header', 'address', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="phone">Telepon</Label>
                        <Input
                          id="phone"
                          value={receiptTemplate.header.phone}
                          onChange={(e) => handleChange('header', 'phone', e.target.value)}
                        />
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="showLogo"
                          checked={receiptTemplate.header.showLogo}
                          onCheckedChange={(checked) => handleChange('header', 'showLogo', checked === true)}
                        />
                        <Label htmlFor="showLogo" className="text-sm cursor-pointer">
                          Tampilkan Logo
                        </Label>
                      </div>
                      
                      {receiptTemplate.header.showLogo && (
                        <div className="space-y-2">
                          <Label htmlFor="logoAlignment">Posisi Logo</Label>
                          <Select
                            value={receiptTemplate.header.logoAlignment}
                            onValueChange={(value) => handleChange('header', 'logoAlignment', value)}
                          >
                            <SelectTrigger id="logoAlignment">
                              <SelectValue placeholder="Pilih posisi logo" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="left">Kiri</SelectItem>
                              <SelectItem value="center">Tengah</SelectItem>
                              <SelectItem value="right">Kanan</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="content" className="space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="showItemCode"
                          checked={receiptTemplate.content.showItemCode}
                          onCheckedChange={(checked) => handleChange('content', 'showItemCode', checked === true)}
                        />
                        <Label htmlFor="showItemCode" className="text-sm cursor-pointer">
                          Tampilkan Kode Produk
                        </Label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="showDiscount"
                          checked={receiptTemplate.content.showDiscount}
                          onCheckedChange={(checked) => handleChange('content', 'showDiscount', checked === true)}
                        />
                        <Label htmlFor="showDiscount" className="text-sm cursor-pointer">
                          Tampilkan Diskon
                        </Label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="showTax"
                          checked={receiptTemplate.content.showTax}
                          onCheckedChange={(checked) => handleChange('content', 'showTax', checked === true)}
                        />
                        <Label htmlFor="showTax" className="text-sm cursor-pointer">
                          Tampilkan Pajak
                        </Label>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="itemNameLength">Panjang Nama Produk</Label>
                        <div className="flex items-center gap-4">
                          <Input
                            id="itemNameLength"
                            type="number"
                            min="10"
                            max="40"
                            value={receiptTemplate.content.itemNameLength}
                            onChange={(e) => handleChange('content', 'itemNameLength', parseInt(e.target.value) || 20)}
                          />
                          <span className="text-sm text-gray-500">karakter</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="fontSizeItems">Ukuran Font Item</Label>
                        <Select
                          value={receiptTemplate.content.fontSizeItems}
                          onValueChange={(value) => handleChange('content', 'fontSizeItems', value)}
                        >
                          <SelectTrigger id="fontSizeItems">
                            <SelectValue placeholder="Pilih ukuran font" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="small">Kecil</SelectItem>
                            <SelectItem value="normal">Normal</SelectItem>
                            <SelectItem value="large">Besar</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="footer" className="space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="thankYouMessage">Pesan Terima Kasih</Label>
                        <Input
                          id="thankYouMessage"
                          value={receiptTemplate.footer.thankYouMessage}
                          onChange={(e) => handleChange('footer', 'thankYouMessage', e.target.value)}
                        />
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="showSocialMedia"
                          checked={receiptTemplate.footer.showSocialMedia}
                          onCheckedChange={(checked) => handleChange('footer', 'showSocialMedia', checked === true)}
                        />
                        <Label htmlFor="showSocialMedia" className="text-sm cursor-pointer">
                          Tampilkan Social Media
                        </Label>
                      </div>
                      
                      {receiptTemplate.footer.showSocialMedia && (
                        <div className="space-y-2 pl-6">
                          <div className="space-y-2">
                            <Label htmlFor="instagram">Instagram</Label>
                            <Input
                              id="instagram"
                              value={receiptTemplate.footer.socialMediaHandles.instagram}
                              onChange={(e) => handleNestedChange('footer', 'socialMediaHandles', 'instagram', e.target.value)}
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="whatsapp">WhatsApp</Label>
                            <Input
                              id="whatsapp"
                              value={receiptTemplate.footer.socialMediaHandles.whatsapp}
                              onChange={(e) => handleNestedChange('footer', 'socialMediaHandles', 'whatsapp', e.target.value)}
                            />
                          </div>
                        </div>
                      )}
                      
                      <div className="space-y-2">
                        <Label htmlFor="additionalInfo">Informasi Tambahan</Label>
                        <Input
                          id="additionalInfo"
                          value={receiptTemplate.footer.additionalInfo}
                          onChange={(e) => handleChange('footer', 'additionalInfo', e.target.value)}
                        />
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="showBarcodeQR"
                          checked={receiptTemplate.footer.showBarcodeQR}
                          onCheckedChange={(checked) => handleChange('footer', 'showBarcodeQR', checked === true)}
                        />
                        <Label htmlFor="showBarcodeQR" className="text-sm cursor-pointer">
                          Tampilkan Barcode/QR
                        </Label>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="style" className="space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="paperWidth">Lebar Kertas (mm)</Label>
                        <div className="flex items-center gap-4">
                          <Input
                            id="paperWidth"
                            type="number"
                            min="58"
                            max="120"
                            value={receiptTemplate.style.paperWidth}
                            onChange={(e) => handleChange('style', 'paperWidth', parseInt(e.target.value) || 80)}
                          />
                          <span className="text-sm text-gray-500">mm</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          <FaInfoCircle className="inline mr-1" />
                          Thermal printer umumnya menggunakan lebar 58mm atau 80mm
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="primaryColor">Warna Utama</Label>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-6 h-6 rounded-full border"
                            style={{ backgroundColor: receiptTemplate.style.primaryColor }}
                          ></div>
                          <Input
                            id="primaryColor"
                            type="text"
                            value={receiptTemplate.style.primaryColor}
                            onChange={(e) => handleChange('style', 'primaryColor', e.target.value)}
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="fontFamily">Font</Label>
                        <Select
                          value={receiptTemplate.style.fontFamily}
                          onValueChange={(value) => handleChange('style', 'fontFamily', value)}
                        >
                          <SelectTrigger id="fontFamily">
                            <SelectValue placeholder="Pilih font" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sans">Sans</SelectItem>
                            <SelectItem value="serif">Serif</SelectItem>
                            <SelectItem value="mono">Monospace</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="dividerStyle">Gaya Pembatas</Label>
                        <Select
                          value={receiptTemplate.style.dividerStyle}
                          onValueChange={(value) => handleChange('style', 'dividerStyle', value)}
                        >
                          <SelectTrigger id="dividerStyle">
                            <SelectValue placeholder="Pilih gaya pembatas" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="solid">Solid</SelectItem>
                            <SelectItem value="dashed">Dashed</SelectItem>
                            <SelectItem value="dotted">Dotted</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              )}
            </div>
            
            <div>
              <h3 className="text-base font-medium mb-4">Preview Struk</h3>
              <div className="border border-gray-200 rounded-md p-4 bg-gray-50 h-[600px] overflow-auto">
                <ReceiptPreview />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isLoading}
            >
              Batal
            </Button>
            <Button
              onClick={handleSave}
              disabled={isLoading}
              className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white"
            >
              {isLoading ? (
                <>
                  <FaSpinner className="animate-spin mr-2 h-4 w-4" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <FaSave className="mr-2 h-4 w-4" />
                  Simpan Template
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ReceiptCustomizer;
