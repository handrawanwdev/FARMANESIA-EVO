import React, { useState, useEffect, useRef } from 'react';
import {
  FaSearch,
  FaPlus,
  FaBoxOpen,
  FaFileInvoice,
  FaExclamationTriangle,
  FaClock,
  FaShippingFast,
  FaMoneyBillWave,
  FaChartLine,
  FaInfoCircle,
  FaSync,
  FaExclamationCircle,
  FaTrash,
  FaClipboardList,
  FaShoppingCart
} from 'react-icons/fa';
import { format, addDays } from 'date-fns';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { fetchDashboardData } from '../../redux/dashboardSlice';
import { createPurchaseOrder } from '../../redux/purchaseOrdersSlice';
import { createPOFromDefekta } from '../../utils/po-creator';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";

// Fungsi format currency lokal untuk menghindari konflik
const formatIDR = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Interface untuk item defekta
interface DefectItem {
  id: string;
  name: string;
  sku: string;
  priority: string; // Diubah dari enum ke string untuk kompatibilitas dengan data API
  quantity: number;
  price: number;
  supplier: string;
  lastPurchasePrice: number;
}

// Interface untuk tampilan defekta by supplier
interface DefectItemsBySupplier {
  [supplier: string]: DefectItem[];
}

// Interface untuk item PO
interface POItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
}

// Interface untuk PO form
interface POForm {
  id: string;
  supplier: string;
  items: POItem[];
}

export function PurchasingRealtimeDashboard() {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const { data, loading, error, lastUpdated } = useAppSelector(state => state.dashboard);
  const searchRef = useRef<HTMLInputElement>(null);
  
  // State untuk mengelola PO form
  const [poForms, setPOForms] = useState<POForm[]>([
    { id: 'po1', supplier: '', items: [] }
  ]);
  const [activeTab, setActiveTab] = useState('po1');
  const [draggedItem, setDraggedItem] = useState<DefectItem | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [defectaActiveTab, setDefectaActiveTab] = useState('all');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedPOId, setProcessedPOId] = useState<string | null>(null);
  const [activeDefektaSupplier, setActiveDefektaSupplier] = useState<string | null>(null);
  
  // Current date and delivery date (7 days later)
  const currentDate = format(new Date(), 'yyyy-MM-dd');
  const deliveryDate = format(addDays(new Date(), 7), 'yyyy-MM-dd');
  
  // Fetch dashboard data on component mount
  useEffect(() => {
    dispatch(fetchDashboardData());
  }, [dispatch]);
  
  // Handle refresh button click
  const handleRefresh = () => {
    dispatch(fetchDashboardData()).unwrap().then(() => {
      toast({
        description: "Data dashboard berhasil diperbarui",
      });
    });
  };
  
  // Mendapatkan semua supplier dari data
  const getAllSuppliers = () => {
    if (!data?.defekta?.suppliers) return [];
    return Object.keys(data.defekta.suppliers);
  };
  
  // Helper untuk mendapatkan suppliers defekta (untuk backward compatibility)
  const getDefektaSuppliers = () => {
    if (!data?.defekta?.suppliers) return [];
    return Object.keys(data.defekta.suppliers);
  };
  
  // Helper untuk mendapatkan total defekta items
  const getTotalDefektaItems = () => {
    if (!data?.defekta) return 0;
    return data.defekta.totalItems || 0;
  };
  
  // Menangani pemilihan supplier defekta
  const handleDefektaSupplierClick = (supplier: string) => {
    setActiveDefektaSupplier(prevSupplier => prevSupplier === supplier ? null : supplier);
  };
  
  // Filter defekta items berdasarkan tab yang aktif
  const getDefectaItems = () => {
    if (!data?.defekta?.suppliers) return [];
    
    if (defectaActiveTab === 'all') {
      // Gabungkan semua item dari semua supplier
      let allItems: DefectItem[] = [];
      Object.values(data.defekta.suppliers).forEach(supplierItems => {
        allItems = [...allItems, ...supplierItems];
      });
      return allItems;
    } else {
      // Return items dari supplier yang dipilih
      return data.defekta.suppliers[defectaActiveTab] || [];
    }
  };
  
  // Hitung total nilai PO
  const calculatePOTotal = (items: POItem[]) => {
    return items.reduce((total, item) => total + (item.quantity * item.price), 0);
  };
  
  // Handle drag start event
  const handleDragStart = (e: React.DragEvent, item: DefectItem) => {
    setDraggedItem(item);
  };
  
  // Handle drag over event
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(true);
  };
  
  // Handle drop event
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, poId: string) => {
    e.preventDefault();
    setIsDragActive(false);
    
    if (!draggedItem) return;
    
    // Add the dragged item to the selected PO
    const updatedForms = poForms.map(form => {
      if (form.id === poId) {
        // Check if item already exists in the PO
        const existingItem = form.items.find(item => item.id === draggedItem.id);
        
        if (existingItem) {
          // Increment quantity if item already exists
          return {
            ...form,
            supplier: form.supplier || draggedItem.supplier, // Set supplier if not already set
            items: form.items.map(item => 
              item.id === draggedItem.id 
                ? { ...item, quantity: item.quantity + 1 } 
                : item
            )
          };
        } else {
          // Add new item to the PO
          return {
            ...form,
            supplier: form.supplier || draggedItem.supplier, // Set supplier if not already set
            items: [...form.items, {
              id: draggedItem.id,
              name: draggedItem.name,
              sku: draggedItem.sku,
              quantity: 1,
              price: draggedItem.price
            }]
          };
        }
      }
      return form;
    });
    
    setPOForms(updatedForms);
    
    toast({
      description: `${draggedItem.name} telah ditambahkan ke PO`,
    });
  };
  
  // Handler untuk menambahkan tab PO baru
  const addNewPOForm = () => {
    const newId = `po${poForms.length + 1}`;
    setPOForms([...poForms, { id: newId, supplier: '', items: [] }]);
    setActiveTab(newId);
    
    toast({
      description: "Form PO baru telah ditambahkan",
    });
  };
  
  // Handler untuk menghapus item dari PO
  const removeItemFromPO = (poId: string, itemId: string) => {
    const updatedForms = poForms.map(form => {
      if (form.id === poId) {
        return {
          ...form,
          items: form.items.filter(item => item.id !== itemId)
        };
      }
      return form;
    });
    
    setPOForms(updatedForms);
  };
  
  // Handler untuk menghapus PO
  const removePO = (poId: string) => {
    if (poForms.length <= 1) {
      toast({
        description: "Tidak dapat menghapus PO terakhir",
        variant: "destructive"
      });
      return;
    }
    
    const updatedForms = poForms.filter(form => form.id !== poId);
    setPOForms(updatedForms);
    
    // Jika menghapus PO yang aktif, aktifkan PO pertama
    if (activeTab === poId) {
      setActiveTab(updatedForms[0].id);
    }
    
    toast({
      description: "Form PO telah dihapus",
    });
  };
  
  // Handler untuk menambahkan semua item dari supplier ke PO
  const addAllItemsFromSupplier = (supplier: string) => {
    if (!data?.defekta?.suppliers) return;
    
    const itemsToAdd = data.defekta.suppliers[supplier] || [];
    
    if (itemsToAdd.length === 0) {
      toast({
        description: `Tidak ada item dari supplier ${supplier} yang dapat ditambahkan`,
      });
      return;
    }
    
    const updatedForms = poForms.map(form => {
      if (form.id === activeTab) {
        // Update the supplier in the PO form to match the selected supplier tab
        // Create a map of existing items for easier lookup
        const existingItemsMap = new Map<string, POItem>();
        form.items.forEach(item => existingItemsMap.set(item.id, item));
        
        // Process each item from the supplier
        const updatedItems = [...form.items];
        
        itemsToAdd.forEach((newItem: DefectItem) => {
          const existingItem = existingItemsMap.get(newItem.id);
          
          if (existingItem) {
            // Update existing item (increment quantity)
            const index = updatedItems.findIndex(item => item.id === newItem.id);
            if (index !== -1) {
              updatedItems[index] = {
                ...updatedItems[index],
                quantity: updatedItems[index].quantity + 1
              };
            }
          } else {
            // Add new item
            updatedItems.push({
              id: newItem.id,
              name: newItem.name,
              sku: newItem.sku,
              quantity: 1,
              price: newItem.price
            });
          }
        });
        
        return {
          ...form,
          supplier: form.supplier || supplier,
          items: updatedItems
        };
      }
      return form;
    });
    
    setPOForms(updatedForms);
    
    toast({
      description: `Semua item dari ${supplier} telah ditambahkan ke PO`,
    });
  };
  
  // Process PO with API and Redux integration
  const processPO = async (poId: string) => {
    setIsProcessing(true);
    
    try {
      // Find the PO form
      const poForm = poForms.find(form => form.id === poId);
      
      if (!poForm) {
        throw new Error('Form PO tidak ditemukan');
      }
      
      if (!poForm.supplier) {
        throw new Error('Supplier belum ditentukan');
      }
      
      if (poForm.items.length === 0) {
        throw new Error('Tidak ada item dalam PO');
      }
      
      // Create a PO object from the form data
      const purchaseOrderData = createPOFromDefekta(
        poForm.supplier,
        poForm.items,
        'Dibuat dari daftar defekta'
      );
      
      // Dispatch the createPurchaseOrder action
      const resultAction = await dispatch(createPurchaseOrder(purchaseOrderData));
      
      if (createPurchaseOrder.fulfilled.match(resultAction)) {
        // Success! Mark this PO as processed
        setProcessedPOId(poId);
        
        // Manually add to redux store directly as fallback (Data Mock First approach)
        // Mendapatkan data PO yang dikembalikan oleh API
        const newOrderData = resultAction.payload;
        
        console.log('PO berhasil dibuat:', newOrderData);
        
        // Remove the processed items from the form
        const updatedForms = poForms.map(form => {
          if (form.id === poId) {
            return { ...form, items: [] };
          }
          return form;
        });
        
        setPOForms(updatedForms);
        
        toast({
          title: "Sukses",
          description: "PO berhasil diproses dan dikirim ke supplier",
          variant: "default",
        });
        
        // Navigate to the orders page to see the PO in the list
        // Using relative path to ensure it works regardless of the base URL
        setTimeout(() => {
          window.location.href = '/purchasing/orders';
        }, 1000);
      } else {
        // Handle failure case
        throw new Error(resultAction.payload as string || 'Gagal memproses PO');
      }
    } catch (error: any) {
      console.error('Error creating PO:', error);
      toast({
        title: "Error",
        description: error.message || "Gagal memproses PO. Silahkan coba lagi.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Header with refresh button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Dashboard Pembelian</h2>
        <div className="flex items-center gap-2">
          {lastUpdated && (
            <span className="text-sm text-gray-500">
              Update terakhir: {format(new Date(lastUpdated), 'dd MMM yyyy HH:mm')}
            </span>
          )}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh} 
            disabled={loading}
            className="flex items-center gap-1"
          >
            <FaSync className={loading ? "animate-spin" : ""} />
            Refresh
          </Button>
        </div>
      </div>
      
      {/* Main dashboard content */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Pesanan Tertunda */}
        <Card className="border-red-100">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center text-lg font-medium">
              <FaClock className="mr-2 h-4 w-4 text-red-500" />
              Pesanan Tertunda
            </CardTitle>
            <CardDescription>Menunggu persetujuan atau pengiriman</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
              </div>
            ) : (
              <>
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-bold">{data?.pendingOrders.count || 0}</div>
                  <div className="text-lg font-medium">
                    {formatIDR(data?.pendingOrders.value || 0)}
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {data?.pendingOrders.items.slice(0, 3).map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="truncate max-w-[180px]">{item.poNumber}</span>
                      <span className="font-medium">{formatIDR(item.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className="pt-1 border-t text-sm">
            <div className="flex items-center text-red-500 gap-1">
              <FaInfoCircle className="h-3 w-3" />
              <span>
                {loading
                  ? "Memuat data..."
                  : `${data?.pendingOrders.count || 0} pesanan belum diproses`}
              </span>
            </div>
          </CardFooter>
        </Card>
        
        {/* Dalam Pengiriman */}
        <Card className="border-red-100">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center text-lg font-medium">
              <FaShippingFast className="mr-2 h-4 w-4 text-orange-500" />
              Dalam Pengiriman
            </CardTitle>
            <CardDescription>Pesanan yang sedang dikirim</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
              </div>
            ) : (
              <>
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-bold">{data?.inShipment.count || 0}</div>
                  <div className="text-lg font-medium">
                    {formatIDR(data?.inShipment.value || 0)}
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {data?.inShipment.items.slice(0, 3).map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <div className="flex flex-col">
                        <span className="truncate max-w-[160px]">{item.poNumber}</span>
                        <span className="text-xs text-gray-500">Tiba: {item.expectedArrival}</span>
                      </div>
                      <span className="font-medium">{formatIDR(item.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className="pt-1 border-t text-sm">
            <div className="flex items-center text-orange-500 gap-1">
              <FaInfoCircle className="h-3 w-3" />
              <span>
                {loading
                  ? "Memuat data..."
                  : `${data?.inShipment.count || 0} pesanan dalam perjalanan`}
              </span>
            </div>
          </CardFooter>
        </Card>
        
        {/* Total Nilai */}
        <Card className="border-red-100">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center text-lg font-medium">
              <FaMoneyBillWave className="mr-2 h-4 w-4 text-green-500" />
              Total Nilai
            </CardTitle>
            <CardDescription>Nilai pembelian periode ini</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm">Bulanan:</span>
                    <span className="text-lg font-semibold">
                      {formatIDR(data?.totalValue.monthly || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm">Mingguan:</span>
                    <span className="text-base font-medium">
                      {formatIDR(data?.totalValue.weekly || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm">Harian:</span>
                    <span className="text-base">
                      {formatIDR(data?.totalValue.daily || 0)}
                    </span>
                  </div>
                </div>
                
                <div className="mt-4 pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Pertumbuhan:</span>
                    <Badge className={
                      data && data.totalValue.growth >= 0 
                        ? "bg-gradient-to-r from-green-600 to-green-500" 
                        : "bg-gradient-to-r from-red-600 to-red-500"
                    }>
                      <FaChartLine className="mr-1 h-3 w-3" />
                      {data?.totalValue.growth.toFixed(1)}%
                    </Badge>
                  </div>
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className="pt-1 border-t text-sm">
            <div className="flex items-center text-green-500 gap-1">
              <FaInfoCircle className="h-3 w-3" />
              <span>
                {loading
                  ? "Memuat data..."
                  : data && data.totalValue.growth >= 0
                    ? `Naik ${data.totalValue.growth.toFixed(1)}% dari periode sebelumnya`
                    : `Turun ${Math.abs(data.totalValue.growth).toFixed(1)}% dari periode sebelumnya`}
              </span>
            </div>
          </CardFooter>
        </Card>
        
        {/* Stok Menipis */}
        <Card className="border-red-100">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center text-lg font-medium">
              <FaExclamationTriangle className="mr-2 h-4 w-4 text-amber-500" />
              Stok Menipis
            </CardTitle>
            <CardDescription>Produk yang perlu dipesan</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-6 justify-center">
                  <div className="text-center">
                    <div className="text-xs uppercase text-red-600 font-semibold">Kritis</div>
                    <div className="text-2xl font-bold text-red-500">{data?.lowStock.critical || 0}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs uppercase text-amber-600 font-semibold">Peringatan</div>
                    <div className="text-2xl font-bold text-amber-500">{data?.lowStock.warning || 0}</div>
                  </div>
                </div>
                
                <div className="mt-4 space-y-2">
                  {data?.lowStock.items.slice(0, 3).map(item => (
                    <div key={item.id} className="flex justify-between items-center text-sm">
                      <div className="truncate max-w-[160px]">{item.name}</div>
                      <Badge 
                        variant="outline" 
                        className={
                          item.stock < item.minStock / 2 
                            ? "text-red-500 border-red-200" 
                            : "text-amber-500 border-amber-200"
                        }
                      >
                        <FaBoxOpen className="mr-1 h-3 w-3" />
                        {item.stock}
                      </Badge>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className="pt-1 border-t text-sm">
            <div className="flex items-center text-amber-500 gap-1">
              <FaExclamationCircle className="h-3 w-3" />
              <span>
                {loading
                  ? "Memuat data..."
                  : `${data ? (data.lowStock.critical + data.lowStock.warning) : 0} produk perlu dipesan segera`}
              </span>
            </div>
          </CardFooter>
        </Card>
      </div>
      
      {/* Main Content - Side by Side Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Left column - Defekta List with drag & drop */}
        <div>
          <Card className="border-red-100 shadow-md overflow-hidden relative h-full">
            {/* Dekoratif elements */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-600 to-orange-500"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-red-600/5 to-orange-500/20 rounded-bl-full blur-xl"></div>
            <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-gradient-to-tr from-red-500/10 to-orange-400/5 blur-xl"></div>
            <div className="absolute bottom-0 right-1/4 w-24 h-24 rounded-full bg-gradient-to-r from-orange-500/10 to-red-500/5 blur-lg"></div>
            
            <CardHeader className="pb-3 relative z-10 bg-white">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center">
                  <div className="flex items-center justify-center h-9 w-9 rounded-lg mr-3 bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-sm">
                    <FaExclamationTriangle className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-lg md:text-xl font-bold text-gray-800">
                      Daftar Defekta
                    </CardTitle>
                    <CardDescription className="text-gray-500 text-sm mt-0.5">
                      Produk yang perlu dipesan kembali
                    </CardDescription>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  className="bg-white border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300 gap-1 shadow-sm"
                  onClick={() => addNewPOForm()}
                >
                  <FaPlus className="h-3 w-3" /> Form PO Baru
                </Button>
              </div>
              <div className="flex justify-between items-center mt-3 px-1">
                <p className="text-xs text-gray-500 italic flex items-center">
                  <FaInfoCircle className="h-3 w-3 mr-1 text-red-400" /> Tarik item ke form PO untuk menambahkan
                </p>
                <Badge className="bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs">
                  {getDefectaItems().length} Item
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="p-0 relative z-10">
              <div className="space-y-4">
                {/* Supplier filter tabs */}
                <div className="border-t border-b border-red-100 bg-white">
                  <div className="px-4 py-2 overflow-x-auto scrollbar-thin scrollbar-thumb-red-200 scrollbar-track-red-50">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant={defectaActiveTab === 'all' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setDefectaActiveTab('all')}
                        className={`text-sm font-medium ${defectaActiveTab === 'all' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'border-red-100 text-red-700 hover:bg-red-50'}`}
                      >
                        Semua
                      </Button>
                      
                      {getAllSuppliers().map(supplier => (
                        <Button
                          key={supplier}
                          variant={defectaActiveTab === supplier ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setDefectaActiveTab(supplier)}
                          className={`text-sm font-medium whitespace-nowrap ${defectaActiveTab === supplier ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'border-red-100 text-red-700 hover:bg-red-50'}`}
                        >
                          {supplier}
                        </Button>
                      ))}
                    </div>
                  </div>
                  
                  {defectaActiveTab !== 'all' && (
                    <div className="px-4 py-2 bg-gradient-to-r from-red-50/80 to-orange-50/80 border-t border-red-100/50 flex justify-between items-center">
                      <p className="text-sm text-red-700 font-medium">{defectaActiveTab}</p>
                      <Button 
                        size="sm" 
                        onClick={() => addAllItemsFromSupplier(defectaActiveTab)}
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-xs gap-1 h-8"
                      >
                        <FaPlus className="h-3 w-3" /> Tambahkan Semua
                      </Button>
                    </div>
                  )}
                </div>
                
                {/* Defekta items table */}
                {loading ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500"></div>
                  </div>
                ) : !data?.defekta ? (
                  <div className="text-center py-12 px-4 text-gray-500">
                    Data defekta tidak tersedia
                  </div>
                ) : (
                  <div className="overflow-auto max-h-[360px] bg-white border-t border-red-100 scrollbar-thin scrollbar-thumb-red-200 scrollbar-track-red-50">
                    <Table>
                      <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50 sticky top-0 z-10">
                        <TableRow className="border-b-0">
                          <TableHead className="font-semibold text-red-700 py-3">Nama Produk</TableHead>
                          <TableHead className="font-semibold text-red-700 py-3">SKU</TableHead>
                          <TableHead className="text-center font-semibold text-red-700 py-3">Prioritas</TableHead>
                          <TableHead className="text-center font-semibold text-red-700 py-3">Jumlah</TableHead>
                          <TableHead className="font-semibold text-red-700 py-3">Harga</TableHead>
                          <TableHead className="font-semibold text-red-700 py-3">Supplier</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {getDefectaItems().map((item: DefectItem) => (
                          <TableRow 
                            key={item.id} 
                            className="hover:bg-orange-50/30 cursor-move"
                            draggable
                            onDragStart={(e) => handleDragStart(e, item)}
                          >
                            <TableCell className="font-medium">{item.name}</TableCell>
                            <TableCell>{item.sku}</TableCell>
                            <TableCell className="text-center">
                              <Badge className={{
                                'high': "border-red-200 text-red-700 bg-red-50",
                                'medium': "border-amber-200 text-amber-700 bg-amber-50",
                                'low': "border-green-200 text-green-700 bg-green-50"
                              }[item.priority] || "border-gray-200 text-gray-700 bg-gray-50"}>
                                {{
                                  'high': 'Tinggi',
                                  'medium': 'Sedang',
                                  'low': 'Rendah'
                                }[item.priority] || 'Normal'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">{item.quantity}</TableCell>
                            <TableCell>{formatIDR(item.price)}</TableCell>
                            <TableCell>{item.supplier}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Right column - Purchase Orders */}
        <div>
          <Card className="border-red-100 shadow-md h-full">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center text-xl font-medium">
                <FaClipboardList className="mr-2 h-5 w-5 text-red-500" />
                Form Purchase Order
              </CardTitle>
              <CardDescription>Drag produk defekta ke form ini</CardDescription>
              
              {/* PO Tabs */}
              <div className="flex overflow-x-auto gap-2 mt-3 pb-1">
                {poForms.map(form => (
                  <Button
                    key={form.id}
                    variant={activeTab === form.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveTab(form.id)}
                    className={`${activeTab === form.id ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'border-red-100 text-gray-700 hover:bg-red-50'}`}
                  >
                    PO #{form.id.replace('po', '')}
                    {form.supplier && ` - ${form.supplier}`}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addNewPOForm}
                  className="border-dashed border-red-200 text-red-500 hover:bg-red-50 px-2 min-w-[2.5rem]"
                >
                  <FaPlus className="h-3 w-3" />
                </Button>
              </div>
            </CardHeader>
            
            {/* PO Form Content */}
            {poForms.map(form => (
              <div key={form.id} className={activeTab === form.id ? '' : 'hidden'}>
                <CardContent className="p-0">
                  <div 
                    className={`min-h-[320px] border-2 border-dashed p-4 ${isDragActive ? 'border-red-300 bg-red-50/50' : 'border-gray-200'}`}
                    onDragOver={handleDragOver}
                    onDragLeave={() => setIsDragActive(false)}
                    onDrop={(e) => handleDrop(e, form.id)}
                  >
                    {form.items.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-2">
                        <FaBoxOpen className="h-12 w-12 text-gray-300" />
                        <p>Seret item defekta ke sini untuk menambahkan ke PO</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:justify-between gap-3 items-start">
                          <div>
                            <p className="text-sm font-medium text-gray-700">Supplier:</p>
                            <p className="text-lg font-semibold text-red-700">{form.supplier || 'Belum ditentukan'}</p>
                          </div>
                          <div className="flex flex-col items-end">
                            <p className="text-sm font-medium text-gray-700">Total Nilai:</p>
                            <p className="text-lg font-semibold text-red-700">{formatIDR(calculatePOTotal(form.items))}</p>
                          </div>
                        </div>
                        
                        {/* Items Table */}
                        <Table>
                          <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                            <TableRow>
                              <TableHead className="w-[40%]">Produk</TableHead>
                              <TableHead>SKU</TableHead>
                              <TableHead className="text-center">Jumlah</TableHead>
                              <TableHead className="text-right">Harga</TableHead>
                              <TableHead className="text-right">Subtotal</TableHead>
                              <TableHead className="w-[5%]"></TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {form.items.map(item => (
                              <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.name}</TableCell>
                                <TableCell>{item.sku}</TableCell>
                                <TableCell className="text-center">{item.quantity}</TableCell>
                                <TableCell className="text-right">{formatIDR(item.price)}</TableCell>
                                <TableCell className="text-right font-medium">{formatIDR(item.price * item.quantity)}</TableCell>
                                <TableCell>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeItemFromPO(form.id, item.id)}
                                    className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                                  >
                                    <FaTrash className="h-3 w-3" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between py-3 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removePO(form.id)}
                    disabled={poForms.length <= 1}
                    className="border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <FaTrash className="mr-1 h-3 w-3" /> Hapus PO
                  </Button>
                  <Button
                    size="sm"
                    disabled={form.items.length === 0 || isProcessing}
                    className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                    onClick={() => processPO(form.id)}
                  >
                    {isProcessing && form.id === activeTab ? (
                      <>
                        <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                        Memproses...
                      </>
                    ) : (
                      <>Proses PO</>
                    )}
                  </Button>
                </CardFooter>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}
