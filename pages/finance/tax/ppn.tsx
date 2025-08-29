import { NextPage } from "next";
import { useState, useEffect } from "react";
import FinanceLayout from "@/components/layouts/finance-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  FaCalculator, FaFileAlt, FaPlus, FaFileExport, 
  FaSearch, FaFilter, FaCalendarAlt, FaChartBar,
  FaEdit, FaTrash, FaEye, FaCheckCircle, FaExclamationTriangle
} from "react-icons/fa";

const PPNPage: NextPage = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [ppnData, setPpnData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    type: "Output",
    description: "",
    baseAmount: "",
    vatRate: "11",
    invoiceNumber: "",
    customerSupplier: "",
    date: new Date().toISOString().split('T')[0]
  });

  // Fetch PPN data
  useEffect(() => {
    fetchPPNData();
  }, [activeTab, searchTerm, filterType, currentPage]);

  const fetchPPNData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "10",
        search: searchTerm,
        type: filterType
      });
      
      const response = await fetch(`/api/finance/tax/ppn?${params}`);
      const result = await response.json();
      
      if (result.success) {
        setPpnData(result.data);
      }
    } catch (error) {
      console.error('Error fetching PPN data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/finance/tax/ppn', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const result = await response.json();
      
      if (result.success) {
        setIsCreateModalOpen(false);
        setFormData({
          type: "Output",
          description: "",
          baseAmount: "",
          vatRate: "11",
          invoiceNumber: "",
          customerSupplier: "",
          date: new Date().toISOString().split('T')[0]
        });
        fetchPPNData();
      }
    } catch (error) {
      console.error('Error creating PPN transaction:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { 
      style: 'currency', 
      currency: 'IDR',
      minimumFractionDigits: 0 
    }).format(amount);
  };

  if (loading && !ppnData) {
    return (
      <FinanceLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </FinanceLayout>
    );
  }
  
  return (
    <FinanceLayout>
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">PPN (Pajak Pertambahan Nilai)</h1>
            <p className="text-gray-600">Pengelolaan Pajak Pertambahan Nilai</p>
          </div>
          
          <div className="mt-4 md:mt-0 flex items-center space-x-2">
            <Button 
              variant="outline"
              className="border-orange-200 text-orange-700 hover:bg-orange-50"
            >
              <FaFileExport className="mr-2 h-4 w-4" />
              Export SPT
            </Button>
            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white">
                  <FaPlus className="mr-2 h-4 w-4" />
                  Transaksi Baru
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Tambah Transaksi PPN</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateTransaction} className="space-y-4">
                  <div>
                    <Label htmlFor="type">Jenis PPN</Label>
                    <Select value={formData.type} onValueChange={(value) => setFormData({...formData, type: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Output">PPN Keluaran</SelectItem>
                        <SelectItem value="Input">PPN Masukan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="description">Deskripsi</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="baseAmount">Jumlah Dasar</Label>
                    <Input
                      id="baseAmount"
                      type="number"
                      value={formData.baseAmount}
                      onChange={(e) => setFormData({...formData, baseAmount: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="invoiceNumber">No. Faktur</Label>
                    <Input
                      id="invoiceNumber"
                      value={formData.invoiceNumber}
                      onChange={(e) => setFormData({...formData, invoiceNumber: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="customerSupplier">Customer/Supplier</Label>
                    <Input
                      id="customerSupplier"
                      value={formData.customerSupplier}
                      onChange={(e) => setFormData({...formData, customerSupplier: e.target.value})}
                      required
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                      Batal
                    </Button>
                    <Button type="submit" className="bg-orange-500 hover:bg-orange-600">
                      Simpan
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        
        {/* PPN Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="bg-orange-50 p-1 border border-orange-100">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white font-medium"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="input" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white font-medium"
            >
              PPN Masukan
            </TabsTrigger>
            <TabsTrigger 
              value="output" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white font-medium"
            >
              PPN Keluaran
            </TabsTrigger>
            <TabsTrigger 
              value="report" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white font-medium"
            >
              Laporan
            </TabsTrigger>
          </TabsList>
          
          {/* Overview Tab Content */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-orange-100 overflow-hidden neo-shadow relative">
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-100 rounded-full opacity-20 transform translate-x-12 -translate-y-12 blur-md"></div>
                <div className="absolute bottom-0 left-0 w-28 h-28 bg-amber-100 rounded-full opacity-30 transform -translate-x-14 translate-y-14 blur-md"></div>
                
                {/* Top decorative bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-amber-500 to-orange-400"></div>
                
                <CardHeader className="p-4 bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100">
                  <CardTitle className="text-base font-bold text-orange-800">PPN Keluaran (Output VAT)</CardTitle>
                </CardHeader>
                
                <CardContent className="p-4">
                  <div className="text-3xl font-bold text-orange-800">
                    {ppnData?.summary ? formatCurrency(ppnData.summary.outputVAT) : 'Rp 28.750.000'}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {ppnData?.summary ? `${ppnData.summary.transactionCount} Transaksi` : '87 Transaksi Penjualan'}
                  </div>
                  
                  <div className="mt-4 p-3 bg-orange-50 rounded-lg">
                    <div className="text-sm font-medium text-gray-700">
                      Periode Pajak: {ppnData?.summary?.period || 'Maret 2025'}
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-orange-100 overflow-hidden neo-shadow relative">
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-100 rounded-full opacity-20 transform translate-x-12 -translate-y-12 blur-md"></div>
                <div className="absolute bottom-0 left-0 w-28 h-28 bg-amber-100 rounded-full opacity-30 transform -translate-x-14 translate-y-14 blur-md"></div>
                
                {/* Top decorative bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-amber-500 to-orange-400"></div>
                
                <CardHeader className="p-4 bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100">
                  <CardTitle className="text-base font-bold text-orange-800">PPN Masukan (Input VAT)</CardTitle>
                </CardHeader>
                
                <CardContent className="p-4">
                  <div className="text-3xl font-bold text-orange-800">Rp 15.250.000</div>
                  <div className="text-sm text-gray-600 mt-1">53 Transaksi Pembelian</div>
                  
                  <div className="mt-4 p-3 bg-orange-50 rounded-lg">
                    <div className="text-sm font-medium text-gray-700">Periode Pajak: Maret 2025</div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-orange-100 overflow-hidden neo-shadow relative">
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-100 rounded-full opacity-20 transform translate-x-12 -translate-y-12 blur-md"></div>
                <div className="absolute bottom-0 left-0 w-28 h-28 bg-amber-100 rounded-full opacity-30 transform -translate-x-14 translate-y-14 blur-md"></div>
                
                {/* Top decorative bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-amber-500 to-orange-400"></div>
                
                <CardHeader className="p-4 bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100">
                  <CardTitle className="text-base font-bold text-orange-800">Kurang Bayar</CardTitle>
                </CardHeader>
                
                <CardContent className="p-4">
                  <div className="text-3xl font-bold text-red-600">Rp 13.500.000</div>
                  <div className="text-sm text-gray-600 mt-1">Jatuh Tempo: 15 April 2025</div>
                  
                  <div className="mt-4">
                    <Button className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white">
                      Generate Bukti Bayar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Card className="border-orange-100 overflow-hidden neo-shadow relative">
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-100 rounded-full opacity-20 transform translate-x-16 -translate-y-16 blur-md"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-amber-100 rounded-full opacity-30 transform -translate-x-16 translate-y-16 blur-md"></div>
              
              {/* Top decorative bar */}
              <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-amber-500 to-orange-400"></div>
              
              <CardHeader className="p-4 bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-base font-bold text-orange-800">Transaksi Terbaru</CardTitle>
                  <Button variant="outline" size="sm" className="border-orange-200 text-orange-700 hover:bg-orange-50">
                    <FaSearch className="mr-2 h-3 w-3" />
                    Filter
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-orange-50">
                    <TableRow>
                      <TableHead className="text-orange-800">Tanggal</TableHead>
                      <TableHead className="text-orange-800">No. Faktur</TableHead>
                      <TableHead className="text-orange-800">Deskripsi</TableHead>
                      <TableHead className="text-orange-800">Tipe</TableHead>
                      <TableHead className="text-orange-800 text-right">DPP</TableHead>
                      <TableHead className="text-orange-800 text-right">PPN</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow className="hover:bg-orange-50">
                      <TableCell>28/03/2025</TableCell>
                      <TableCell>FP-010001</TableCell>
                      <TableCell>Penjualan Obat</TableCell>
                      <TableCell>Keluaran</TableCell>
                      <TableCell className="text-right">Rp 10.000.000</TableCell>
                      <TableCell className="text-right font-medium">Rp 1.100.000</TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-orange-50">
                      <TableCell>27/03/2025</TableCell>
                      <TableCell>FP-010002</TableCell>
                      <TableCell>Pembelian Stok Vitamin</TableCell>
                      <TableCell>Masukan</TableCell>
                      <TableCell className="text-right">Rp 5.000.000</TableCell>
                      <TableCell className="text-right font-medium">Rp 550.000</TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-orange-50">
                      <TableCell>26/03/2025</TableCell>
                      <TableCell>FP-010003</TableCell>
                      <TableCell>Penjualan Peralatan Kesehatan</TableCell>
                      <TableCell>Keluaran</TableCell>
                      <TableCell className="text-right">Rp 8.500.000</TableCell>
                      <TableCell className="text-right font-medium">Rp 935.000</TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-orange-50">
                      <TableCell>25/03/2025</TableCell>
                      <TableCell>FP-010004</TableCell>
                      <TableCell>Pembelian Alat Kesehatan</TableCell>
                      <TableCell>Masukan</TableCell>
                      <TableCell className="text-right">Rp 7.200.000</TableCell>
                      <TableCell className="text-right font-medium">Rp 792.000</TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-orange-50">
                      <TableCell>24/03/2025</TableCell>
                      <TableCell>FP-010005</TableCell>
                      <TableCell>Penjualan Obat Resep</TableCell>
                      <TableCell>Keluaran</TableCell>
                      <TableCell className="text-right">Rp 12.300.000</TableCell>
                      <TableCell className="text-right font-medium">Rp 1.353.000</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Placeholder for other tabs */}
          <TabsContent value="input" className="space-y-4">
            <Card className="border-orange-100 overflow-hidden neo-shadow">
              <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-amber-500 to-orange-400"></div>
              <CardContent className="p-8 text-center">
                <FaCalculator className="h-16 w-16 mx-auto text-orange-400 mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">PPN Masukan (Input VAT)</h3>
                <p className="text-gray-600 mb-6">Kelola faktur pajak masukan dari pembelian dan pengeluaran perusahaan</p>
                <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white">
                  <FaPlus className="mr-2 h-4 w-4" />
                  Tambah Faktur Masukan
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="output" className="space-y-4">
            <Card className="border-orange-100 overflow-hidden neo-shadow">
              <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-amber-500 to-orange-400"></div>
              <CardContent className="p-8 text-center">
                <FaFileAlt className="h-16 w-16 mx-auto text-orange-400 mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">PPN Keluaran (Output VAT)</h3>
                <p className="text-gray-600 mb-6">Kelola faktur pajak keluaran dari penjualan dan pendapatan perusahaan</p>
                <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white">
                  <FaPlus className="mr-2 h-4 w-4" />
                  Tambah Faktur Keluaran
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="report" className="space-y-4">
            <Card className="border-orange-100 overflow-hidden neo-shadow">
              <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-amber-500 to-orange-400"></div>
              <CardContent className="p-8 text-center">
                <FaChartBar className="h-16 w-16 mx-auto text-orange-400 mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">Laporan SPT Masa PPN</h3>
                <p className="text-gray-600 mb-6">Generate dan export laporan SPT Masa PPN untuk pelaporan pajak</p>
                <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white">
                  <FaFileExport className="mr-2 h-4 w-4" />
                  Generate Laporan PPN
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </FinanceLayout>
  );
};

export default PPNPage;
