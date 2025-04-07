import React, { useRef } from 'react';
import Head from 'next/head';
import { NextPage } from 'next';
import InventoryLayout from '@/components/layouts/inventory-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import {
  FaClipboardCheck,
  FaCalendarAlt,
  FaUserAlt,
  FaSave,
  FaFileExport,
  FaHistory,
  FaPrint,
  FaPaperclip,
  FaTimes,
  FaMapMarkerAlt,
  FaInfoCircle
} from 'react-icons/fa';
import { useReactToPrint } from 'react-to-print';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Import komponen, context dan service untuk stocktake
import { StocktakeProvider, useStocktakeContext } from '@/modules/inventory/context/StocktakeContext';
import StocktakeWorksheet from '@/modules/inventory/components/StocktakeWorksheet';
import StocktakeProductSelector from '@/modules/inventory/components/StocktakeProductSelector';
import { 
  stockLocations, 
  getStocktakeHistory
} from '@/modules/inventory/services/stocktake-service';
import { StocktakeItem } from '@/modules/inventory/services/stocktake-service';

/**
 * Komponen untuk header info stocktake
 */
const StocktakeHeader: React.FC = () => {
  const { 
    session, 
    updateSessionProperty, 
    statistics, 
    attachedFile, 
    handleFileAttachment
  } = useStocktakeContext();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Trigger file input click
  const triggerFileUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };
  
  // Handle file attachment
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== 'application/pdf') {
        return;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB max
        return;
      }
      handleFileAttachment(file);
    }
  };
  
  // Remove attached file
  const removeAttachedFile = () => {
    handleFileAttachment(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  return (
    <Card className="border-0 shadow-sm overflow-hidden">
      <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-600"></div>
      <CardHeader className="pb-2">
        <div className="flex items-center">
          <div className="rounded-full bg-gradient-to-r from-orange-500 to-amber-600 p-2 mr-3">
            <FaClipboardCheck className="h-4 w-4 text-white" />
          </div>
          <CardTitle className="text-lg font-medium">Stock Opname Baru</CardTitle>
        </div>
        <CardDescription>Formulir Stock Opname</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Tanggal Stock Opname */}
          <div className="space-y-2">
            <Label htmlFor="stocktake-date">Tanggal Stock Opname</Label>
            <div className="relative">
              <Input
                id="stocktake-date"
                type="date"
                value={session.date.toISOString().substring(0, 10)}
                onChange={(e) => {
                  const newDate = new Date(e.target.value);
                  updateSessionProperty('date', newDate);
                }}
                className="pl-10"
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <FaCalendarAlt className="h-4 w-4" />
              </div>
            </div>
          </div>
          {/* Petugas Stock Opname */}
          <div className="space-y-2">
            <Label htmlFor="stocktake-by">Petugas Stock Opname</Label>
            <div className="relative">
              <Input
                id="stocktake-by"
                placeholder="Nama Petugas"
                value={session.stocktakeBy}
                onChange={(e) => updateSessionProperty('stocktakeBy', e.target.value)}
                className="pl-10"
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <FaUserAlt className="h-4 w-4" />
              </div>
            </div>
          </div>
          {/* Lokasi Stock Opname */}
          <div className="space-y-2">
            <Label htmlFor="stocktake-location">Lokasi Stock Opname</Label>
            <Select 
              value={session.location} 
              onValueChange={(value) => updateSessionProperty('location', value)}
            >
              <SelectTrigger id="stocktake-location" className="w-full pl-10">
                <div className="flex items-center">
                  <SelectValue placeholder="Pilih Lokasi" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {stockLocations.map((location) => (
                  <SelectItem key={location.id} value={location.id}>
                    {location.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" style={{ top: '50%' }}>
              <FaMapMarkerAlt className="h-4 w-4" />
            </div>
          </div>
        </div>
        
        {/* File Attachment */}
        <div className="mt-4">
          <Label>Lampiran Dokumen (opsional)</Label>
          <div className="mt-2 border rounded-md p-4 bg-gray-50">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="application/pdf"
              style={{ display: 'none' }}
            />
            
            {!attachedFile ? (
              <div className="text-center">
                <Button 
                  variant="outline" 
                  onClick={triggerFileUpload}
                  className="border-orange-500 text-orange-500 hover:bg-orange-50"
                >
                  <FaPaperclip className="mr-2 h-4 w-4" />
                  Lampirkan Dokumen (PDF, Max 5MB)
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Badge className="bg-orange-100 text-orange-800 border-orange-200 mr-2">PDF</Badge>
                  <span className="font-medium">{attachedFile.name}</span>
                  <span className="text-sm text-gray-500 ml-2">
                    ({Math.round(attachedFile.size / 1024)} KB)
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={removeAttachedFile}
                  className="text-gray-500 hover:text-red-500 h-8 px-2"
                >
                  <FaTimes className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
        
        {/* Stock Opname Info */}
        <div className="mt-4 border rounded-md p-4 bg-orange-50 flex flex-wrap md:flex-nowrap items-center">
          <div className="flex items-center mr-4">
            <FaInfoCircle className="text-orange-500 mr-2" />
            <span className="font-medium">Info Stock Opname:</span>
          </div>
          <div className="w-full md:w-auto flex items-center flex-wrap">
            <Badge className="bg-white text-gray-700 border-gray-200 mr-2 mb-2 md:mb-0">
              ID: {session.id}
            </Badge>
            <Badge className="bg-white text-green-700 border-green-200 mr-2 mb-2 md:mb-0">
              Total: {statistics.totalItems} Produk
            </Badge>
            <Badge className="bg-white text-amber-700 border-amber-200 mr-2 mb-2 md:mb-0">
              Selisih: {statistics.itemsWithVariance} Produk
            </Badge>
            <Badge className="bg-white text-blue-700 border-blue-200 mb-2 md:mb-0">
              Total Variance: {statistics.totalVariance} Unit
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

/**
 * Komponen untuk tindakan stocktake (save, print, export)
 */
const StocktakeActions: React.FC = () => {
  const { saveSession, session, isSaving, filteredItems } = useStocktakeContext();
  const { toast } = useToast();
  
  // Referensi untuk worksheet yang akan dicetak
  const worksheetRef = useRef(null);
  
  // Handle print worksheet
  const handlePrint = useReactToPrint({
    content: () => worksheetRef.current,
    documentTitle: `Stock Opname - ${session.id} - ${new Date().toLocaleDateString()}`,
    onAfterPrint: () => {
      toast({
        title: "Lembar Kerja Dicetak",
        description: "Stock opname berhasil dicetak"
      });
    }
  });
  
  // Handle export to PDF
  const handleExport = () => {
    try {
      const doc = new jsPDF();
      
      // Add header
      doc.setFontSize(18);
      doc.text('LAPORAN STOCK OPNAME', 105, 15, { align: 'center' });
      
      // Add info
      doc.setFontSize(10);
      doc.text(`ID: ${session.id}`, 14, 30);
      doc.text(`Tanggal: ${session.date.toLocaleDateString()}`, 14, 35);
      doc.text(`Lokasi: ${session.location}`, 14, 40);
      doc.text(`Petugas: ${session.stocktakeBy}`, 14, 45);
      
      // Setup table
      const tableColumn = ["No", "Produk", "SKU", "Unit", "Stok Sistem", "Stok Fisik", "Selisih"];
      const tableRows: any[] = [];
      
      // Add table data
      filteredItems.forEach((item, index) => {
        const itemData = [
          index + 1,
          item.productName,
          item.sku,
          item.unit,
          item.systemStock,
          item.physicalStock,
          item.variance
        ];
        tableRows.push(itemData);
      });
      
      // @ts-ignore - jspdf-autotable doesn't have proper TS types
      doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 55,
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { 
          fillColor: [241, 153, 34], 
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        columnStyles: {
          0: { cellWidth: 10 },
          1: { cellWidth: 50 },
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245]
        },
      });
      
      // Save the PDF
      doc.save(`Stock_Opname_${session.id}.pdf`);
      
      toast({
        title: "Ekspor Berhasil",
        description: "Data Stock Opname berhasil diekspor ke PDF"
      });
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      toast({
        title: "Gagal Ekspor",
        description: "Terjadi kesalahan saat mengekspor data",
        variant: "destructive"
      });
    }
  };
  
  return (
    <div className="flex flex-wrap gap-2 justify-center md:justify-start">
      <Button 
        onClick={() => saveSession()}
        disabled={isSaving}
        className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700"
      >
        {isSaving ? (
          <>
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Menyimpan...</span>
          </>
        ) : (
          <>
            <FaSave className="mr-2 h-4 w-4" />
            Simpan Stock Opname
          </>
        )}
      </Button>
      
      <Button 
        variant="outline" 
        onClick={handlePrint}
        className="border-orange-500 text-orange-500 hover:bg-orange-50"
      >
        <FaPrint className="mr-2 h-4 w-4" />
        Cetak Lembar Kerja
      </Button>
      
      <Button 
        variant="outline" 
        onClick={handleExport}
        className="border-orange-500 text-orange-500 hover:bg-orange-50"
      >
        <FaFileExport className="mr-2 h-4 w-4" />
        Ekspor ke PDF
      </Button>
      
      {/* Elemen tersembunyi untuk mencetak */}
      <div className="hidden">
        <div ref={worksheetRef}>
          <div style={{ padding: '20px' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '20px', fontSize: '24px' }}>
              LEMBAR KERJA STOCK OPNAME
            </h1>
            <div style={{ marginBottom: '20px' }}>
              <div><strong>ID:</strong> {session.id}</div>
              <div><strong>Tanggal:</strong> {session.date.toLocaleDateString()}</div>
              <div><strong>Lokasi:</strong> {session.location}</div>
              <div><strong>Petugas:</strong> {session.stocktakeBy}</div>
            </div>
            
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f97316', color: 'white' }}>
                  <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>No</th>
                  <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Produk</th>
                  <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>SKU</th>
                  <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>Unit</th>
                  <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>Stok Sistem</th>
                  <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>Stok Fisik</th>
                  <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>Selisih</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item, index) => (
                  <tr key={item.id} style={{ backgroundColor: index % 2 === 0 ? '#f9fafb' : 'white' }}>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{index + 1}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px' }}>{item.productName}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{item.sku}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{item.unit}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{item.systemStock}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{item.physicalStock}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center', color: item.variance === 0 ? 'black' : item.variance > 0 ? 'green' : 'red' }}>
                      {item.variance}
                    </td>
                  </tr>
                ))}
                {filteredItems.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ border: '1px solid #ddd', padding: '15px', textAlign: 'center' }}>
                      Belum ada produk ditambahkan
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            
            <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ width: '30%', textAlign: 'center' }}>
                <div style={{ marginTop: '60px' }}>Dibuat oleh,</div>
                <div style={{ marginTop: '30px', fontWeight: 'bold' }}>{session.stocktakeBy}</div>
                <div>Petugas Stock Opname</div>
              </div>
              <div style={{ width: '30%', textAlign: 'center' }}>
                <div style={{ marginTop: '60px' }}>Diperiksa oleh,</div>
                <div style={{ marginTop: '30px', fontWeight: 'bold' }}>________________</div>
                <div>Apoteker Penanggung Jawab</div>
              </div>
              <div style={{ width: '30%', textAlign: 'center' }}>
                <div style={{ marginTop: '60px' }}>Disetujui oleh,</div>
                <div style={{ marginTop: '30px', fontWeight: 'bold' }}>________________</div>
                <div>Pimpinan Apotek</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Komponen untuk tab riwayat stocktake
 */
const StocktakeHistoryTab: React.FC = () => {
  const [history, setHistory] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  
  // Load history data
  React.useEffect(() => {
    const loadHistory = async () => {
      setIsLoading(true);
      try {
        const data = await getStocktakeHistory();
        setHistory(data);
      } catch (error) {
        console.error('Error loading stocktake history:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadHistory();
  }, []);
  
  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-sm overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-600"></div>
        <CardHeader className="pb-3">
          <div className="flex items-center">
            <div className="rounded-full bg-gradient-to-r from-orange-500 to-amber-600 p-2 mr-3">
              <FaHistory className="h-4 w-4 text-white" />
            </div>
            <CardTitle className="text-lg font-medium">Riwayat Stock Opname</CardTitle>
          </div>
          <CardDescription>Daftar stock opname yang telah dilakukan</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-orange-500 border-r-transparent"></div>
              <p className="mt-3 text-sm text-gray-500">Memuat data riwayat...</p>
            </div>
          ) : history.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {history.map((item) => (
                <div key={item.id} className="border rounded-md overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-600"></div>
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-medium">{item.id}</div>
                      <Badge className={
                        item.status === 'completed' ? 'bg-green-100 text-green-800 border-green-200' : 
                        item.status === 'pending' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                        'bg-red-100 text-red-800 border-red-200'
                      }>
                        {item.status === 'completed' ? 'Selesai' : 
                         item.status === 'pending' ? 'Menunggu' : 'Dibatalkan'}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-500 mb-3">
                      <div className="flex items-center mb-1">
                        <FaCalendarAlt className="h-3 w-3 mr-2 text-gray-400" />
                        {new Date(item.date).toLocaleDateString('id-ID', { 
                          day: 'numeric', 
                          month: 'long', 
                          year: 'numeric'
                        })}
                      </div>
                      <div className="flex items-center mb-1">
                        <FaMapMarkerAlt className="h-3 w-3 mr-2 text-gray-400" />
                        {item.location}
                      </div>
                      <div className="flex items-center">
                        <FaUserAlt className="h-3 w-3 mr-2 text-gray-400" />
                        {item.stocktakeBy}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                        {item.totalItems} Produk
                      </Badge>
                      <Badge className="bg-amber-100 text-amber-800 border-amber-200">
                        {item.itemsWithVariance} Selisih
                      </Badge>
                    </div>
                    <div className="mt-3 flex space-x-2">
                      <Button variant="outline" size="sm" className="text-orange-500 border-orange-500 hover:bg-orange-50 w-full">
                        Lihat Detail
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border rounded-md bg-gray-50">
              <div className="rounded-full bg-orange-100 p-3 mx-auto w-fit">
                <FaClipboardCheck className="h-6 w-6 text-orange-500" />
              </div>
              <h3 className="mt-4 text-lg font-medium">Belum Ada Riwayat</h3>
              <p className="mt-1 text-gray-500">Belum ada data Stock Opname yang tersimpan.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

/**
 * Komponen utama dengan StocktakeProvider
 */
const StocktakePageWithProvider: NextPage = () => {
  return (
    <StocktakeProvider>
      <StocktakePageContent />
    </StocktakeProvider>
  );
};

/**
 * Konten utama halaman stocktake
 */
const StocktakePageContent: React.FC = () => {
  const { 
    addItem, 
    updateItem, 
    removeItem, 
    searchProducts, 
    getProductStock, 
    filteredItems,
    session
  } = useStocktakeContext();
  
  return (
    <InventoryLayout>
      <Head>
        <title>Stock Opname | FarmMax POS</title>
      </Head>
      
      <div className="container mx-auto p-4 lg:p-6 space-y-6">
        <Tabs defaultValue="new" className="w-full">
          <TabsList className="mb-6 bg-white shadow-sm border">
            <TabsTrigger value="new" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-600 data-[state=active]:text-white">
              Stock Opname Baru
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-600 data-[state=active]:text-white">
              Riwayat Stock Opname
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="new" className="space-y-6">
            {/* Header & Info */}
            <StocktakeHeader />
            
            {/* Action Buttons */}
            <StocktakeActions />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Product Selector */}
              <div className="lg:col-span-1">
                <StocktakeProductSelector
                  onAddProduct={addItem}
                  searchProducts={searchProducts}
                  getProductStock={getProductStock}
                />
              </div>
              
              {/* Worksheet */}
              <div className="lg:col-span-2">
                <StocktakeWorksheet
                  items={filteredItems}
                  onUpdateItem={updateItem}
                  onRemoveItem={removeItem}
                  onSave={() => {}}
                  onPrint={() => {}}
                  onExport={() => {}}
                />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="history">
            <StocktakeHistoryTab />
          </TabsContent>
        </Tabs>
      </div>
    </InventoryLayout>
  );
};

export default StocktakePageWithProvider;
