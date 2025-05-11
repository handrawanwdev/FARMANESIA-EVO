import React, { useState, useEffect } from 'react'
import { 
  Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter 
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import { FaHandshake, FaPlus, FaEdit, FaTrash, FaPhone, FaMapMarkerAlt, FaFileContract, FaExclamationCircle } from 'react-icons/fa'
import { useToast } from '@/components/ui/use-toast'
import axios from 'axios'

// Define supplier type
interface Supplier {
  id: string;
  name: string;
  address?: string;
  contact?: string;
  email?: string;
  terms?: string;
  status?: 'active' | 'inactive';
  lastOrder?: string;
  creditLimit?: number;
  remainingCredit?: number;
}

// Mock data for suppliers - will be replaced with API data when available
const mockSuppliers: Supplier[] = [
  { 
    id: "sup001", 
    name: "PT Kimia Farma", 
    address: "Jl. Veteran No. 45, Jakarta", 
    contact: "021-5555-1234", 
    email: "order@kimiafarma.co.id",
    terms: "Net 30", 
    status: "active" as const, 
    lastOrder: "2025-05-01",
    creditLimit: 50000000,
    remainingCredit: 35000000
  },
  { 
    id: "sup002", 
    name: "PT Indofarma Global", 
    address: "Jl. Mangga Dua Raya No. 12, Jakarta", 
    contact: "021-5555-5678", 
    email: "sales@indofarmaglobal.co.id",
    terms: "Net 15", 
    status: "active" as const, 
    lastOrder: "2025-05-10",
    creditLimit: 75000000,
    remainingCredit: 25000000
  },
  { 
    id: "sup003", 
    name: "PT Kalbe Farma", 
    address: "Jl. Jenderal Sudirman Kav. 25, Jakarta", 
    contact: "021-5555-9012", 
    email: "procurement@kalbefarma.co.id",
    terms: "Net 45", 
    status: "active" as const, 
    lastOrder: "2025-04-25",
    creditLimit: 100000000,
    remainingCredit: 60000000
  },
  { 
    id: "sup005", 
    name: "PT Dexa Medica", 
    address: "Jl. Jenderal Ahmad Yani No. 7, Palembang", 
    contact: "0711-5555-7890", 
    email: "purchase@dexamedica.co.id",
    terms: "Net 60", 
    status: "inactive" as const, 
    lastOrder: "2025-03-15",
    creditLimit: 60000000,
    remainingCredit: 10000000
  },
  { 
    id: "sup004", 
    name: "PT Sanbe Farma", 
    address: "Jl. Imam Bonjol No. 31, Bandung", 
    contact: "022-5555-3456", 
    email: "order@sanbefarma.co.id",
    terms: "Net 30", 
    status: "active" as const, 
    lastOrder: "2025-05-05",
    creditLimit: 80000000,
    remainingCredit: 45000000
  },
];

export const SupplierManagement = () => {
  const { toast } = useToast();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  // Load mock data first, then try to fetch from API (Data Mock First pattern)
  useEffect(() => {
    // Initialize with mock data immediately for better UX
    setSuppliers(mockSuppliers);
    setIsLoading(false);
    
    // Then try to fetch real data from API
    const fetchSuppliers = async () => {
      try {
        setIsLoading(true);
        // Use the correct API endpoint '/api/suppliers' as documented
        const response = await axios.get('/api/suppliers', {
          // Add timeout to prevent long waiting times
          timeout: 5000,
          // Add error handling on the request level
          validateStatus: (status) => status < 500
        });
        
        if (response.status === 200 && response.data && Array.isArray(response.data)) {
          // Only update if we got valid data
          setSuppliers(response.data);
          setIsError(false);
        } else {
          // Log issue but keep using mock data already loaded
          console.warn('API returned invalid data format, using mock data');
          setIsError(true);
        }
      } catch (error) {
        // Properly log error with details
        console.error('Error fetching suppliers:', error);
        setIsError(true);
        
        // We're already using mock data, just log a message for user
        toast({
          title: "Menggunakan data lokal",
          description: "Tidak dapat terhubung ke server. Menampilkan data supplier lokal.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    // Fetch with a slight delay to allow UI to render with mock data first
    const timeoutId = setTimeout(fetchSuppliers, 300);
    return () => clearTimeout(timeoutId);
  }, [toast]);

  // Filter suppliers based on search query
  const filteredSuppliers = suppliers.filter((supplier: Supplier) => 
    supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    supplier.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (supplier.address && supplier.address.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Format currency 
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { 
      style: 'currency', 
      currency: 'IDR',
      maximumFractionDigits: 0 
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center text-gray-800">
            <FaHandshake className="mr-2 h-6 w-6 text-red-600" />
            Manajemen Supplier
          </h2>
          <p className="text-gray-500 mt-1">
            Kelola data dan informasi supplier untuk memudahkan transaksi pemesanan
          </p>
        </div>
        <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
          <FaPlus className="mr-2 h-4 w-4" /> Tambah Supplier
        </Button>
      </div>

      {/* Search and filter */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Cari Supplier</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-3">
            <Input
              placeholder="Cari berdasarkan nama, id, atau alamat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <div className="flex gap-2">
              <Button variant="outline" className="border-red-200 text-red-600 hover:text-red-700 hover:bg-red-50">
                Semua
              </Button>
              <Button variant="outline" className="border-red-200 text-red-600 hover:text-red-700 hover:bg-red-50">
                Aktif
              </Button>
              <Button variant="outline" className="border-red-200 text-red-600 hover:text-red-700 hover:bg-red-50">
                Tidak Aktif
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Suppliers Table */}
      <Card className="border-red-100 shadow-sm overflow-hidden">
        <CardHeader className="pb-0">
          <CardTitle className="text-lg">Daftar Supplier</CardTitle>
          <CardDescription>
            Total {filteredSuppliers.length} supplier
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-red-100 overflow-hidden">
            <Table>
              <TableHeader className="bg-red-50">
                <TableRow>
                  <TableHead className="w-[300px]">Nama Supplier</TableHead>
                  <TableHead>Kontak</TableHead>
                  <TableHead>Term Pembayaran</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Limit Kredit</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSuppliers.map((supplier) => (
                  <TableRow key={supplier.id} className="hover:bg-red-50/30">
                    <TableCell className="font-medium">
                      <div>
                        {supplier.name}
                        <div className="text-xs text-gray-500 flex items-center mt-1">
                          <FaMapMarkerAlt className="mr-1 h-3 w-3" /> {supplier.address || 'Tidak ada alamat'}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="flex items-center">
                          <FaPhone className="mr-1 h-3 w-3 text-gray-500" /> {supplier.contact}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {supplier.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <FaFileContract className="mr-1.5 h-3 w-3 text-orange-500" /> 
                        <span>{supplier.terms}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {supplier.status === 'active' ? (
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Aktif</Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Tidak Aktif</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div>
                        {formatCurrency(supplier.creditLimit || 0)}
                        <div className="text-xs text-gray-500 mt-1">
                          Sisa: {formatCurrency(supplier.remainingCredit || 0)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-500 hover:text-orange-600 hover:bg-orange-50">
                          <FaEdit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50">
                          <FaTrash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredSuppliers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10">
                      <div className="flex flex-col items-center">
                        <FaExclamationCircle className="h-8 w-8 text-gray-300 mb-2" />
                        <span className="text-gray-500">Tidak ada supplier yang ditemukan</span>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <div className="text-sm text-gray-500">
            Menampilkan {filteredSuppliers.length} dari {suppliers.length} supplier
          </div>
          
          {/* Pagination would go here */}
          <div className="flex gap-1">
            <Button variant="outline" size="sm" className="border-red-200 hover:bg-red-50 hover:text-red-600">Sebelumnya</Button>
            <Button variant="outline" size="sm" className="border-red-200 hover:bg-red-50 hover:text-red-600">Selanjutnya</Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};
