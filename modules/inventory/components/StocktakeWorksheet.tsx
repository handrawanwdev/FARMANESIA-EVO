import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FaBoxOpen,
  FaArrowUp,
  FaArrowDown,
  FaTrash,
  FaEdit,
  FaSave,
  FaFileExcel,
  FaPrint,
  FaExchangeAlt,
  FaSpinner,
  FaBoxes,
  FaClipboardCheck,
  FaTimes,
  FaPlus
} from "react-icons/fa";
import { useToast } from "@/components/ui/use-toast";

// Interface for stock opname item
interface StocktakeItem {
  id: string;
  productName: string;
  sku: string;
  unit: string;
  locationId: string;
  locationName: string;
  categoryId?: string;
  categoryName?: string;
  systemStock: number;
  physicalStock: number;
  variance: number;
  hasVariance: boolean;
  reason?: string;
  notes?: string;
  batchNumber?: string;
  expiryDate?: Date;
}

// Mock data for variance reasons
const varianceReasons = [
  { id: "damage", name: "Rusak/Hancur" },
  { id: "expired", name: "Kadaluarsa" },
  { id: "theft", name: "Kehilangan/Pencurian" },
  { id: "admin_error", name: "Kesalahan Administrasi" },
  { id: "not_received", name: "Belum Diterima" },
  { id: "return", name: "Retur ke Supplier" },
  { id: "miscounted", name: "Kesalahan Hitung" },
  { id: "other", name: "Lainnya" },
];

interface StocktakeWorksheetProps {
  items: StocktakeItem[];
  onUpdateItem: (itemId: string, physicalStock: number, reason?: string) => void;
  onRemoveItem: (itemId: string) => void;
  onAddNewProduct: (product: any) => void;
  onSave: () => void;
  onPrint: () => void;
  onExport: () => void;
  isLoading?: boolean;
  products?: any[];
}

const StocktakeWorksheet: React.FC<StocktakeWorksheetProps> = ({
  items,
  onUpdateItem,
  onRemoveItem,
  onAddNewProduct,
  onSave,
  onPrint,
  onExport,
  isLoading = false,
  products = []
}) => {
  const { toast } = useToast();
  const [showOnlyVariance, setShowOnlyVariance] = useState<boolean>(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editedPhysicalStock, setEditedPhysicalStock] = useState<number>(0);
  const [editedReason, setEditedReason] = useState<string>("");
  const [showNewProductForm, setShowNewProductForm] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const [newProductPhysicalStock, setNewProductPhysicalStock] = useState<number>(0);
  const [newProductBatch, setNewProductBatch] = useState<string>("");
  const [newProductExpiryDate, setNewProductExpiryDate] = useState<string>("");
  const [newProductReason, setNewProductReason] = useState<string>("");
  const [newProductNotes, setNewProductNotes] = useState<string>("");

  // Compute statistics
  const totalItems = items.length;
  const itemsWithVariance = items.filter(item => item.hasVariance).length;
  const totalVarianceValue = items.reduce((sum, item) => sum + Math.abs(item.variance), 0);
  
  // Filter items based on showOnlyVariance flag
  const filteredItems = showOnlyVariance 
    ? items.filter(item => item.hasVariance)
    : items;

  const handleStartEdit = (item: StocktakeItem) => {
    setEditingItemId(item.id);
    setEditedPhysicalStock(item.physicalStock);
    setEditedReason(item.reason || "");
  };

  const handleSaveEdit = (itemId: string) => {
    onUpdateItem(itemId, editedPhysicalStock, editedReason || (editedReason === "" ? undefined : editedReason));
    setEditingItemId(null);
    toast({
      title: "Item Diperbarui",
      description: "Data stok fisik berhasil diperbarui",
    });
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
  };

  return (
    <div className="space-y-6">
      {/* Stats cards with decorative elements */}
      <div className="relative bg-gradient-to-r from-orange-500 to-amber-600 rounded-lg p-5 mb-6 shadow-md overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 rounded-full bg-white/10 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 -mb-6 -ml-6 w-24 h-24 rounded-full bg-white/10 blur-xl"></div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
          <div className="bg-white/95 rounded-lg p-4 shadow-sm backdrop-blur-sm hover:shadow-md transition-all">
            <div className="flex items-center mb-2">
              <div className="rounded-full bg-gradient-to-r from-orange-500 to-amber-600 p-2 mr-3">
                <FaBoxOpen className="h-4 w-4 text-white" />
              </div>
              <span className="font-medium text-gray-700">Total Produk</span>
            </div>
            <div className="text-3xl font-bold text-gray-800">{totalItems}</div>
            <p className="text-xs text-gray-500 mt-1">Produk dalam Stock Opname</p>
          </div>
          
          <div className="bg-white/95 rounded-lg p-4 shadow-sm backdrop-blur-sm hover:shadow-md transition-all">
            <div className="flex items-center mb-2">
              <div className="rounded-full bg-gradient-to-r from-orange-500 to-amber-600 p-2 mr-3">
                <FaExchangeAlt className="h-4 w-4 text-white" />
              </div>
              <span className="font-medium text-gray-700">Selisih Produk</span>
            </div>
            <div className="text-3xl font-bold text-gray-800">{itemsWithVariance}</div>
            <p className="text-xs text-gray-500 mt-1">Produk dengan selisih stok</p>
          </div>
          
          <div className="bg-white/95 rounded-lg p-4 shadow-sm backdrop-blur-sm hover:shadow-md transition-all">
            <div className="flex items-center mb-2">
              <div className="rounded-full bg-gradient-to-r from-orange-500 to-amber-600 p-2 mr-3">
                <FaBoxes className="h-4 w-4 text-white" />
              </div>
              <span className="font-medium text-gray-700">Total Selisih</span>
            </div>
            <div className="text-3xl font-bold text-gray-800">{totalVarianceValue}</div>
            <p className="text-xs text-gray-500 mt-1">Total unit dengan selisih</p>
          </div>
        </div>
      </div>
      
      {/* Stock opname worksheet with improved styling */}
      <Card className="border-0 shadow-sm mb-4 overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-600"></div>
        <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-orange-50 to-amber-50 border-b">
          <CardTitle className="text-lg font-medium flex items-center">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-amber-600 mr-3">
              <FaClipboardCheck className="h-4 w-4 text-white" />
            </div>
            Lembar Kerja Stock Opname
          </CardTitle>
          <div className="flex items-center space-x-2">
            <div className="flex items-center bg-white p-1.5 px-3 rounded-full shadow-sm">
              <Checkbox 
                id="show-variance" 
                checked={showOnlyVariance}
                onCheckedChange={(checked: boolean) => setShowOnlyVariance(checked)}
                className="mr-2"
              />
              <Label htmlFor="show-variance" className="text-sm">Tampilkan hanya yang selisih</Label>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {filteredItems.length > 0 ? (
            <div className="border rounded-md overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow className="border-b border-gray-200">
                    <TableHead className="w-[240px] py-3 font-semibold text-orange-950">Nama Produk</TableHead>
                    <TableHead className="w-[100px] py-3 font-semibold text-orange-950">SKU</TableHead>
                    <TableHead className="w-[120px] py-3 font-semibold text-orange-950">Lokasi</TableHead>
                    <TableHead className="w-[100px] py-3 text-right font-semibold text-orange-950">Stok Sistem</TableHead>
                    <TableHead className="w-[100px] py-3 text-right font-semibold text-orange-950">Stok Fisik</TableHead>
                    <TableHead className="w-[100px] py-3 text-center font-semibold text-orange-950">Selisih</TableHead>
                    <TableHead className="w-[150px] py-3 font-semibold text-orange-950">Alasan</TableHead>
                    <TableHead className="w-[120px] py-3 text-center font-semibold text-orange-950">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.map((item) => (
                    <TableRow key={item.id} className={`${item.hasVariance ? "bg-orange-50" : ""} hover:bg-orange-50/50 transition-colors`}>
                      <TableCell className="py-3 font-medium border-b border-gray-100">
                        <div className="font-medium">{item.productName}</div>
                        <div className="flex gap-3 mt-1">
                          {item.batchNumber && (
                            <div className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full inline-flex items-center">
                              <span className="font-medium">Batch:</span>&nbsp;{item.batchNumber}
                            </div>
                          )}
                          {item.expiryDate && (
                            <div className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full inline-flex items-center">
                              <span className="font-medium">Exp:</span>&nbsp;{new Date(item.expiryDate).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="py-3 border-b border-gray-100 font-mono text-sm text-gray-600">{item.sku}</TableCell>
                      <TableCell className="py-3 border-b border-gray-100">{item.locationName}</TableCell>
                      <TableCell className="py-3 border-b border-gray-100 text-right font-medium">{item.systemStock}</TableCell>
                      <TableCell className="py-3 border-b border-gray-100 text-right">
                        {editingItemId === item.id ? (
                          <div className="px-1">
                            <Input
                              type="number"
                              value={editedPhysicalStock}
                              onChange={(e) => setEditedPhysicalStock(Number(e.target.value))}
                              className="w-full text-right h-9 border-orange-200 focus:border-orange-500 focus:ring-orange-500"
                              autoFocus
                            />
                          </div>
                        ) : (
                          <span className="font-medium">{item.physicalStock}</span>
                        )}
                      </TableCell>
                      <TableCell className="py-3 border-b border-gray-100">
                        <div className="flex items-center justify-center">
                          {item.variance > 0 ? (
                            <Badge className="bg-green-100 text-green-800 px-2.5 py-1 font-medium hover:bg-green-100">
                              <FaArrowUp className="text-green-500 mr-1.5 h-3 w-3" />
                              +{item.variance}
                            </Badge>
                          ) : item.variance < 0 ? (
                            <Badge className="bg-red-100 text-red-800 px-2.5 py-1 font-medium hover:bg-red-100">
                              <FaArrowDown className="text-red-500 mr-1.5 h-3 w-3" />
                              {item.variance}
                            </Badge>
                          ) : (
                            <span className="text-gray-400 font-medium">0</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="py-3 border-b border-gray-100">
                        {editingItemId === item.id ? (
                          <div className="px-1">
                            <Select value={editedReason} onValueChange={(value) => setEditedReason(value)}>
                              <SelectTrigger className="w-full h-9 border-orange-200">
                                <SelectValue placeholder="Pilih Alasan" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">-- Pilih Alasan --</SelectItem>
                                {varianceReasons.map((reason) => (
                                  <SelectItem key={reason.id} value={reason.id}>
                                    {reason.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        ) : (
                          <div className="px-2 py-1 rounded-md bg-gray-50 text-sm">
                            {item.reason ? varianceReasons.find(r => r.id === item.reason)?.name || item.reason : "-"}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="py-3 border-b border-gray-100 text-center">
                        {editingItemId === item.id ? (
                          <div className="flex space-x-2 justify-center">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0 rounded-full border-orange-500 text-orange-500 hover:bg-orange-50"
                              onClick={() => handleSaveEdit(item.id)}
                              title="Simpan"
                            >
                              <FaSave className="h-3.5 w-3.5" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0 rounded-full text-gray-500 hover:bg-gray-50"
                              onClick={handleCancelEdit}
                              title="Batal"
                            >
                              <FaTimes className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex space-x-2 justify-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 rounded-full text-orange-500 hover:bg-orange-50 hover:text-orange-600"
                              onClick={() => handleStartEdit(item)}
                              title="Edit"
                            >
                              <FaEdit className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 rounded-full text-red-500 hover:bg-red-50 hover:text-red-600"
                              onClick={() => {
                                onRemoveItem(item.id);
                                toast({
                                  title: "Item Dihapus",
                                  description: "Item berhasil dihapus dari daftar",
                                });
                              }}
                              title="Hapus"
                            >
                              <FaTrash className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                {showNewProductForm && (
                  <TableFooter>
                    <TableRow className="bg-orange-50/70 border-t-2 border-orange-100">
                      <TableCell className="py-3 border-b border-gray-100">
                        <div className="relative">
                          <Input 
                            value={searchTerm}
                            onChange={(e) => {
                              setSearchTerm(e.target.value);
                              if (e.target.value.length >= 2) {
                                const filtered = products.filter(p => 
                                  p.name.toLowerCase().includes(e.target.value.toLowerCase()) || 
                                  (p.sku?.toLowerCase() || '').includes(e.target.value.toLowerCase())
                                );
                                setFilteredProducts(filtered);
                              } else {
                                setFilteredProducts([]);
                              }
                            }}
                            placeholder="Ketik nama produk (min. 2 karakter)"
                            className="w-full border-orange-200 focus:border-orange-500 focus:ring-orange-500"
                          />
                          {filteredProducts.length > 0 && searchTerm.length >= 2 && !selectedProduct && (
                            <div className="absolute z-50 w-full mt-1 bg-white rounded-md shadow-lg max-h-40 overflow-auto border border-orange-100">
                              <div className="p-2 text-xs text-gray-500 border-b bg-orange-50">
                                Ditemukan {filteredProducts.length} produk
                              </div>
                              <ul className="py-1">
                                {filteredProducts.map((product) => (
                                  <li
                                    key={product.id}
                                    className="px-3 py-2 hover:bg-orange-50 cursor-pointer text-sm transition-colors"
                                    onClick={() => {
                                      setSelectedProduct(product);
                                      setSearchTerm(product.name);
                                      setFilteredProducts([]);
                                    }}
                                  >
                                    <div className="font-medium">{product.name}</div>
                                    <div className="text-xs text-gray-500 flex gap-2">
                                      <span className="font-mono">{product.sku}</span>
                                      <span>{product.unit}</span>
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {selectedProduct && <div className="mt-1 text-xs text-orange-600">✓ Produk terpilih</div>}
                        </div>
                      </TableCell>
                      <TableCell className="py-3 border-b border-gray-100">
                        {selectedProduct?.sku || '-'}
                      </TableCell>
                      <TableCell className="py-3 border-b border-gray-100">
                        <Select onValueChange={(value) => console.log(value)}>
                          <SelectTrigger className="w-full h-9 border-orange-200">
                            <SelectValue placeholder="Pilih Lokasi" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="loc1">Rak Utama</SelectItem>
                            <SelectItem value="loc2">Rak Sekunder</SelectItem>
                            <SelectItem value="loc3">Lemari Narkotika</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="py-3 text-right border-b border-gray-100">
                        <Input 
                          type="number" 
                          value="0" 
                          disabled
                          className="w-full text-right h-9 border-orange-200"
                        />
                      </TableCell>
                      <TableCell className="py-3 text-right border-b border-gray-100">
                        <Input 
                          type="number" 
                          value={newProductPhysicalStock} 
                          onChange={(e) => setNewProductPhysicalStock(Number(e.target.value))}
                          className="w-full text-right h-9 border-orange-200 focus:border-orange-500 focus:ring-orange-500"
                        />
                      </TableCell>
                      <TableCell className="py-3 text-center border-b border-gray-100">
                        <Badge variant="outline" className="bg-green-100 border-green-300 text-green-700">
                          <FaArrowUp className="mr-1 h-2.5 w-2.5" />
                          {newProductPhysicalStock}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-3 border-b border-gray-100">
                        <div className="flex flex-col space-y-2">
                          <Input 
                            type="text" 
                            value={newProductBatch} 
                            onChange={(e) => setNewProductBatch(e.target.value)}
                            placeholder="No. Batch"
                            className="w-full h-9 border-orange-200 focus:border-orange-500 focus:ring-orange-500 mb-1"
                          />
                          <Input 
                            type="date" 
                            value={newProductExpiryDate} 
                            onChange={(e) => setNewProductExpiryDate(e.target.value)}
                            className="w-full h-9 border-orange-200 focus:border-orange-500 focus:ring-orange-500"
                          />
                          <Select onValueChange={(value) => setNewProductReason(value)}>
                            <SelectTrigger className="w-full h-9 border-orange-200 mt-1">
                              <SelectValue placeholder="Alasan" />
                            </SelectTrigger>
                            <SelectContent>
                              {varianceReasons.map((reason) => (
                                <SelectItem key={reason.id} value={reason.id}>
                                  {reason.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </TableCell>
                      <TableCell className="py-3 text-center border-b border-gray-100">
                        <div className="flex space-x-2 justify-center">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 rounded-full border-orange-500 text-orange-500 hover:bg-orange-50"
                            onClick={() => {
                              if (selectedProduct) {
                                onAddNewProduct({
                                  productId: selectedProduct.id,
                                  productName: selectedProduct.name,
                                  sku: selectedProduct.sku,
                                  unit: selectedProduct.unit,
                                  physicalStock: newProductPhysicalStock,
                                  batchNumber: newProductBatch,
                                  expiryDate: newProductExpiryDate,
                                  reason: newProductReason,
                                  notes: newProductNotes
                                });
                                setShowNewProductForm(false);
                                setSelectedProduct(null);
                                setSearchTerm("");
                                setNewProductPhysicalStock(0);
                                setNewProductBatch("");
                                setNewProductExpiryDate("");
                                setNewProductReason("");
                                setNewProductNotes("");
                              } else {
                                toast({
                                  title: "Produk belum dipilih",
                                  description: "Silakan pilih produk terlebih dahulu",
                                  variant: "destructive"
                                });
                              }
                            }}
                            title="Simpan"
                          >
                            <FaSave className="h-3.5 w-3.5" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0 rounded-full text-gray-500 hover:bg-gray-50"
                            onClick={() => {
                              setShowNewProductForm(false);
                              setSelectedProduct(null);
                              setSearchTerm("");
                              setNewProductPhysicalStock(0);
                              setNewProductBatch("");
                              setNewProductExpiryDate("");
                              setNewProductReason("");
                              setNewProductNotes("");
                            }}
                            title="Batal"
                          >
                            <FaTimes className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                )}
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 border rounded-md bg-gray-50">
              <FaBoxOpen className="mx-auto h-10 w-10 text-gray-300 mb-3" />
              <p className="text-gray-500">Belum ada produk dalam Stock Opname</p>
              <p className="text-sm text-gray-400 mt-1">Tambahkan produk menggunakan pencarian atau scan barcode</p>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="flex flex-col md:flex-row md:justify-between border-t p-4 bg-gradient-to-r from-orange-50 to-amber-50 gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="bg-gradient-to-r from-orange-100 to-amber-100 text-orange-800 hover:from-orange-200 hover:to-amber-200 border-orange-200 px-3 py-1.5 font-medium">
              <FaBoxOpen className="mr-2 h-3 w-3" /> Total: {totalItems}
            </Badge>
            <Badge variant="outline" className="bg-gradient-to-r from-orange-100 to-amber-100 text-orange-800 hover:from-orange-200 hover:to-amber-200 border-orange-200 px-3 py-1.5 font-medium">
              <FaExchangeAlt className="mr-2 h-3 w-3" /> Selisih: {itemsWithVariance}
            </Badge>
            <Button 
              variant="outline" 
              size="sm" 
              className="bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200 hover:from-orange-100 hover:to-amber-100 text-orange-700"
              onClick={() => setShowNewProductForm(!showNewProductForm)}
            >
              <FaPlus className="mr-2 h-3 w-3" /> 
              {showNewProductForm ? "Batal Tambah Produk" : "Tambah Produk Baru"}
            </Button>
            <Badge variant="outline" className="bg-gradient-to-r from-orange-100 to-amber-100 text-orange-800 hover:from-orange-200 hover:to-amber-200 border-orange-200 px-3 py-1.5 font-medium">
              <FaBoxes className="mr-2 h-3 w-3" /> Total Selisih: {totalVarianceValue}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-2 justify-end">
            <Button
              variant="outline"
              className="border-orange-500 text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-amber-50 hover:border-amber-500 transition-all"
              onClick={onPrint}
              disabled={filteredItems.length === 0}
            >
              <FaPrint className="mr-2 h-4 w-4" />
              Cetak
            </Button>
            <Button
              variant="outline"
              className="border-orange-500 text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-amber-50 hover:border-amber-500 transition-all"
              onClick={onExport}
              disabled={filteredItems.length === 0}
            >
              <FaFileExcel className="mr-2 h-4 w-4" />
              Export Excel
            </Button>
            <Button
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-sm"
              onClick={onSave}
              disabled={filteredItems.length === 0 || isLoading}
            >
              {isLoading ? (
                <>
                  <FaSpinner className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <FaSave className="mr-2 h-4 w-4" />
                  Simpan
                </>
              )}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default StocktakeWorksheet;
