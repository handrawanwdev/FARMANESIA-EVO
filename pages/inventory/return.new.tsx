import React, { useState, useMemo } from "react";
import { NextPage } from "next";
import dynamic from 'next/dynamic';
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { inventoryReturnService } from "@/modules/inventory/services/return-service";
import { format } from "date-fns";
import { id } from "date-fns/locale";

// Lazy load dialog component untuk optimasi
const Dialog = dynamic(() => import('@/components/ui/dialog').then(mod => mod.Dialog), { ssr: false });
const DialogContent = dynamic(() => import('@/components/ui/dialog').then(mod => mod.DialogContent), { ssr: false });
const DialogHeader = dynamic(() => import('@/components/ui/dialog').then(mod => mod.DialogHeader), { ssr: false });
const DialogTitle = dynamic(() => import('@/components/ui/dialog').then(mod => mod.DialogTitle), { ssr: false });
const DialogFooter = dynamic(() => import('@/components/ui/dialog').then(mod => mod.DialogFooter), { ssr: false });

// Lazy load icons untuk optimasi
import { 
  FaBoxes, 
  FaSearch, 
  FaUndo,
  FaBoxOpen,
  FaExclamationTriangle,
  FaPlus,
  FaSave,
  FaTrash,
} from "react-icons/fa";

const ReturnPage: NextPage = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<string>("create");
  
  // Form state
  const [returnType, setReturnType] = useState<string>("supplier");
  const [supplier, setSupplier] = useState<string>("");
  const [reference, setReference] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [returnItems, setReturnItems] = useState<Array<any>>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  
  // Product selection modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("");
  const [condition, setCondition] = useState("damaged");
  
  // Mock suppliers
  const suppliers = useMemo(() => [
    { id: "1", name: "PT Pharma Utama" },
    { id: "2", name: "Kimia Farma" },
    { id: "3", name: "Apotek Medika" }
  ], []);
  
  // Mock products
  const products = useMemo(() => [
    { 
      id: "1", 
      name: "Paracetamol 500mg", 
      sku: "PCM500", 
      batch: "PCM-001", 
      expiry: "2026-12-31", 
      price: 5000 
    },
    { 
      id: "2", 
      name: "Amoxicillin 500mg", 
      sku: "AMX500", 
      batch: "AMX-002", 
      expiry: "2025-05-15", 
      price: 15000 
    },
    { 
      id: "3", 
      name: "Vitamin C 1000mg", 
      sku: "VTC1000", 
      batch: "VTC-003", 
      expiry: "2027-01-10", 
      price: 25000 
    }
  ], []);
  
  // Add item to return
  const addItemToReturn = () => {
    if (!selectedProduct) return;
    
    const newItem = {
      id: `item-${Date.now()}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      productSku: selectedProduct.sku,
      batch: selectedProduct.batch,
      expiryDate: selectedProduct.expiry,
      quantity: quantity,
      unitPrice: selectedProduct.price,
      subtotal: selectedProduct.price * quantity,
      reason: reason,
      condition: condition
    };
    
    setReturnItems([...returnItems, newItem]);
    resetProductForm();
    setShowProductModal(false);
    
    toast({
      title: "Item ditambahkan",
      description: `${selectedProduct.name} telah ditambahkan ke retur.`,
    });
  };
  
  // Remove item from return
  const removeItem = (itemId: string) => {
    setReturnItems(returnItems.filter(item => item.id !== itemId));
  };
  
  // Reset product form
  const resetProductForm = () => {
    setSelectedProduct(null);
    setQuantity(1);
    setReason("");
    setCondition("damaged");
  };
  
  // Save return
  const saveReturn = async () => {
    if (returnItems.length === 0) {
      toast({
        title: "Error",
        description: "Harap tambahkan minimal 1 item untuk retur.",
        variant: "destructive"
      });
      return;
    }
    
    // Calculate totals
    const subtotal = returnItems.reduce((total, item) => total + item.subtotal, 0);
    
    try {
      // Generate return number tanpa perlu memanggil server
      const date = new Date();
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const random = Math.floor(Math.random() * 9000) + 1000;
      const returnNumber = `RET/${year}/${month}/${random}`;
      
      const returnData = {
        returnNumber,
        date: new Date().toISOString(),
        returnType: returnType as any,
        supplierId: supplier,
        supplierName: suppliers.find(s => s.id === supplier)?.name,
        referenceNumber: reference,
        notes: notes,
        status: 'pending' as any,
        items: returnItems,
        subtotal: subtotal,
        tax: 0,
        discount: 0,
        total: subtotal,
        createdBy: "admin"
      };
      
      const response = await inventoryReturnService.createReturn(returnData);
      
      if (response.success) {
        toast({
          title: "Berhasil",
          description: "Retur barang berhasil dibuat.",
        });
        
        // Reset form
        setReturnType("supplier");
        setSupplier("");
        setReference("");
        setNotes("");
        setReturnItems([]);
      } else {
        toast({
          title: "Gagal",
          description: response.message || "Gagal membuat retur barang.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error creating return:', error);
      toast({
        title: "Error",
        description: "Terjadi kesalahan saat menyimpan retur.",
        variant: "destructive"
      });
    }
  };
  
  // Format currency - memoized untuk optimasi
  const formatCurrency = useMemo(() => {
    const formatter = new Intl.NumberFormat('id-ID', { 
      style: 'currency', 
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
    
    return (amount: number) => formatter.format(amount);
  }, []);
  
  // Calculate total
  const calculateTotal = () => {
    return returnItems.reduce((total, item) => total + item.subtotal, 0);
  };
  
  // Memoize header navigation untuk mengurangi re-rendering
  const headerNavigation = useMemo(() => (
    <div className="flex space-x-1 overflow-x-auto py-2 px-2 scrollbar-hide">
      <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory">
        <span className="mr-1.5">
          <FaBoxes className="w-4 h-4" />
        </span>
        <span>Beranda</span>
      </a>
      
      <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/products">
        <span className="mr-1.5">
          <FaBoxOpen className="w-4 h-4" />
        </span>
        <span>Produk</span>
      </a>
      
      <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm bg-gradient-to-r from-red-500 to-orange-400 text-white" href="/inventory/return">
        <span className="mr-1.5">
          <FaUndo className="w-4 h-4" />
        </span>
        <span>Retur</span>
      </a>
    </div>
  ), []);
  
  // Memoize form content untuk mengurangi re-rendering
  const formContent = useMemo(() => (
    <Card className="border-red-200 shadow-sm hover:shadow-md transition-shadow duration-200">
      <CardHeader className="border-b bg-gradient-to-r from-red-500 to-orange-400 text-white">
        <CardTitle className="flex items-center">
          <FaUndo className="mr-2" /> Form Retur
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="returnType">Tipe Retur</Label>
          <Select value={returnType} onValueChange={setReturnType}>
            <SelectTrigger id="returnType" className="border-red-200 focus-visible:ring-red-500">
              <SelectValue placeholder="Pilih tipe retur" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="supplier">Retur ke Supplier</SelectItem>
              <SelectItem value="damaged">Barang Rusak</SelectItem>
              <SelectItem value="expired">Barang Kadaluarsa</SelectItem>
              <SelectItem value="other">Lainnya</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {returnType === 'supplier' && (
          <div className="space-y-2">
            <Label htmlFor="supplier">Supplier</Label>
            <Select value={supplier} onValueChange={setSupplier}>
              <SelectTrigger id="supplier" className="border-red-200 focus-visible:ring-red-500">
                <SelectValue placeholder="Pilih supplier" />
              </SelectTrigger>
              <SelectContent>
                {suppliers.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        
        <div className="space-y-2">
          <Label htmlFor="reference">Nomor Referensi (Opsional)</Label>
          <Input
            id="reference"
            placeholder="Nomor penerimaan/faktur"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className="border-red-200 focus-visible:ring-red-500"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="notes">Catatan</Label>
          <Textarea
            id="notes"
            placeholder="Catatan tentang retur"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="min-h-[80px] border-red-200 focus-visible:ring-red-500"
          />
        </div>
        
        <div className="pt-2">
          <Button 
            onClick={saveReturn} 
            className="w-full bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500"
          >
            <FaSave className="mr-2" /> Simpan Retur
          </Button>
        </div>
      </CardContent>
    </Card>
  ), [returnType, supplier, reference, notes, suppliers, saveReturn]);
  
  // Memoize summary card untuk mengurangi re-rendering
  const summaryCard = useMemo(() => (
    <Card className="border-red-200 shadow-sm mt-4">
      <CardHeader className="border-b bg-gradient-to-r from-red-50 to-orange-50 py-3">
        <CardTitle className="text-base text-gray-800">Ringkasan Retur</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Total Item:</span>
            <span className="font-medium">{returnItems.length} item</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Total Kuantitas:</span>
            <span className="font-medium">{returnItems.reduce((total, item) => total + item.quantity, 0)} pcs</span>
          </div>
          <div className="border-t border-dashed border-gray-200 my-2 pt-2">
            <div className="flex justify-between font-medium">
              <span className="text-gray-800">Total Retur:</span>
              <span className="text-red-600">{formatCurrency(calculateTotal())}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  ), [returnItems, formatCurrency, calculateTotal]);
  
  return (
    <DashboardLayout>
      <div className="flex flex-col">
        <Breadcrumbs
          items={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "Inventori", href: "/inventory" },
            { title: "Retur Barang", href: "/inventory/return" },
            { title: "Buat Retur Baru", href: "/inventory/return.new" },
          ]}
          className="p-6 pb-0"
        />
        
        <div className="px-6 pt-2 space-y-4">
          {/* Menu Navigasi Horizontal */}
          {headerNavigation}
          
          <h2 className="text-2xl font-semibold text-gray-800 mt-4">
            Buat Retur Barang Baru
          </h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form Retur */}
            <div className="lg:col-span-1">
              {formContent}
              {summaryCard}
            </div>
            
            {/* Item Retur */}
            <div className="lg:col-span-2">
              <Card className="border-red-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardHeader className="border-b bg-gradient-to-r from-red-500 to-orange-400 text-white flex flex-row justify-between items-center">
                  <CardTitle className="flex items-center">
                    <FaBoxOpen className="mr-2" /> Item Retur
                  </CardTitle>
                  <Button 
                    size="sm" 
                    variant="secondary" 
                    onClick={() => setShowProductModal(true)}
                    className="bg-white/20 hover:bg-white/30 text-white border-white/40"
                  >
                    <FaPlus className="mr-1.5 h-3 w-3" /> Tambah Item
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  {returnItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                      <FaExclamationTriangle className="h-10 w-10 text-orange-400 mb-3" />
                      <h3 className="text-lg font-medium text-gray-900">Belum ada item</h3>
                      <p className="mt-1 text-sm text-gray-500 max-w-md">
                        Anda belum menambahkan item ke retur ini. Klik tombol "Tambah Item" untuk mulai menambahkan produk.
                      </p>
                      <Button 
                        onClick={() => setShowProductModal(true)} 
                        className="mt-4 bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500"
                      >
                        <FaPlus className="mr-1.5 h-3 w-3" /> Tambah Item
                      </Button>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                        <TableRow>
                          <TableHead className="w-[300px]">Produk</TableHead>
                          <TableHead>Batch</TableHead>
                          <TableHead>Kadaluarsa</TableHead>
                          <TableHead className="text-center">Qty</TableHead>
                          <TableHead className="text-right">Harga</TableHead>
                          <TableHead className="text-right">Subtotal</TableHead>
                          <TableHead className="text-center w-[80px]">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {returnItems.map((item) => (
                          <TableRow key={item.id} className="hover:bg-red-50">
                            <TableCell className="font-medium">
                              <div>
                                <p className="font-medium text-gray-800">{item.productName}</p>
                                <p className="text-xs text-gray-500">SKU: {item.productSku}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
                                    {item.reason}
                                  </Badge>
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>{item.batch}</TableCell>
                            <TableCell>{item.expiryDate}</TableCell>
                            <TableCell className="text-center">{item.quantity}</TableCell>
                            <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                            <TableCell className="text-right font-medium">{formatCurrency(item.subtotal)}</TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeItem(item.id)}
                                className="h-8 w-8 text-gray-500 hover:text-red-600 hover:bg-red-50"
                              >
                                <FaTrash className="h-4 w-4" />
                                <span className="sr-only">Hapus</span>
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      
      {/* Product Selection Modal - Lazy loaded */}
      {showProductModal && (
        <Dialog open={showProductModal} onOpenChange={setShowProductModal}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Tambah Item Retur</DialogTitle>
            </DialogHeader>
            
            {/* Search Products */}
            <div className="mb-4">
              <div className="relative">
                <Input
                  placeholder="Cari produk berdasarkan nama atau SKU"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 border-red-200 focus-visible:ring-red-500"
                />
                <FaSearch className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              </div>
            </div>
            
            {/* Product List */}
            <div className="border rounded-md border-gray-200 overflow-hidden">
              <Table>
                <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                  <TableRow>
                    <TableHead className="w-[40px]"></TableHead>
                    <TableHead>Produk</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Kadaluarsa</TableHead>
                    <TableHead className="text-right">Harga</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products
                    .filter(p => 
                      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                      p.sku.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((product) => (
                      <TableRow 
                        key={product.id} 
                        className={`hover:bg-red-50 cursor-pointer ${selectedProduct?.id === product.id ? 'bg-red-50' : ''}`}
                        onClick={() => setSelectedProduct(product)}
                      >
                        <TableCell>
                          <div className={`h-4 w-4 rounded-full border ${selectedProduct?.id === product.id ? 'bg-red-500 border-red-500' : 'border-gray-300'}`}>
                            {selectedProduct?.id === product.id && (
                              <div className="h-full w-full flex items-center justify-center text-white">
                                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-800">{product.name}</p>
                            <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                          </div>
                        </TableCell>
                        <TableCell>{product.batch}</TableCell>
                        <TableCell>{product.expiry}</TableCell>
                        <TableCell className="text-right">{formatCurrency(product.price)}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
            
            {/* Product Details Form */}
            {selectedProduct && (
              <div className="space-y-4 mt-4 border-t border-gray-200 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Jumlah</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="border-red-200 focus-visible:ring-red-500"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="condition">Kondisi</Label>
                    <Select value={condition} onValueChange={setCondition}>
                      <SelectTrigger id="condition" className="border-red-200 focus-visible:ring-red-500">
                        <SelectValue placeholder="Pilih kondisi" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="damaged">Rusak</SelectItem>
                        <SelectItem value="expired">Kadaluarsa</SelectItem>
                        <SelectItem value="wrong_item">Salah Item</SelectItem>
                        <SelectItem value="excess">Kelebihan Stok</SelectItem>
                        <SelectItem value="recall">Recall Produk</SelectItem>
                        <SelectItem value="other">Lainnya</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="reason">Alasan Retur</Label>
                  <Textarea
                    id="reason"
                    placeholder="Alasan mengembalikan produk ini"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="min-h-[80px] border-red-200 focus-visible:ring-red-500"
                  />
                </div>
              </div>
            )}
            
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowProductModal(false);
                  resetProductForm();
                }}
                className="border-red-200 text-gray-700 hover:bg-red-50"
              >
                Batal
              </Button>
              <Button 
                onClick={addItemToReturn} 
                disabled={!selectedProduct || quantity < 1 || !reason}
                className="bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500"
              >
                Tambahkan Item
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </DashboardLayout>
  );
};

export default ReturnPage;
