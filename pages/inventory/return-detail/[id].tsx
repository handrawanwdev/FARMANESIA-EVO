import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { NextPage } from "next";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import VerticalSidebar from "@/components/layouts/vertical-sidebar";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { 
  FaArrowLeft, 
  FaBoxOpen, 
  FaInfoCircle, 
  FaMoneyBillAlt, 
  FaRegFilePdf, 
  FaUser, 
  FaTrash, 
  FaRegListAlt,
  FaHome,
  FaClipboardCheck,
  FaTruck,
  FaCalendarAlt,
  FaChartBar,
  FaSync,
  FaChartLine,
  FaNotesMedical
} from "react-icons/fa";
import { ReturnHistoryService, returnHistoryService } from "@/modules/inventory/services/return-history-service";
import { GoodsReturn, ReturnStatus } from "@/modules/inventory/types/return-types";
import { financeIntegrationService } from "@/modules/finance/services/finance-integration-service";
import { FinanceStatus } from "@/modules/finance/services/finance-integration-service";

interface ReturnDetailPageProps {}

const ReturnDetailPage: NextPage<ReturnDetailPageProps> = () => {
  const router = useRouter();
  const { id } = router.query;
  const { toast } = useToast();
  
  // State
  const [loading, setLoading] = useState<boolean>(true);
  const [returnData, setReturnData] = useState<GoodsReturn | null>(null);
  const [financeStatus, setFinanceStatus] = useState<string>("pending");
  const [financeDetails, setFinanceDetails] = useState<any>(null);
  const [processingAction, setProcessingAction] = useState<boolean>(false);
  
  // Navigation items for inventory module
  const navigationItems = [
    { name: 'Beranda', path: '/inventory', icon: <FaHome className="w-4 h-4" /> },
    { name: 'Produk', path: '/inventory/products', icon: <FaBoxOpen className="w-4 h-4" /> },
    { name: 'Stock Opname', path: '/inventory/stocktake', icon: <FaClipboardCheck className="w-4 h-4" /> },
    { name: 'Kadaluarsa', path: '/inventory/expiry', icon: <FaCalendarAlt className="w-4 h-4" /> },
    { name: 'Laporan', path: '/inventory/reports', icon: <FaChartBar className="w-4 h-4" /> },
    { name: 'Penerimaan dan Retur', path: '/inventory/receive', icon: <FaTruck className="w-4 h-4" /> },
    { name: 'Penyesuaian', path: '/inventory/adjustment', icon: <FaSync className="w-4 h-4" /> },
    { name: 'Grafik Stok', path: '/inventory/stock-graph', icon: <FaChartLine className="w-4 h-4" /> },
  ];
  
  // Load return data
  const fetchReturnData = async () => {
    if (!id || Array.isArray(id)) return;
    
    setLoading(true);
    try {
      const data = await returnHistoryService.getReturnById(id);
      
      if (data) {
        setReturnData(data);
        
        // Fetch finance status
        try {
          const financeResponse = await financeIntegrationService.getReturnFinanceStatus(id);
          
          if (financeResponse.success && financeResponse.data) {
            setFinanceStatus(financeResponse.data.status);
            setFinanceDetails(financeResponse.data);
          }
        } catch (financeError) {
          console.error("Error fetching finance status:", financeError);
          // Fallback to pending state
          setFinanceStatus("pending");
        }
      } else {
        toast({
          title: "Error",
          description: "Pengembalian barang tidak ditemukan",
          variant: "destructive",
        });
        router.push("/inventory/return-history");
      }
    } catch (error) {
      console.error("Error fetching return data:", error);
      toast({
        title: "Error",
        description: "Gagal memuat data pengembalian",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Load data when id changes
  useEffect(() => {
    fetchReturnData();
  }, [id, router, toast]);
  
  // Cancel return
  const handleCancelReturn = async () => {
    if (!returnData || !id || Array.isArray(id)) return;
    
    if (window.confirm("Apakah Anda yakin ingin membatalkan pengembalian barang ini?")) {
      setProcessingAction(true);
      
      try {
        const result = await returnHistoryService.cancelReturn(id);
        
        if (result.success) {
          toast({
            title: "Berhasil",
            description: "Pengembalian barang berhasil dibatalkan",
          });
          
          // Refresh data
          const updatedData = await returnHistoryService.getReturnById(id);
          setReturnData(updatedData);
          
          // Refresh finance status
          try {
            const financeResponse = await financeIntegrationService.getReturnFinanceStatus(id);
            
            if (financeResponse.success && financeResponse.data) {
              setFinanceStatus(financeResponse.data.status);
              setFinanceDetails(financeResponse.data);
            }
          } catch (financeError) {
            console.error("Error fetching finance status:", financeError);
            setFinanceStatus("cancelled");
          }
        } else {
          toast({
            title: "Error",
            description: result.messages.join(", "),
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Error cancelling return:", error);
        toast({
          title: "Error",
          description: "Gagal membatalkan pengembalian barang",
          variant: "destructive",
        });
      } finally {
        setProcessingAction(false);
      }
    }
  };
  
  // Update return status
  const handleUpdateStatus = async (newStatus: ReturnStatus) => {
    if (!returnData || !id || Array.isArray(id)) return;
    
    setProcessingAction(true);
    
    try {
      const result = await returnHistoryService.updateReturn(id, {
        ...returnData,
        status: newStatus
      });
      
      if (result.success) {
        toast({
          title: "Berhasil",
          description: `Status pengembalian berhasil diubah menjadi ${newStatus}`,
        });
        
        // Refresh data
        const updatedData = await returnHistoryService.getReturnById(id);
        setReturnData(updatedData);
        
        // Refresh finance status
        try {
          const financeResponse = await financeIntegrationService.getReturnFinanceStatus(id);
          
          if (financeResponse.success && financeResponse.data) {
            setFinanceStatus(financeResponse.data.status);
            setFinanceDetails(financeResponse.data);
          }
        } catch (financeError) {
          console.error("Error fetching finance status:", financeError);
          // Update finance status based on return status
          if (newStatus === "approved") {
            setFinanceStatus("processing");
          } else if (newStatus === "complete") {
            setFinanceStatus("paid");
          } else if (newStatus === "cancelled") {
            setFinanceStatus("cancelled");
          }
        }
      } else {
        toast({
          title: "Error",
          description: result.messages.join(", "),
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating return status:", error);
      toast({
        title: "Error",
        description: "Gagal mengubah status pengembalian barang",
        variant: "destructive",
      });
    } finally {
      setProcessingAction(false);
    }
  };
  
  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row h-full">
        {/* Sidebar */}
        <VerticalSidebar />
        
        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          <Breadcrumbs 
            items={[
              { label: "Inventory", href: "/inventory" },
              { label: "Riwayat Retur", href: "/inventory/return-history" },
              { label: "Detail Retur", href: `/inventory/return-detail/${id}` }
            ]}
          />
          
          {/* Horizontal Navigation Bar */}
          <div className="bg-white border-b border-red-100 overflow-hidden m-4 rounded-lg shadow-sm">
            <div className="flex space-x-1 overflow-x-auto py-2 px-2 scrollbar-hide">
              {navigationItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                    ${item.path === '/inventory/receive' 
                      ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' 
                      : 'hover:bg-red-50 text-gray-700 hover:text-red-600'
                    }`}
                >
                  <span className="mr-1.5">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              ))}
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Back Button */}
            <div>
              <Button
                variant="outline"
                onClick={() => router.push('/inventory/return-history')}
                className="flex items-center text-red-600 hover:bg-red-50 border-red-200"
              >
                <FaArrowLeft className="mr-2 h-4 w-4" />
                Kembali ke Daftar Retur
              </Button>
            </div>
            
            <h1 className="text-2xl font-bold">Detail Pengembalian Barang</h1>
            
            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-8">
                <div className="flex flex-col items-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
                  <p className="mt-4 text-sm text-gray-500">Memuat data...</p>
                </div>
              </div>
            )}
            
            {/* Error State */}
            {!loading && !returnData && (
              <div className="flex items-center justify-center py-8">
                <div className="flex flex-col items-center">
                  <FaInfoCircle className="h-12 w-12 text-red-500" />
                  <p className="mt-4 text-gray-700">Pengembalian barang tidak ditemukan</p>
                  <Button
                    variant="outline"
                    className="mt-4 border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => id && typeof id === "string" && fetchReturnData()}
                  >
                    Coba Lagi
                  </Button>
                </div>
              </div>
            )}
            
            {/* Return Details */}
            {!loading && returnData && (
              <div className="space-y-6">
                {/* Header Card */}
                <Card>
                  <CardHeader className="pb-2 bg-gradient-to-r from-red-500 to-orange-400 text-white">
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="text-xl">Detail Pengembalian {returnData.returnNumber}</CardTitle>
                        <CardDescription className="text-gray-100">
                          {returnData.status === 'complete' ? 'Pengembalian selesai' : 'Status pengembalian: ' + returnData.status}
                        </CardDescription>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="secondary"
                          className="bg-white text-red-500 hover:bg-gray-100"
                          onClick={() => toast({
                            title: "Mencetak",
                            description: `Mencetak retur ${returnData.returnNumber}`
                          })}
                        >
                          <FaRegFilePdf className="h-4 w-4 mr-2" />
                          Cetak
                        </Button>
                        
                        {returnData.status !== 'cancelled' && returnData.status !== 'complete' && (
                          <Button
                            variant="secondary"
                            className="bg-white text-red-500 hover:bg-gray-100"
                            onClick={handleCancelReturn}
                            disabled={processingAction}
                          >
                            <FaTrash className="h-4 w-4 mr-2" />
                            Batalkan
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center">
                          <FaRegFilePdf className="h-4 w-4 text-red-500 mr-2" />
                          <span className="text-sm text-gray-500">Nomor Retur:</span>
                        </div>
                        <p className="font-medium">{returnData.returnNumber}</p>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center">
                          <FaCalendarAlt className="h-4 w-4 text-red-500 mr-2" />
                          <span className="text-sm text-gray-500">Tanggal Retur:</span>
                        </div>
                        <p className="font-medium">
                          {format(new Date(returnData.returnDate), "dd MMMM yyyy", { locale: idLocale })}
                        </p>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center">
                          <FaRegListAlt className="h-4 w-4 text-red-500 mr-2" />
                          <span className="text-sm text-gray-500">Status:</span>
                        </div>
                        <div>
                          <Badge 
                            className={
                              returnData.status === "approved" ? "bg-green-100 text-green-800 border border-green-200" :
                              returnData.status === "rejected" ? "bg-red-100 text-red-800 border border-red-200" :
                              returnData.status === "pending" ? "bg-yellow-100 text-yellow-800 border border-yellow-200" :
                              returnData.status === "complete" ? "bg-blue-100 text-blue-800 border border-blue-200" :
                              "bg-gray-100 text-gray-800 border border-gray-200"
                            }
                          >
                            {returnData.status === "approved" ? "Disetujui" :
                             returnData.status === "rejected" ? "Ditolak" :
                             returnData.status === "pending" ? "Menunggu" :
                             returnData.status === "complete" ? "Selesai" :
                             "Dibatalkan"}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center">
                          <FaTruck className="h-4 w-4 text-red-500 mr-2" />
                          <span className="text-sm text-gray-500">Supplier:</span>
                        </div>
                        <p className="font-medium">{returnData.supplierName}</p>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center">
                          <FaBoxOpen className="h-4 w-4 text-red-500 mr-2" />
                          <span className="text-sm text-gray-500">Total Item:</span>
                        </div>
                        <p className="font-medium">{returnData.items.length}</p>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center">
                          <FaRegFilePdf className="h-4 w-4 text-red-500 mr-2" />
                          <span className="text-sm text-gray-500">Status Finansial:</span>
                        </div>
                        <div>
                          <Badge 
                            className={
                              financeStatus === "pending" ? "bg-yellow-100 text-yellow-800 border border-yellow-200" :
                              financeStatus === "processing" ? "bg-blue-100 text-blue-800 border border-blue-200" :
                              financeStatus === "paid" ? "bg-green-100 text-green-800 border border-green-200" :
                              "bg-red-100 text-red-800 border border-red-200"
                            }
                          >
                            {financeStatus === "pending" ? "Menunggu" :
                             financeStatus === "processing" ? "Diproses" :
                             financeStatus === "paid" ? "Lunas" :
                             "Dibatalkan"}
                          </Badge>
                        </div>
                      </div>
                      
                      {returnData.reason && (
                        <div className="space-y-1 md:col-span-3">
                          <div className="flex items-center">
                            <FaNotesMedical className="h-4 w-4 text-red-500 mr-2" />
                            <span className="text-sm text-gray-500">Alasan:</span>
                          </div>
                          <p className="font-medium">{returnData.reason}</p>
                        </div>
                      )}
                      
                      {returnData.notes && (
                        <div className="space-y-1 md:col-span-3">
                          <div className="flex items-center">
                            <FaNotesMedical className="h-4 w-4 text-red-500 mr-2" />
                            <span className="text-sm text-gray-500">Catatan:</span>
                          </div>
                          <p className="text-sm">{returnData.notes}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
                
                {/* Items Card */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg text-red-700">Item Pengembalian</CardTitle>
                    <CardDescription>
                      Daftar produk yang dikembalikan
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader className="bg-red-50">
                        <TableRow>
                          <TableHead className="text-red-700">No.</TableHead>
                          <TableHead className="text-red-700">Produk</TableHead>
                          <TableHead className="text-red-700">Batch</TableHead>
                          <TableHead className="text-red-700">Kadaluarsa</TableHead>
                          <TableHead className="text-red-700 text-right">Jumlah</TableHead>
                          <TableHead className="text-red-700 text-right">Harga Satuan</TableHead>
                          <TableHead className="text-red-700 text-right">Subtotal</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {returnData.items.map((item, index) => (
                          <TableRow key={item.id} className={index % 2 === 0 ? '' : 'bg-red-50/30'}>
                            <TableCell className="font-medium">{index + 1}</TableCell>
                            <TableCell>
                              <div className="font-medium">{item.productName}</div>
                              {item.productSku && (
                                <div className="text-xs text-gray-500">SKU: {item.productSku}</div>
                              )}
                            </TableCell>
                            <TableCell>{item.batch}</TableCell>
                            <TableCell>
                              {format(new Date(item.expiryDate), "dd/MM/yyyy")}
                            </TableCell>
                            <TableCell className="text-right">{item.quantity}</TableCell>
                            <TableCell className="text-right">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.unitPrice)}</TableCell>
                            <TableCell className="text-right">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.subtotal)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                  <CardFooter className="flex justify-between py-4 border-t">
                    <div></div> {/* Empty div for spacing */}
                    <div className="space-y-1 text-right">
                      <div className="flex justify-between">
                        <span className="font-medium mr-8">Subtotal:</span>
                        <span>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(returnData.subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium mr-8">Pajak:</span>
                        <span>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(returnData.tax)}</span>
                      </div>
                      <Separator className="my-2" />
                      <div className="flex justify-between text-lg font-bold">
                        <span className="mr-8">Total:</span>
                        <span>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(returnData.total)}</span>
                      </div>
                    </div>
                  </CardFooter>
                </Card>
                
                {/* Finance & Kreditel Card */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg text-red-700">
                      <div className="flex items-center">
                        <FaMoneyBillAlt className="mr-2" />
                        <span>Status Keuangan</span>
                      </div>
                    </CardTitle>
                    <CardDescription>
                      Informasi status kredit supplier
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="flex justify-between">
                        <div>
                          <span className="text-sm text-gray-500">Status kredit supplier:</span>
                        </div>
                        <div>
                          <Badge 
                            className={
                              financeStatus === "pending" ? "bg-yellow-500" :
                              financeStatus === "processing" ? "bg-blue-500" :
                              financeStatus === "paid" ? "bg-green-500" :
                              "bg-red-500" // cancelled
                            }
                          >
                            {financeStatus === "pending" ? "Menunggu" :
                             financeStatus === "processing" ? "Diproses" :
                             financeStatus === "paid" ? "Dibayar" :
                             "Dibatalkan" // cancelled
                            }
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex justify-between">
                        <div>
                          <span className="text-sm text-gray-500">Tanggal pemrosesan:</span>
                        </div>
                        <div>
                          <p className="font-medium">
                            {financeStatus === 'pending' ? 'Belum diproses' : 
                             financeStatus === 'cancelled' ? 'Dibatalkan' : 
                             financeDetails && financeDetails.processedDate ? 
                               format(new Date(financeDetails.processedDate), "dd MMMM yyyy", { locale: idLocale }) :
                               format(new Date(), "dd MMMM yyyy", { locale: idLocale })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex justify-between">
                        <div>
                          <span className="text-sm text-gray-500">Jumlah kredit:</span>
                        </div>
                        <div>
                          <p className="font-medium">
                            {financeDetails && financeDetails.amount ? 
                             new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })
                               .format(financeDetails.amount) : 'Rp0'}
                          </p>
                        </div>
                      </div>
                      
                      {financeDetails && financeDetails.referenceId && (
                        <div className="flex justify-between">
                          <div>
                            <span className="text-sm text-gray-500">Referensi:</span>
                          </div>
                          <div>
                            <p className="font-medium">{financeDetails.referenceId}</p>
                          </div>
                        </div>
                      )}
                      
                      {financeDetails && financeDetails.details && financeDetails.details.notes && (
                        <div className="flex justify-between">
                          <div>
                            <span className="text-sm text-gray-500">Catatan:</span>
                          </div>
                          <div>
                            <p className="font-medium">{financeDetails.details.notes}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                  {returnData && returnData.status === 'approved' && financeStatus === 'pending' && (
                    <CardFooter className="flex justify-end space-x-2">
                      <Button
                        onClick={() => financeIntegrationService.createSupplierCredit(id as string)
                          .then(async () => {
                            toast({
                              title: "Berhasil",
                              description: "Permintaan kredit supplier telah dikirim",
                            });
                            
                            // Refresh finance status
                            const financeResponse = await financeIntegrationService.getReturnFinanceStatus(id as string);
                            if (financeResponse.success && financeResponse.data) {
                              setFinanceStatus(financeResponse.data.status);
                              setFinanceDetails(financeResponse.data);
                            }
                          })
                          .catch(error => {
                            console.error("Error processing supplier credit:", error);
                            toast({
                              title: "Error",
                              description: "Gagal memproses kredit supplier",
                              variant: "destructive",
                            });
                          })
                        }
                        className="bg-red-700 text-white hover:bg-red-800"
                        disabled={processingAction}
                      >
                        Proses Kredit Supplier
                      </Button>
                    </CardFooter>
                  )}
                </Card>
                
                {/* Audit Log Card (jika tersedia) */}
                {returnData.auditLogs && returnData.auditLogs.length > 0 && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg text-red-700">Riwayat Aktivitas</CardTitle>
                      <CardDescription>
                        Log aktivitas pengembalian barang
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {returnData.auditLogs.map((log: any, index: number) => (
                          <div key={index} className="flex">
                            <div className="mr-4 flex flex-col items-center">
                              <div className="w-2 h-2 rounded-full bg-red-500"></div>
                              {index < returnData.auditLogs!.length - 1 && <div className="w-0.5 h-full bg-red-200"></div>}
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-center">
                                <p className="font-medium">{log.action || 'Aktivitas'}</p>
                                <p className="text-sm text-gray-500">
                                  {format(new Date(log.timestamp), "dd MMM yyyy HH:mm", { locale: idLocale })}
                                </p>
                              </div>
                              <p className="text-sm">{log.description}</p>
                              <p className="text-xs text-gray-500">Oleh: {log.username || 'Sistem'}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReturnDetailPage;
