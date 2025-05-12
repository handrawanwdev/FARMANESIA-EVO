import React, { useState, useEffect, DragEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { format, addDays, subDays } from 'date-fns';
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { fetchDashboardData } from '../../redux/dashboardSlice';
import dynamic from 'next/dynamic';

// Dynamically import ApexCharts with SSR disabled
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });
import {
  FaSearch,
  FaPlus,
  FaBoxOpen,
  FaFileInvoice,
  FaExclamationTriangle,
  FaSync,
  FaTrash,
  FaClipboardList,
  FaShoppingCart,
  FaCloudUploadAlt,
  FaTruck,
} from 'react-icons/fa';

// Import Redux actions
import { createAsyncThunk } from '@reduxjs/toolkit';
import { fetchDashboardData } from '@/modules/purchasing/redux/dashboardSlice';
import { createPurchaseOrder } from '@/modules/purchasing/redux/purchaseOrdersSlice';

// UI Components
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/components/ui/use-toast';
import { Separator } from '@/components/ui/separator';

// Fungsi format currency lokal
const formatIDR = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Interface definitions
interface DefectItem {
  id: string;
  name: string;
  sku: string;
  priority: string;
  quantity: number;
  price: number;
  supplier: string;
  lastPurchasePrice: number;
}

interface DefectItemsBySupplier {
  [key: string]: DefectItem[];
}

interface POItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
}

interface POForm {
  id: string;
  supplier: string;
  items: POItem[];
}

interface DashboardData {
  defekta: {
    suppliers: DefectItemsBySupplier;
  };
  stats: {
    pendingOrders: number;
    inDelivery: number;
    totalValue: number;
    lowStock: number;
  };
  date: string;
  lastUpdated: string | null;
}

interface RootState {
  dashboard: {
    data: DashboardData | null;
    loading: boolean;
    error: string | null;
    lastUpdated: string | null;
  }
}

const PurchasingDashboardEnhanced = (): JSX.Element => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  
  // Use Redux for dashboard data
  const dashboardState = useSelector((state: any) => state.dashboard);
  const { 
    data,
    loading: reduxLoading, 
    error: reduxError, 
    lastUpdated: reduxLastUpdated 
  } = dashboardState || { 
    data: null, 
    loading: false, 
    error: null, 
    lastUpdated: null 
  };
  
  // Local state for UI feedback
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isFromMock, setIsFromMock] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [filteredDefekta, setFilteredDefekta] = useState<DefectItemsBySupplier>({});
  
  // State untuk data historis chart
  const [chartData, setChartData] = useState({
    pendingOrdersHistory: Array.from({ length: 7 }, () => Math.floor(Math.random() * 10) + 5),
    inDeliveryHistory: Array.from({ length: 7 }, () => Math.floor(Math.random() * 8) + 3),
    totalValueHistory: Array.from({ length: 7 }, () => Math.floor(Math.random() * 50000000) + 20000000),
    lowStockHistory: Array.from({ length: 7 }, () => Math.floor(Math.random() * 12) + 4)
  });

  // UI state
  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [itemsFilter, setItemsFilter] = useState<string>("all");

  // Purchase order state
  const [poForm, setPOForm] = useState<POForm>({
    id: '',
    supplier: '',
    items: [],
  });

  // Multiple PO forms management
  const [poForms, setPOForms] = useState<POForm[]>([{
    id: 'po1',
    supplier: '',
    items: []
  }]);
  const [activePOTab, setActivePOTab] = useState<string>('po1');

  // Drag and drop state
  const [draggedItem, setDraggedItem] = useState<DefectItem | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  // Effect to load dashboard data when component mounts
  useEffect(() => {
    // Dispatch the Redux action to fetch data
    dispatch(fetchDashboardData());
    
    // Set up refresh interval (every 2 minutes)
    const intervalId = setInterval(() => {
      dispatch(fetchDashboardData());
    }, 120000);
    
    // Clean up on unmount
    return () => clearInterval(intervalId);
  }, [dispatch]); 
  
  // Update local state based on Redux state changes
  useEffect(() => {
    setIsLoading(reduxLoading);
    setIsFromMock(data?.isFromMock || false);
    
    if (data && !reduxLoading) {
      setLastUpdated(reduxLastUpdated || format(new Date(), 'dd MMM yyyy HH:mm'));
    }
  }, [data, reduxLoading, reduxLastUpdated]);

  // Effect untuk filter defekta berdasarkan search query
  useEffect(() => {
    if (data?.defekta?.suppliers) {
      // Filter based on search query
      if (searchQuery) {
        const lowercaseQuery = searchQuery.toLowerCase();
        
        // Create filtered object with same structure
        const filtered: DefectItemsBySupplier = {};
        
        // Filter each supplier's items
        Object.entries(data.defekta.suppliers).forEach(([supplier, items]) => {
          const filteredItems = items.filter(item => 
            item.name.toLowerCase().includes(lowercaseQuery) || 
            item.sku.toLowerCase().includes(lowercaseQuery)
          );
          
          if (filteredItems.length > 0) {
            filtered[supplier] = filteredItems;
          }
        });
        
        setFilteredDefekta(filtered);
      } else {
        // If no search query, use all data
        setFilteredDefekta(data.defekta.suppliers);
      }
    }
  }, [data, searchQuery]);

  // Handler untuk refresh data
  const handleRefresh = () => {
    // @ts-ignore - ignore type issue with AsyncThunkAction
    dispatch(fetchDashboardData());
  };

  // Helper untuk mendapatkan semua supplier dari data
  const getAllSuppliers = () => {
    if (!data || !data.defekta || !data.defekta.suppliers) return [];
    return Object.keys(data.defekta.suppliers);
  };
  
  // Filter defekta items berdasarkan tab yang aktif
  const getDefectaItems = () => {
    if (!data || !data.defekta || !data.defekta.suppliers) return [];
    
    if (activeTab === 'all') {
      // Gabungkan semua item dari semua supplier
      let allItems: DefectItem[] = [];
      Object.values(data.defekta.suppliers).forEach((supplierItems: any) => {
        allItems = [...allItems, ...(supplierItems as DefectItem[])];
      });
      return allItems;
    } else {
      // Return items dari supplier yang dipilih
      return data.defekta.suppliers[activeTab] || [];
    }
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
  
  // Handle drop event - fixing the signature to be compatible with DragEventHandler
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, poId?: string) => {
    // If called directly with two params, use the second param as poId
    // If called as a drag handler, use activePOTab as poId
    const targetPOId = poId || activePOTab;
    e.preventDefault();
    setIsDragActive(false);
    
    if (!draggedItem) return;
    
    // Add the dragged item to the selected PO
    const updatedForms = poForms.map((form: POForm) => {
      if (form.id === targetPOId) {
        // Check if item already exists in the PO
        const existingItem = form.items.find((item: POItem) => item.id === draggedItem.id);
        
        if (existingItem) {
          // Increment quantity if item already exists
          return {
            ...form,
            supplier: form.supplier || draggedItem.supplier, // Set supplier if not already set
            items: form.items.map((item: POItem) => 
              item.id === draggedItem.id
                ? { ...item, quantity: item.quantity + draggedItem.quantity }
                : item
            )
          };
        } else {
          // Add as new item
          return {
            ...form,
            supplier: form.supplier || draggedItem.supplier, // Set supplier if not already set
            items: [
              ...form.items,
              {
                id: draggedItem.id,
                name: draggedItem.name,
                sku: draggedItem.sku,
                quantity: draggedItem.quantity,
                price: draggedItem.lastPurchasePrice || draggedItem.price
              }
            ]
          };
        }
      }
      return form;
    });
    
    setPOForms(updatedForms);
    setDraggedItem(null);
  };
  
  // Add all items from a supplier to the active PO
  const addAllItemsFromSupplier = (supplier: string) => {
    if (!data || !data.defekta || !data.defekta.suppliers) return;
    
    const supplierItems = data.defekta.suppliers[supplier] || [];
    if (supplierItems.length === 0) return;
    
    // Get the active PO form
    const activePO = poForms.find((form: POForm) => form.id === activePOTab);
    if (!activePO) return alert('Pilih PO terlebih dahulu');
    
    // Create updated PO with all supplier items
    const updatedPO = {
      ...activePO,
      supplier: supplier,
      items: [...activePO.items]
    };
    
    // Add each item from the supplier, updating quantity if already exists
    supplierItems.forEach((defectaItem: DefectItem) => {
      const existingItemIndex = updatedPO.items.findIndex((item: POItem) => item.id === defectaItem.id);
      
      if (existingItemIndex >= 0) {
        // Update quantity if item already exists
        updatedPO.items[existingItemIndex].quantity += defectaItem.quantity;
      } else {
        // Add as new item
        updatedPO.items.push({
          id: defectaItem.id,
          name: defectaItem.name,
          sku: defectaItem.sku,
          quantity: defectaItem.quantity,
          price: defectaItem.lastPurchasePrice || defectaItem.price
        });
      }
    });
    
    // Update the PO forms state
    const updatedForms = poForms.map((form: POForm) => 
      form.id === activePOTab ? updatedPO : form
    );
    
    setPOForms(updatedForms);
  };
  
  // Add new PO form
  const addNewPOForm = () => {
    const newId = `po${poForms.length + 1}`;
    setPOForms([...poForms, { id: newId, supplier: '', items: [] }]);
    setActivePOTab(newId);
  };
  
  // Remove item from PO
  const removeItemFromPO = (poId: string, itemId: string) => {
    const updatedForms = poForms.map((form: POForm) => {
      if (form.id === poId) {
        return {
          ...form,
          items: form.items.filter((item: POItem) => item.id !== itemId)
        };
      }
      return form;
    });
    setPOForms(updatedForms);
  };

  const calculatePOTotal = (items: POItem[]) => {
    return items.reduce((total: number, item: POItem) => total + (item.price * item.quantity), 0);
  };

  const handleAddToPO = (item: DefectItem) => {
    const activePO = poForms.find((form: POForm) => form.id === activePOTab);
    if (!activePO) return;
    if (activePO.supplier && activePO.supplier !== item.supplier) {
      toast({
        variant: "destructive",
        title: "Supplier Berbeda",
        description: `Item ini dari supplier ${item.supplier}, namun PO anda untuk ${activePO.supplier}`,
      });
      return;
    }
    const existingItem = activePO.items.find((i: POItem) => i.id === item.id);
    const updatedForms = poForms.map((form: POForm) => {
      if (form.id === activePOTab) {
        if (existingItem) {
          return {
            ...form,
            items: form.items.map((i: POItem) =>
              i.id === item.id
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            ),
          };
        } else {
          return {
            ...form,
            supplier: form.supplier || item.supplier,
            items: [
              ...form.items,
              {
                id: item.id,
                name: item.name,
                sku: item.sku,
                quantity: item.quantity,
                price: item.price,
              },
            ],
          };
        }
      }
      return form;
    });
    setPOForms(updatedForms);
    toast({
      title: "Item Ditambahkan",
      description: `${item.name} telah ditambahkan ke PO`,
    });
  };

  const handleRemoveFromPO = (itemId: string) => {
    const updatedForms = poForms.map((form: POForm) => {
      if (form.id === activePOTab) {
        return {
          ...form,
          items: form.items.filter((i: POItem) => i.id !== itemId),
        };
      }
      return form;
    });
    setPOForms(updatedForms);
    toast({
      title: "Item Dihapus",
      description: "Item telah dihapus dari PO",
    });
  };

  const handleChangeQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromPO(itemId);
      return;
    }
    const updatedForms = poForms.map((form: POForm) => {
      if (form.id === activePOTab) {
        return {
          ...form,
          items: form.items.map((i: POItem) =>
            i.id === itemId ? { ...i, quantity } : i
          ),
        };
      }
      return form;
    });
    setPOForms(updatedForms);
  };

  const handleCreatePO = () => {
    const activePO = poForms.find((form: POForm) => form.id === activePOTab);
    if (!activePO) return;
    if (!activePO.supplier || activePO.items.length === 0) {
      alert('Pastikan supplier sudah dipilih dan minimal ada 1 item dalam PO');
      return;
    }
    const poData = {
      poNumber: activePO.id,
      supplier: activePO.supplier,
      supplierId: activePO.supplier.toLowerCase().replace(/\s+/g, '-'),
      supplierName: activePO.supplier,
      items: activePO.items,
      date: format(new Date(), 'yyyy-MM-dd'),
      orderDate: format(new Date(), 'yyyy-MM-dd'),
      expectedArrival: format(addDays(new Date(), 3), 'yyyy-MM-dd'),
      expectedDelivery: format(addDays(new Date(), 3), 'yyyy-MM-dd'),
      status: 'pending',
      totalAmount: activePO.items.reduce((total: number, item: POItem) => total + (item.price * item.quantity), 0)
    };
    dispatch(createPurchaseOrder(poData as any));
    setPOForms(poForms.map((form: POForm) => form.id === activePOTab ? { ...form, supplier: '', items: [] } : form));
    setTimeout(() => {
      dispatch(fetchDashboardData());
      setPOForm({
        id: '',
        supplier: '',
        items: [],
      });
    }, 1000);
  };

  const handleBulkCreatePO = () => {
    if (!data || !data.defekta || !data.defekta.suppliers) return;
    try {
      const posBySupplier = createPOFromDefekta(data.defekta.suppliers);
      Object.entries(posBySupplier).forEach(([supplier, poData]: [string, any]) => {
        dispatch(createPurchaseOrder(poData as any));
      });
      setTimeout(() => {
        dispatch(fetchDashboardData());
      }, 1000);
      alert(`Berhasil membuat ${Object.keys(posBySupplier).length} PO untuk supplier berbeda`);
    } catch (error) {
      console.error('Error creating bulk POs:', error);
      alert('Terjadi kesalahan saat membuat PO secara otomatis');
    }
  };

  // Handle drag leave event
  const handleDragLeave = () => {
    setIsDragActive(false);
  };
  
  // Helper function to generate POs from defekta data
  const createPOFromDefekta = (suppliers: DefectItemsBySupplier) => {
    const posBySupplier: { [key: string]: any } = {};
    
    Object.entries(suppliers).forEach(([supplier, items]) => {
      if (items && items.length > 0) {
        posBySupplier[supplier] = {
          id: `PO-${Date.now()}-${supplier}`,
          supplier: supplier,
          items: items.map((item: DefectItem) => ({
            id: item.id,
            name: item.name,
            sku: item.sku,
            quantity: item.quantity,
            price: item.lastPurchasePrice || item.price
          })),
          expectedDelivery: format(addDays(new Date(), 3), 'yyyy-MM-dd'),
          status: 'pending',
          totalAmount: items.reduce((total: number, item: DefectItem) => 
            total + ((item.lastPurchasePrice || item.price) * item.quantity), 0)
        };
      }
    });
    
    return posBySupplier;
  };

  return (
    <div className="space-y-6">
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pesanan Tertunda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold">{data?.stats?.pendingOrders || 0}</div>
              {reduxLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Update: {lastUpdated || '-'}</p>
              {data?.isFromMock && <Badge variant="outline" className="text-[10px] h-5 bg-amber-50 text-amber-600 border-amber-200">Mock</Badge>}
            </div>
            <div className="h-[80px] mt-2">
              {typeof window !== 'undefined' && (
                <Chart
                  type="area"
                  height={80}
                  series={[{
                    name: "Pesanan",
                    data: chartData.pendingOrdersHistory
                  }]}
                  options={{
                    chart: {
                      sparkline: { enabled: true },
                      toolbar: { show: false }
                    },
                    stroke: { curve: 'smooth', width: 2 },
                    colors: ['#ef4444'],
                    fill: {
                      type: 'gradient',
                      gradient: {
                        shadeIntensity: 1,
                        opacityFrom: 0.4,
                        opacityTo: 0.1,
                        stops: [0, 100]
                      }
                    },
                    tooltip: { enabled: true, theme: 'light' },
                    dataLabels: { enabled: false }
                  }}
                />
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Dalam Pengiriman</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold">{data?.stats?.inDelivery || 0}</div>
              {reduxLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Update: {lastUpdated || '-'}</p>
              {data?.isFromMock && <Badge variant="outline" className="text-[10px] h-5 bg-amber-50 text-amber-600 border-amber-200">Mock</Badge>}
            </div>
            <div className="h-[80px] mt-2">
              {typeof window !== 'undefined' && (
                <Chart
                  type="line"
                  height={80}
                  series={[{
                    name: "Pengiriman",
                    data: chartData.inDeliveryHistory
                  }]}
                  options={{
                    chart: {
                      sparkline: { enabled: true },
                      toolbar: { show: false }
                    },
                    stroke: { curve: 'smooth', width: 2 },
                    colors: ['#f97316'],
                    markers: { size: 2 },
                    tooltip: { enabled: true, theme: 'light' },
                    dataLabels: { enabled: false }
                  }}
                />
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Nilai</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold">{formatIDR(data?.stats?.totalValue || 0)}</div>
              {reduxLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Update: {lastUpdated || '-'}</p>
              {data?.isFromMock && <Badge variant="outline" className="text-[10px] h-5 bg-amber-50 text-amber-600 border-amber-200">Mock</Badge>}
            </div>
            <div className="h-[80px] mt-2">
              {typeof window !== 'undefined' && (
                <Chart
                  type="bar"
                  height={80}
                  series={[{
                    name: "Nilai",
                    data: chartData.totalValueHistory.map(val => val / 1000000)
                  }]}
                  options={{
                    chart: {
                      sparkline: { enabled: true },
                      toolbar: { show: false }
                    },
                    colors: ['#dc2626'],
                    plotOptions: {
                      bar: { borderRadius: 3, columnWidth: '60%' }
                    },
                    tooltip: {
                      enabled: true,
                      theme: 'light',
                      y: {
                        formatter: (val) => formatIDR(val * 1000000)
                      }
                    },
                    dataLabels: { enabled: false }
                  }}
                />
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Stok Menipis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold">{data?.stats?.lowStock || 0}</div>
              {reduxLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Update: {lastUpdated || '-'}</p>
              {data?.isFromMock && <Badge variant="outline" className="text-[10px] h-5 bg-amber-50 text-amber-600 border-amber-200">Mock</Badge>}
            </div>
            <div className="h-[80px] mt-2">
              {typeof window !== 'undefined' && (
                <Chart
                  type="area"
                  height={80}
                  series={[{
                    name: "Stok Menipis",
                    data: chartData.lowStockHistory
                  }]}
                  options={{
                    chart: {
                      sparkline: { enabled: true },
                      toolbar: { show: false }
                    },
                    stroke: { curve: 'smooth', width: 2 },
                    colors: ['#f97316'],
                    fill: {
                      type: 'gradient',
                      gradient: {
                        shadeIntensity: 1,
                        opacityFrom: 0.4,
                        opacityTo: 0.1,
                        stops: [0, 100]
                      }
                    },
                    tooltip: { enabled: true, theme: 'light' },
                    dataLabels: { enabled: false }
                  }}
                />
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="mt-10">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-medium">Daftar Defekta</h3>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Input
                placeholder="Cari produk..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-9"
              />
              <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
            </div>
            <Select value={activeTab} onValueChange={setActiveTab}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Pilih Supplier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Supplier</SelectItem>
                {getAllSuppliers().map((supplier) => (
                  <SelectItem value={supplier} key={supplier}>{supplier}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline" 
              size="sm"
              onClick={() => setSearchQuery("")}
              disabled={!searchQuery}
            >
              Clear
            </Button>
            <Button
              variant="default" 
              size="sm"
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              onClick={handleBulkCreatePO}
            >
              Buat PO Semua
            </Button>
          </div>
        </div>
        <Tabs defaultValue="all">
          <TabsList className="grid w-full grid-cols-2 bg-white border border-red-100 rounded-lg mb-4">
            <TabsTrigger value="all" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md py-2">
              Semua Defekta
            </TabsTrigger>
            <TabsTrigger value="bySupplier" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md py-2">
              Berdasarkan Supplier
            </TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="space-y-4">
            {reduxLoading ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500"></div>
              </div>
            ) : Object.keys(filteredDefekta).length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchQuery ? (
                  <div>
                    <FaSearch className="mx-auto h-8 w-8 mb-2 opacity-50" />
                    <p>Tidak ada defekta yang cocok dengan pencarian "{searchQuery}"</p>
                  </div>
                ) : (
                  <div>
                    <FaBoxOpen className="mx-auto h-8 w-8 mb-2 opacity-50" />
                    <p>Tidak ada item defekta saat ini</p>
                  </div>
                )}
              </div>
            ) : (
              <Card className="border-red-100 mt-4">
                <CardContent className="pt-6">
                  {reduxLoading ? (
                    <div className="flex justify-center items-center h-40">
                      <FaSync className="animate-spin h-8 w-8 text-gray-400" />
                    </div>
                  ) : Object.keys(filteredDefekta).length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-gray-500">Tidak ada produk defekta</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {activeTab === 'all' ? (
                        // Untuk tampilan semua supplier
                        Object.entries(filteredDefekta).map(([supplier, items]: [string, any]) => {
                          if (!items || items.length === 0) return null;
                          return (
                            <div key={supplier} className="mb-6">
                              <div className="flex justify-between items-center mb-2">
                                <h4 className="text-md font-semibold text-gray-800">{supplier}</h4>
                                <Badge variant="outline" className="border-red-200 text-red-500">
                                  {items.length} item
                                </Badge>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                {items.map((item: DefectItem) => (
                                  <div
                                    key={item.id}
                                    className="border border-red-100 rounded-md p-3 hover:bg-orange-50/30 cursor-move relative shadow-sm"
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, item)}
                                    onDragLeave={() => handleDragLeave()}
                                    onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
                                    onDrop={(e) => { handleDrop(e); }}
                                  >
                                    <div className="flex justify-between items-start">
                                      <div>
                                        <h5 className="font-medium text-gray-900 mb-1">{item.name}</h5>
                                        <p className="text-sm text-gray-500 mb-1">{item.sku}</p>
                                        <Badge
                                          variant="outline"
                                          className={
                                            item.priority === 'high'
                                              ? "border-red-200 text-red-500"
                                              : item.priority === 'medium'
                                                ? "border-amber-200 text-amber-500"
                                                : "border-blue-200 text-blue-500"
                                          }
                                        >
                                          {item.priority === 'high'
                                            ? 'Tinggi'
                                            : item.priority === 'medium'
                                              ? 'Sedang'
                                              : 'Rendah'
                                          }
                                        </Badge>
                                      </div>
                                      <div className="text-right">
                                        <p className="text-sm font-medium text-gray-900">{formatIDR(item.price)}</p>
                                        <p className="text-sm text-gray-500">Jumlah: {item.quantity}</p>
                                      </div>
                                    </div>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="w-full mt-2 text-red-500 hover:text-red-700 hover:bg-red-50 flex justify-center items-center"
                                      onClick={() => handleAddToPO(item as DefectItem)}
                                    >
                                      <FaPlus className="h-3 w-3 mr-1" /> Tambahkan ke PO
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        // Untuk tampilan supplier tertentu
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                          {filteredDefekta[activeTab]?.map((item: DefectItem) => (
                            <div
                              key={item.id}
                              className="border border-red-100 rounded-md p-3 hover:bg-orange-50/30 cursor-move relative shadow-sm"
                              draggable
                              onDragStart={(e) => handleDragStart(e, item)}
                              onDragLeave={() => handleDragLeave()}
                              onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
                              onDrop={(e) => { handleDrop(e); }}
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <h5 className="font-medium text-gray-900 mb-1">{item.name}</h5>
                                  <p className="text-sm text-gray-500 mb-1">{item.sku}</p>
                                  <Badge
                                    variant="outline"
                                    className={
                                      item.priority === 'high'
                                        ? "border-red-200 text-red-500"
                                        : item.priority === 'medium'
                                          ? "border-amber-200 text-amber-500"
                                          : "border-blue-200 text-blue-500"
                                    }
                                  >
                                    {item.priority === 'high'
                                      ? 'Tinggi'
                                      : item.priority === 'medium'
                                        ? 'Sedang'
                                        : 'Rendah'
                                    }
                                  </Badge>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm font-medium text-gray-900">{formatIDR(item.price)}</p>
                                  <p className="text-sm text-gray-500">Jumlah: {item.quantity}</p>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="w-full mt-2 text-red-500 hover:text-red-700 hover:bg-red-50 flex justify-center items-center"
                                onClick={() => handleAddToPO(item as DefectItem)}
                              >
                                <FaPlus className="h-3 w-3 mr-1" /> Tambahkan ke PO
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
          <TabsContent value="bySupplier" className="space-y-4">
            {reduxLoading ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500"></div>
              </div>
            ) : Object.keys(filteredDefekta).length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FaExclamationTriangle className="mx-auto mb-2 h-8 w-8 text-yellow-400" />
                <p>Tidak ada defekta yang tersedia</p>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(filteredDefekta).map(([supplier, items]) => (
                  <Card key={supplier} className="border-red-100">
                    <CardHeader>
                      <CardTitle>{supplier}</CardTitle>
                      <CardDescription>
                        {items.length} produk defekta dari supplier ini
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {items.map((item) => (
                          <div key={item.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h5 className="font-medium text-gray-900 mb-1">{item.name}</h5>
                                <p className="text-sm text-gray-500 mb-1">{item.sku}</p>
                                <Badge
                                  variant="outline"
                                  className={
                                    item.priority === 'high'
                                      ? "border-red-200 text-red-500"
                                      : item.priority === 'medium'
                                        ? "border-amber-200 text-amber-500"
                                        : "border-blue-200 text-blue-500"
                                  }
                                >
                                  {item.priority === 'high'
                                    ? 'Tinggi'
                                    : item.priority === 'medium'
                                      ? 'Sedang'
                                      : 'Rendah'
                                  }
                                </Badge>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-medium text-gray-900">{formatIDR(item.price)}</p>
                                <p className="text-sm text-gray-500">Jumlah: {item.quantity}</p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="w-full mt-2 text-red-500 hover:text-red-700 hover:bg-red-50 flex justify-center items-center"
                              onClick={() => handleAddToPO(item as DefectItem)}
                            >
                              <FaPlus className="h-3 w-3 mr-1" /> Tambahkan ke PO
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Purchase Order Form */}
        <div className="mt-10">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-medium">Form Purchase Order</h3>
            <Button
              variant="default"
              onClick={handleCreatePO}
              disabled={!poForm.supplier || poForm.items.length === 0}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 gap-1"
            >
              <FaCloudUploadAlt className="mr-1 h-4 w-4" />
              Buat PO
            </Button>
          </div>

          <Card className="border-red-100">
            <CardHeader>
              <CardTitle>Informasi Purchase Order</CardTitle>
              <CardDescription>
                Drag produk defekta ke area ini untuk menambahkan ke purchase order
              </CardDescription>

              <div className="mt-4">
                <Label htmlFor="supplier">Supplier</Label>
                <Input
                  id="supplier"
                  className="mt-1"
                  value={poForm.supplier}
                  onChange={(e) => setPOForm({ ...poForm, supplier: e.target.value })}
                  placeholder="Pilih atau ketik nama supplier"
                />
              </div>
            </CardHeader>

            <CardContent>
              <div 
                className={`min-h-[200px] border-2 border-dashed p-4 ${isDragActive ? 'border-red-300 bg-red-50/50' : 'border-gray-200'}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                {poForm.items.length === 0 ? (
                  <div className="py-8 text-center">
                    <FaBoxOpen className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                    <p className="text-gray-500">Belum ada item yang ditambahkan</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Seret item defekta ke sini untuk menambahkan ke PO
                    </p>
                  </div>
                ) : (
                  <div className="overflow-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableCell className="font-semibold">Produk</TableCell>
                          <TableCell className="font-semibold">SKU</TableCell>
                          <TableCell className="font-semibold text-center">Jumlah</TableCell>
                          <TableCell className="font-semibold text-right">Harga</TableCell>
                          <TableCell className="font-semibold text-right">Subtotal</TableCell>
                          <TableCell></TableCell>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {poForm.items.map((item: POItem) => (
                          <TableRow key={item.id}>
                            <TableCell>{item.name}</TableCell>
                            <TableCell>{item.sku}</TableCell>
                            <TableCell className="text-center">{item.quantity}</TableCell>
                            <TableCell className="text-right">{formatIDR(item.price)}</TableCell>
                            <TableCell className="text-right">
                              {formatIDR((item as POItem).price * (item as POItem).quantity)}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveFromPO((item as POItem).id)}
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

            <CardFooter className="flex justify-between border-t border-gray-100 pt-4">
              <div className="text-sm text-gray-500">
                {poForm.items.length} {poForm.items.length === 1 ? "item" : "items"}
              </div>
              <div className="text-lg font-semibold">
                Total: {formatIDR(calculatePOTotal(poForm.items))}
              </div>
            </CardFooter>
          </Card>
        </div>

        <Card className="border-red-100">
          <CardHeader>
            <CardTitle>Informasi Purchase Order</CardTitle>
            <CardDescription>
              Drag produk defekta ke area ini untuk menambahkan ke purchase order
            </CardDescription>

            <div className="mt-4">
              <Label htmlFor="supplier">Supplier</Label>
              <Input
                id="supplier"
                className="mt-1"
                value={poForm.supplier}
                onChange={(e) => setPOForm({ ...poForm, supplier: e.target.value })}
                placeholder="Pilih atau ketik nama supplier"
              />
            </div>
          </CardHeader>

          <CardContent>
            <div 
              className={`min-h-[200px] border-2 border-dashed p-4 ${isDragActive ? 'border-red-300 bg-red-50/50' : 'border-gray-200'}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {poForm.items.length === 0 ? (
                <div className="py-8 text-center">
                  <FaBoxOpen className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                  <p className="text-gray-500">Belum ada item yang ditambahkan</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Seret item defekta ke sini untuk menambahkan ke PO
                  </p>
                </div>
              ) : (
                <div className="overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableCell className="font-semibold">Produk</TableCell>
                        <TableCell className="font-semibold">SKU</TableCell>
                        <TableCell className="font-semibold text-center">Jumlah</TableCell>
                        <TableCell className="font-semibold text-right">Harga</TableCell>
                        <TableCell className="font-semibold text-right">Subtotal</TableCell>
                        <TableCell></TableCell>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {poForm.items.map((item: POItem) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.name}</TableCell>
                          <TableCell>{item.sku}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell className="text-right">{formatIDR(item.price)}</TableCell>
                          <TableCell className="text-right">
                            {formatIDR((item as POItem).price * (item as POItem).quantity)}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveFromPO((item as POItem).id)}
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

          <CardFooter className="flex justify-between border-t border-gray-100 pt-4">
            <div className="text-sm text-gray-500">
              {poForm.items.length} {poForm.items.length === 1 ? "item" : "items"}
            </div>
            <div className="text-lg font-semibold">
              Total: {formatIDR(calculatePOTotal(poForm.items))}
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default PurchasingDashboardEnhanced;
