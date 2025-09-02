import React, { useState, useRef, useCallback } from "react";
import Head from "next/head";
import { NextPage } from "next";
import dynamic from 'next/dynamic';
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/router";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription, 
  CardFooter 
} from "@/components/ui/card";
import { 
  Button 
} from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  FaClipboardCheck, 
  FaHistory, 
  FaSearch,
  FaPlus,
  FaPrint,
  FaTrash,
  FaExchangeAlt
} from "react-icons/fa";

// Import InventoryLayout dynamically to fix SSR issues
const InventoryLayout = dynamic(
  () => import('@/components/layouts/inventory-layout'),
  { ssr: false }
);

// Interface for stocktake item
interface StocktakeItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  barcode?: string;
  unit: string;
  systemStock: number;
  physicalStock: number;
  variance: number;
  hasVariance: boolean;
  reason?: string;
  location?: string;
  category?: string;
  imageUrl?: string;
  batchNumber?: string;
  manufacturer?: string;
  expiryDate?: Date | null;
}

const StocktakePage: NextPage = () => {
  const router = useRouter();
  const { toast } = useToast();
  const stocktakeTableRef = useRef<HTMLDivElement>(null);
  
  // State for stocktake
  const [activeTab, setActiveTab] = useState("new");
  const [stocktakeItems, setStocktakeItems] = useState<StocktakeItem[]>([]);
  const [stocktakeDate, setStocktakeDate] = useState(new Date().toISOString().split('T')[0]);
  const [stocktakeBy, setStocktakeBy] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [showOnlyVariance, setShowOnlyVariance] = useState(false);
  
  // Dialog states
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [savedStocktakeId, setSavedStocktakeId] = useState("");
  
  // Add a demo item to stocktake
  const handleAddDemoItem = useCallback(() => {
    const newItem: StocktakeItem = {
      id: Math.random().toString(36).substring(2, 9),
      productId: "PROD-" + Math.floor(Math.random() * 1000),
      productName: 'Paracetamol 500mg',
      sku: 'PCM-500-TAB',
      unit: 'Tablet',
      systemStock: 100,
      physicalStock: 95,
      variance: -5,
      hasVariance: true,
      batchNumber: 'BN2025003',
      manufacturer: 'PT Farma Indonesia',
      expiryDate: new Date('2025-12-31')
    };
    
    setStocktakeItems(prev => [...prev, newItem]);
    
    toast({
      title: "Item Ditambahkan",
      description: "Item contoh telah ditambahkan ke stocktake",
    });
  }, [toast]);
  
  // Handle updating physical stock
  const handleUpdatePhysicalStock = useCallback((itemId: string, value: number) => {
    setStocktakeItems(prevItems => 
      prevItems.map(item => {
        if (item.id === itemId) {
          const variance = value - item.systemStock;
          return {
            ...item,
            physicalStock: value,
            variance,
            hasVariance: variance !== 0
          };
        }
        return item;
      })
    );
  }, []);
  
  // Handle updating reason
  const handleUpdateReason = useCallback((itemId: string, reason: string) => {
    setStocktakeItems(prevItems => 
      prevItems.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            reason
          };
        }
        return item;
      })
    );
  }, []);
  
  // Remove item from stocktake
  const handleRemoveItem = useCallback((itemId: string) => {
    setStocktakeItems(prevItems => prevItems.filter(item => item.id !== itemId));
    
    toast({
      title: "Item Dihapus",
      description: "Item telah dihapus dari daftar stock opname"
    });
  }, [toast]);
  
  // Save stocktake
  const handleSaveStocktake = useCallback(() => {
    if (!stocktakeBy) {
      toast({
        title: "Operator Tidak Ada",
        description: "Harap isi nama petugas stock opname",
        variant: "destructive"
      });
      return;
    }
    
    // Check if any item with variance has no reason
    const itemsWithVarianceWithoutReason = stocktakeItems.filter(
      item => item.hasVariance && (!item.reason || item.reason.trim() === '')
    );
    
    if (itemsWithVarianceWithoutReason.length > 0) {
      toast({
        title: "Alasan Selisih Kosong",
        description: "Harap isi alasan untuk semua item yang memiliki selisih stok",
        variant: "destructive"
      });
      return;
    }
    
    const newStocktakeId = `SO-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
    
    // Simulate saving to database
    setTimeout(() => {
      setSavedStocktakeId(newStocktakeId);
      setShowSaveSuccess(true);
      
      toast({
        title: "Stock Opname Tersimpan",
        description: `Stock Opname dengan ID ${newStocktakeId} berhasil disimpan.`,
      });
    }, 1000);
  }, [stocktakeBy, stocktakeItems, toast]);
  
  // Navigation to adjustment page
  const handleNavigateToAdjustment = useCallback(() => {
    router.push(`/inventory/adjustment?source=stocktake&id=${savedStocktakeId}`);
  }, [router, savedStocktakeId]);
  
  // Filter items for display
  const filteredItems = showOnlyVariance 
    ? stocktakeItems.filter(item => item.hasVariance) 
    : stocktakeItems;
  
  return (
    <InventoryLayout>
      <Head>
        <title>Stock Opname | Farmanesia</title>
      </Head>
      
      <div className="max-w-7xl mx-auto">
        {/* Decorative header dengan gradien orange-amber sesuai tema */}
        <div className="relative rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 p-4 mb-4 shadow-md overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 rounded-full bg-white/10 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 rounded-full bg-white/10 blur-xl"></div>
          
          <div className="relative flex items-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20 mr-4 backdrop-blur-sm">
              <FaClipboardCheck className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">Stock Opname</h1>
              <p className="text-sm text-white/80">Hitung dan verifikasi stok fisik dengan stok di sistem</p>
            </div>
          </div>
        </div>
        
        {/* Tabs for switching between new stock opname and history */}
        <Tabs 
          defaultValue="new" 
          value={activeTab} 
          onValueChange={setActiveTab} 
          className="mb-6"
        >
          <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto">
            <TabsTrigger value="new" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              <FaClipboardCheck className="mr-2 h-4 w-4" />
              Stock Opname Baru
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              <FaHistory className="mr-2 h-4 w-4" />
              Riwayat Stock Opname
            </TabsTrigger>
          </TabsList>

          <TabsContent value="new">
            <Card className="shadow-md mb-6">
              <CardHeader className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 relative pb-4">
                <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-gradient-to-br from-orange-400/30 to-amber-400/30 blur-xl"></div>
                <CardTitle>Detail Stock Opname</CardTitle>
                <CardDescription>Data stock opname dan identitas petugas</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid gap-6 md:grid-cols-3 mb-6">
                  <div className="space-y-2">
                    <Label htmlFor="stocktake-date">Tanggal Stock Opname</Label>
                    <Input 
                      id="stocktake-date" 
                      type="date" 
                      value={stocktakeDate}
                      onChange={(e) => setStocktakeDate(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="stocktake-by">Petugas Stock Opname</Label>
                    <Input 
                      id="stocktake-by" 
                      type="text" 
                      placeholder="Nama petugas"
                      value={stocktakeBy}
                      onChange={(e) => setStocktakeBy(e.target.value)}
                    />
                  </div>
                  
                  <div className="flex items-end">
                    <Button 
                      onClick={handleAddDemoItem}
                      variant="outline"
                      className="border-dashed border-orange-200 hover:bg-gradient-to-r hover:from-orange-500/10 hover:to-amber-500/10 hover:border-orange-400 transition-all"
                    >
                      <FaPlus className="mr-2 h-4 w-4" />
                      Tambah Item Demo
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <div className="mb-6 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Button 
                  variant={showOnlyVariance ? "default" : "outline"}
                  className={showOnlyVariance ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600" : ""}
                  onClick={() => setShowOnlyVariance(!showOnlyVariance)}
                >
                  {showOnlyVariance ? "Tampilkan Semua" : "Tampilkan Hanya Selisih"}
                </Button>
              </div>
              
              <Button 
                className="bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600"
                disabled={stocktakeItems.length === 0}
                onClick={handleSaveStocktake}
              >
                Simpan Stock Opname
              </Button>
            </div>
            
            <div ref={stocktakeTableRef}>
              {/* Tabel stock opname dengan batch number dan manufacturer sebagai kolom read-only */}
              {stocktakeItems.length > 0 ? (
                <div className="border rounded-md overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nama Produk</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead>No. Batch</TableHead>
                        <TableHead>Pabrikan</TableHead>
                        <TableHead>Kadaluarsa</TableHead>
                        <TableHead className="text-right">Stok Sistem</TableHead>
                        <TableHead>Stok Fisik</TableHead>
                        <TableHead className="text-right">Selisih</TableHead>
                        <TableHead className="w-[180px]">Alasan & Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.productName}</TableCell>
                          <TableCell>{item.sku}</TableCell>
                          <TableCell>{item.unit}</TableCell>
                          <TableCell>
                            <div className="px-2 py-1 text-sm bg-amber-50 border border-amber-100 rounded text-amber-800 font-medium">
                              {item.batchNumber || '-'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="px-2 py-1 text-sm bg-amber-50 border border-amber-100 rounded text-amber-800 font-medium">
                              {item.manufacturer || '-'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="px-2 py-1 text-sm bg-amber-50 border border-amber-100 rounded text-amber-800 font-medium">
                              {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString('id-ID', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric'
                              }) : '-'}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">{item.systemStock}</TableCell>
                          <TableCell>
                            <Input 
                              type="number" 
                              value={item.physicalStock}
                              onChange={(e) => handleUpdatePhysicalStock(item.id, parseInt(e.target.value))}
                              className="w-20 text-right"
                              min="0"
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <span className={item.hasVariance ? 'text-red-600 font-medium' : ''}>
                              {item.variance}
                            </span>
                          </TableCell>
                          <TableCell>
                            {item.hasVariance && (
                              <div className="flex items-center gap-2 mb-2">
                                <Input
                                  placeholder="Alasan"
                                  value={item.reason || ''}
                                  onChange={(e) => handleUpdateReason(item.id, e.target.value)}
                                  className="flex-1 min-w-0"
                                />
                              </div>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveItem(item.id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <FaTrash className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center border rounded-md bg-muted/20">
                  <FaClipboardCheck className="h-12 w-12 text-muted mb-4" />
                  <h3 className="text-lg font-medium">Belum ada item</h3>
                  <p className="text-sm text-muted-foreground mt-2 max-w-md">
                    Klik tombol "Tambah Item Demo" untuk menambahkan item contoh ke form stock opname
                  </p>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="history">
            <Card className="shadow-md">
              <CardHeader className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 relative pb-4">
                <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-gradient-to-br from-orange-400/30 to-amber-400/30 blur-xl"></div>
                <CardTitle>Riwayat Stock Opname</CardTitle>
                <CardDescription>Daftar stock opname yang telah dilakukan sebelumnya</CardDescription>
              </CardHeader>
              
              <CardContent className="pt-6">
                <div className="rounded-md bg-amber-50 p-4 border border-amber-200 mb-6">
                  <div className="flex gap-3">
                    <div className="mt-0.5 text-amber-600">
                      <FaSearch size={18} />
                    </div>
                    <div>
                      <h4 className="font-medium text-amber-800 mb-1">Informasi</h4>
                      <p className="text-amber-700 text-sm">
                        Fitur riwayat stock opname sedang dalam pengembangan. Segera hadir pada pembaruan berikutnya.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Dialog Sukses Penyimpanan */}
      <Dialog open={showSaveSuccess} onOpenChange={setShowSaveSuccess}>
        <DialogContent className="sm:max-w-[500px]" style={{
          background: "white",
          backgroundImage: "radial-gradient(circle at 100% 0%, rgba(255, 153, 51, 0.05) 30%, transparent 70%), radial-gradient(circle at 0% 100%, rgba(255, 191, 0, 0.05) 30%, transparent 70%)",
        }}>
          <div className="absolute -right-3 -top-3 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-green-400/40 to-emerald-400/40 blur-xl"></div>
          <div className="absolute -left-5 -bottom-5 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-green-400/40 to-emerald-400/40 blur-xl"></div>
          
          <DialogHeader className="relative">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-green-500 to-emerald-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <DialogTitle className="text-center text-xl">Stock Opname Berhasil Disimpan</DialogTitle>
            <DialogDescription className="text-center">
              Stock Opname dengan nomor <span className="font-mono font-bold">{savedStocktakeId}</span> telah berhasil disimpan.
            </DialogDescription>
          </DialogHeader>
          
          <div className="my-4 rounded-md border border-green-200 bg-green-50 p-4 text-center text-green-800">
            <p className="mb-1 text-sm">Stok sistem akan diperbarui berdasarkan data stok fisik yang telah diinput.</p>
            <p className="text-xs" suppressHydrationWarning>Waktu: {new Date().toLocaleString('id-ID')}</p>
          </div>
          
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              className="w-full border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-800 sm:w-auto"
            >
              <FaPrint className="mr-2 h-4 w-4" />
              Preview & Print
            </Button>
            <Button
              type="button"
              className="w-full bg-gradient-to-r from-orange-400 to-amber-500 text-white hover:from-orange-500 hover:to-amber-600 sm:w-auto"
              onClick={handleNavigateToAdjustment}
            >
              <FaExchangeAlt className="mr-2 h-4 w-4" />
              Buat Penyesuaian Stok
            </Button>
            <Button
              type="button"
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600 sm:w-auto"
              onClick={() => setShowSaveSuccess(false)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Selesai
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </InventoryLayout>
  );
};

export default StocktakePage;
