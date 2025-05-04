import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import SettingsLayout from '@/components/layouts/settings-layout';
import Link from 'next/link';
import { useSubscription } from '@/context/subscription-context';
import SubscriptionLimitAlert from '@/components/common/subscription-limit-alert';
import { ChevronDown, ExternalLink, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaSearch, 
  FaBuilding,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaUserMd,
  FaUserTie,
  FaUsers,
  FaExclamationTriangle
} from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '@/components/LoadingSpinner';

// Branch interface for type safety
interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  apa: string;
  apaId?: string | number;
  employeeCount?: number;
  openHours: string;
  status: string;
  establishedDate?: string;
  code?: string;
  tenantId?: string;
  updatedAt?: Date;
  createdAt?: Date;
}

// Pharmacist interface for dropdown selection
interface Pharmacist {
  id: string | number;
  name: string;
  email: string;
  phone: string;
  branch: string;
  branches?: string[];
  isMultiBranch?: boolean;
  status: string;
}

// Dummy pharmacist data that would normally come from the API
const initialPharmacists: Pharmacist[] = [
  {
    id: 1,
    name: 'Dr. Ahmad Suherman',
    email: 'ahmad.s@farmax.co.id',
    phone: '0812-3456-7890',
    branch: 'Cabang Utama',
    branches: ['Cabang Utama'],
    isMultiBranch: false,
    status: 'active'
  },
  {
    id: 6,
    name: 'Dr. Hasan Sadikin',
    email: 'hasan@farmax.co.id',
    phone: '0877-8765-4321',
    branch: 'Cabang Timur',
    status: 'inactive'
  },
  {
    id: 7,
    name: 'Dr. Siti Faridah',
    email: 'siti.f@farmax.co.id',
    phone: '0878-1234-5678',
    branch: 'Cabang Barat',
    status: 'active'
  },
  {
    id: 8,
    name: 'Dr. Budi Rahardjo',
    email: 'budi.r@farmax.co.id',
    phone: '0819-8765-4321',
    branch: 'Cabang Selatan',
    status: 'active'
  }
];

// Dummy data for branches
const initialBranches: Branch[] = [
  {
    id: '1',
    name: 'Cabang Utama',
    address: 'Jl. Gatot Subroto No. 123, Jakarta Selatan',
    phone: '021-5551234',
    email: 'cabang.utama@farmax.co.id',
    apa: 'Dr. Ahmad Suherman',
    apaId: 1, // Reference to the pharmacist ID
    employeeCount: 12,
    openHours: '08:00 - 21:00',
    status: 'active',
    establishedDate: '2022-01-15'
  },
  {
    id: '2',
    name: 'Cabang Timur',
    address: 'Jl. Raya Bogor Km. 26, Jakarta Timur',
    phone: '021-8701234',
    email: 'cabang.timur@farmax.co.id',
    apa: 'Dr. Hasan Sadikin',
    apaId: 6,
    employeeCount: 8,
    openHours: '08:00 - 21:00',
    status: 'active',
    establishedDate: '2022-06-10'
  },
  {
    id: '3',
    name: 'Cabang Barat',
    address: 'Jl. Panjang No. 76, Jakarta Barat',
    phone: '021-5371234',
    email: 'cabang.barat@farmax.co.id',
    apa: 'Dr. Siti Faridah',
    apaId: 7,
    employeeCount: 7,
    openHours: '08:00 - 21:00',
    status: 'active',
    establishedDate: '2023-02-20'
  },
  {
    id: '4',
    name: 'Cabang Selatan',
    address: 'Jl. Fatmawati No. 50, Jakarta Selatan',
    phone: '021-7501234',
    email: 'cabang.selatan@farmax.co.id',
    apa: 'Dr. Budi Rahardjo',
    apaId: 8,
    employeeCount: 5,
    openHours: '09:00 - 21:00',
    status: 'inactive',
    establishedDate: '2023-08-05'
  }
];

export default function BranchesPage() {
  const router = useRouter();
  const { currentUsage, willExceedLimit, getLimitForResource, getPlanName } = useSubscription();
  
  const [branches, setBranches] = useState<Branch[]>([]);
  const [pharmacists, setPharmacists] = useState<Pharmacist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddBranchOpen, setIsAddBranchOpen] = useState(false);
  const [isEditBranchOpen, setIsEditBranchOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showLimitAlert, setShowLimitAlert] = useState(false);
  const [showAddPharmacistDropdown, setShowAddPharmacistDropdown] = useState(false);
  const [showEditPharmacistDropdown, setShowEditPharmacistDropdown] = useState(false);
  const [newBranch, setNewBranch] = useState<Branch>({
    id: '',
    name: '',
    address: '',
    phone: '',
    email: '',
    apa: '',
    apaId: '',
    openHours: '08:00 - 21:00',
    status: 'active'
  });

  // Load data ketika komponen dimuat
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setLoadingError(null);
      
      try {
        // Fetch data cabang
        const branchesResponse = await axios.get('/api/settings/branches');
        
        if (branchesResponse.data.success) {
          setBranches(branchesResponse.data.data);
        } else {
          throw new Error('Failed to fetch branches data');
        }
        
        // Fetch data apoteker for APA assignment
        try {
          const pharmacistsResponse = await axios.get('/api/settings/employees', {
            params: { role: 'Apoteker' }
          });
          
          if (pharmacistsResponse.data.success) {
            setPharmacists(pharmacistsResponse.data.data);
          }
        } catch (error) {
          // Fallback to static data for pharmacists
          setPharmacists(initialPharmacists);
          console.error("Error fetching pharmacists:", error);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoadingError('Gagal memuat data cabang');
        
        // Fallback ke data statis
        setBranches(initialBranches);
        setPharmacists(initialPharmacists);
        
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Filter branches based on search
  const filteredBranches = branches.filter(branch => 
    branch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    branch.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    branch.apa?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Check if adding a new branch would exceed subscription limits
  const checkBranchLimit = () => {
    // Get only active branches count
    const activeBranchesCount = branches.filter(b => b.status === 'active').length;
    
    // Check if adding another branch would exceed the subscription limit
    const willExceed = willExceedLimit('branches', 1);
    
    if (willExceed) {
      setShowLimitAlert(true);
      return true; // Limit exceeded
    }
    
    return false; // Under limit
  };

  const handleAddBranch = async () => {
    if (!newBranch.name || !newBranch.address || !newBranch.phone || !newBranch.apa || !newBranch.apaId) {
      toast.error('Mohon lengkapi semua informasi cabang');
      return;
    }
    
    // Check if adding a branch would exceed the subscription limit
    if (checkBranchLimit()) {
      toast.error(`Batas cabang pada paket ${getPlanName()} Anda telah tercapai`);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Create branch code from name
      const code = 'CBG-' + newBranch.name.substring(0, 3).toUpperCase() + 
                  '-' + Math.floor(Math.random() * 900 + 100);
      
      // Prepare branch data for API
      const branchData = {
        ...newBranch,
        code,
        employeeCount: 0
      };
      
      // Call API to add branch
      const response = await axios.post('/api/settings/branches', branchData);
      
      if (response.data.success) {
        // Update state with the new branch
        setBranches([...branches, response.data.data]);
        
        // Reset form
        setNewBranch({
          id: '',
          name: '',
          address: '',
          phone: '',
          email: '',
          apa: '',
          apaId: '',
          openHours: '08:00 - 21:00',
          status: 'active'
        });
        
        setIsAddBranchOpen(false);
        toast.success('Cabang berhasil ditambahkan!');
      } else {
        toast.error(response.data.error || 'Gagal menambahkan cabang');
      }
    } catch (error: any) {
      console.error('Error adding branch:', error);
      toast.error(error.response?.data?.error || 'Gagal menambahkan cabang');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBranch = async (branchId: string) => {
    try {
      // Call API to deactivate branch
      const response = await axios.put(`/api/settings/branches?id=${branchId}`, {
        status: 'inactive'
      });
      
      if (response.data.success) {
        // Update state
        setBranches(branches.map(branch => 
          branch.id === branchId 
            ? { ...branch, status: 'inactive' } 
            : branch
        ));
        
        toast.success('Cabang berhasil dinonaktifkan!');
      } else {
        toast.error(response.data.error || 'Gagal menonaktifkan cabang');
      }
    } catch (error: any) {
      console.error('Error deactivating branch:', error);
      toast.error(error.response?.data?.error || 'Gagal menonaktifkan cabang');
    }
  };

  const handleReactivateBranch = async (branchId: string) => {
    try {
      // Call API to reactivate branch
      const response = await axios.put(`/api/settings/branches?id=${branchId}`, {
        status: 'active'
      });
      
      if (response.data.success) {
        // Update state
        setBranches(branches.map(branch => 
          branch.id === branchId 
            ? { ...branch, status: 'active' } 
            : branch
        ));
        
        toast.success('Cabang berhasil diaktifkan kembali!');
      } else {
        toast.error(response.data.error || 'Gagal mengaktifkan kembali cabang');
      }
    } catch (error: any) {
      console.error('Error reactivating branch:', error);
      toast.error(error.response?.data?.error || 'Gagal mengaktifkan kembali cabang');
    }
  };

  const openEditBranch = (branch: Branch) => {
    setSelectedBranch(branch);
    setIsEditBranchOpen(true);
  };

  const handleUpdateBranch = async () => {
    if (!selectedBranch) return;
    
    if (!selectedBranch.name || !selectedBranch.address || !selectedBranch.phone || 
        !selectedBranch.apa || !selectedBranch.apaId) {
      toast.error('Mohon lengkapi semua informasi cabang');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Call API to update branch
      const response = await axios.put(`/api/settings/branches?id=${selectedBranch.id}`, selectedBranch);
      
      if (response.data.success) {
        // Update state
        setBranches(branches.map(branch => 
          branch.id === selectedBranch.id 
            ? response.data.data 
            : branch
        ));
        
        setSelectedBranch(null);
        setIsEditBranchOpen(false);
        toast.success('Cabang berhasil diperbarui!');
      } else {
        toast.error(response.data.error || 'Gagal memperbarui cabang');
      }
    } catch (error: any) {
      console.error('Error updating branch:', error);
      toast.error(error.response?.data?.error || 'Gagal memperbarui cabang');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Render loading state
  if (isLoading) {
    return (
      <SettingsLayout>
        <div className="flex items-center justify-center min-h-[70vh]">
          <LoadingSpinner size="lg" text="Memuat data cabang..." />
        </div>
      </SettingsLayout>
    );
  }

  return (
    <SettingsLayout>
      <Head>
        <title>Manajemen Cabang - FARMAX</title>
        <meta name="description" content="Kelola cabang apotek Anda" />
      </Head>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Manajemen Cabang</h1>
            <p className="text-gray-500">Kelola cabang apotek Anda</p>
          </div>
          <Button 
            onClick={() => setIsAddBranchOpen(true)} 
            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
          >
            <FaPlus className="mr-2" /> Tambah Cabang
          </Button>
        </div>

        <Card className="border-orange-100">
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <CardTitle>Daftar Cabang</CardTitle>
              <div className="relative w-full md:w-64">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input 
                  placeholder="Cari cabang..." 
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              <Card className="bg-orange-50 border-orange-100">
                <CardContent className="p-4">
                  <div className="flex items-start">
                    <div className="rounded-full bg-orange-100 p-2 mr-3">
                      <FaBuilding className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-700">Total Cabang</h3>
                      <p className="text-2xl font-bold text-orange-600">{branches.filter(b => b.status === 'active').length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-orange-50 border-orange-100">
                <CardContent className="p-4">
                  <div className="flex items-start">
                    <div className="rounded-full bg-orange-100 p-2 mr-3">
                      <FaUserMd className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-700">Apoteker Penanggung Jawab</h3>
                      <p className="text-2xl font-bold text-orange-600">{branches.filter(b => b.status === 'active').length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-orange-50 border-orange-100">
                <CardContent className="p-4">
                  <div className="flex items-start">
                    <div className="rounded-full bg-orange-100 p-2 mr-3">
                      <FaUsers className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-700">Total Karyawan</h3>
                      <p className="text-2xl font-bold text-orange-600">
                        {branches.filter(b => b.status === 'active').reduce((sum, branch) => sum + (branch.employeeCount || 0), 0)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Cabang</TableHead>
                  <TableHead>Alamat</TableHead>
                  <TableHead>Apoteker Penanggung Jawab</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBranches.map((branch) => (
                  <TableRow key={branch.id}>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{branch.name}</div>
                        <div className="flex items-center text-xs text-gray-600">
                          <FaPhoneAlt className="w-3 h-3 mr-1.5" />
                          {branch.phone}
                        </div>
                        <div className="flex items-center text-xs text-gray-600">
                          <FaEnvelope className="w-3 h-3 mr-1.5" />
                          {branch.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-start">
                          <FaMapMarkerAlt className="w-3.5 h-3.5 mr-1.5 text-gray-500 mt-0.5" />
                          <span>{branch.address}</span>
                        </div>
                        <div className="text-xs text-gray-600">
                          Jam Operasional: {branch.openHours}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center">
                          <FaUserMd className="w-3.5 h-3.5 mr-1.5 text-blue-500" />
                          {branch.apa}
                        </div>
                        <div className="flex items-center text-xs text-gray-600">
                          <FaUsers className="w-3 h-3 mr-1.5" />
                          {(branch.employeeCount || 0)} karyawan
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {branch.status === 'active' ? (
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-200">Aktif</Badge>
                      ) : (
                        <Badge variant="outline" className="border-red-300 text-red-700">Nonaktif</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-8 border-orange-200 hover:bg-orange-50 text-orange-700"
                          onClick={() => openEditBranch(branch)}
                        >
                          <FaEdit className="mr-1" /> Edit
                        </Button>
                        
                        {branch.status === 'active' ? (
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="h-8 border-red-200 hover:bg-red-50 text-red-700"
                            onClick={() => handleDeleteBranch(branch.id)}
                          >
                            <FaTrash className="mr-1" /> Nonaktifkan
                          </Button>
                        ) : (
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="h-8 border-green-200 hover:bg-green-50 text-green-700"
                            onClick={() => handleReactivateBranch(branch.id)}
                          >
                            <FaBuilding className="mr-1" /> Aktifkan
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredBranches.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-6 text-gray-500">
                      Tidak ada cabang yang ditemukan
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Add Branch Dialog */}
      <Dialog open={isAddBranchOpen} onOpenChange={setIsAddBranchOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Cabang Baru</DialogTitle>
            <DialogDescription>
              Masukkan informasi cabang baru di bawah ini.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Cabang</Label>
              <Input 
                id="name" 
                placeholder="Contoh: Cabang Utara" 
                value={newBranch.name}
                onChange={(e) => setNewBranch({...newBranch, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Alamat Lengkap</Label>
              <Textarea 
                id="address" 
                placeholder="Masukkan alamat lengkap" 
                value={newBranch.address}
                onChange={(e) => setNewBranch({...newBranch, address: e.target.value})}
                className="min-h-[80px]"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Telepon</Label>
                <Input 
                  id="phone" 
                  placeholder="021-XXXXXXX" 
                  value={newBranch.phone}
                  onChange={(e) => setNewBranch({...newBranch, phone: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email"
                  placeholder="cabang@farmax.co.id" 
                  value={newBranch.email}
                  onChange={(e) => setNewBranch({...newBranch, email: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="apa">Apoteker Penanggung Jawab</Label>
              <div className="relative">
                <div 
                  className="flex items-center justify-between h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background cursor-pointer"
                  onClick={() => setShowAddPharmacistDropdown(!showAddPharmacistDropdown)}
                >
                  <span className={newBranch.apa ? "text-foreground" : "text-muted-foreground"}>
                    {newBranch.apa || "Pilih apoteker penanggung jawab"}
                  </span>
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </div>
                
                {showAddPharmacistDropdown && (
                  <div className="absolute z-10 w-full mt-1 rounded-md border border-orange-100 bg-white shadow-lg">
                    <div className="max-h-[200px] overflow-auto py-1">
                      {pharmacists.length > 0 ? (
                        pharmacists.map((pharmacist) => (
                          <div 
                            key={pharmacist.id}
                            className="px-3 py-2 text-sm cursor-pointer hover:bg-orange-50 flex justify-between items-center"
                            onClick={() => {
                              setNewBranch({
                                ...newBranch,
                                apa: pharmacist.name,
                                apaId: pharmacist.id
                              });
                              setShowAddPharmacistDropdown(false);
                            }}
                          >
                            <div className="flex items-center">
                              <FaUserMd className="text-red-600 mr-2 h-4 w-4" />
                              <span>{pharmacist.name}</span>
                            </div>
                            <div className="text-xs text-gray-500">{pharmacist.branch}</div>
                          </div>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-sm text-gray-500">Tidak ada apoteker tersedia</div>
                      )}
                      
                      <div className="border-t border-orange-100 mt-1">
                        <div 
                          className="px-3 py-2 text-sm cursor-pointer hover:bg-orange-50 flex items-center text-orange-600 font-medium"
                          onClick={() => router.push('/settings/employees')}
                        >
                          <PlusCircle className="h-4 w-4 mr-2" />
                          Tambah apoteker baru
                          <ExternalLink className="h-3 w-3 ml-1" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {pharmacists.length === 0 && (
                <div className="flex items-center mt-2 text-xs text-orange-600">
                  <FaExclamationTriangle className="h-3 w-3 mr-1" />
                  <span>Tidak ada apoteker tersedia. <Link href="/settings/employees" className="underline font-medium">Tambah apoteker baru</Link></span>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="openHours">Jam Operasional</Label>
              <Input 
                id="openHours" 
                placeholder="Contoh: 08:00 - 21:00" 
                value={newBranch.openHours}
                onChange={(e) => setNewBranch({...newBranch, openHours: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddBranchOpen(false)}>Batal</Button>
            <Button 
              onClick={handleAddBranch}
              disabled={!newBranch.name || !newBranch.address || !newBranch.phone || !newBranch.apa || !newBranch.apaId}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              Tambah Cabang
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Branch Dialog */}
      <Dialog open={isEditBranchOpen} onOpenChange={setIsEditBranchOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Cabang</DialogTitle>
            <DialogDescription>
              Ubah informasi cabang di bawah ini.
            </DialogDescription>
          </DialogHeader>
          {selectedBranch && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nama Cabang</Label>
                <Input 
                  id="edit-name" 
                  value={selectedBranch.name}
                  onChange={(e) => setSelectedBranch({...selectedBranch, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-address">Alamat Lengkap</Label>
                <Textarea 
                  id="edit-address" 
                  value={selectedBranch.address}
                  onChange={(e) => setSelectedBranch({...selectedBranch, address: e.target.value})}
                  className="min-h-[80px]"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-phone">Telepon</Label>
                  <Input 
                    id="edit-phone" 
                    value={selectedBranch.phone}
                    onChange={(e) => setSelectedBranch({...selectedBranch, phone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-email">Email</Label>
                  <Input 
                    id="edit-email" 
                    type="email"
                    value={selectedBranch.email}
                    onChange={(e) => setSelectedBranch({...selectedBranch, email: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-apa">Apoteker Penanggung Jawab</Label>
                <div className="relative">
                  <div 
                    className="flex items-center justify-between h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background cursor-pointer"
                    onClick={() => setShowEditPharmacistDropdown(!showEditPharmacistDropdown)}
                  >
                    <span className={selectedBranch.apa ? "text-foreground" : "text-muted-foreground"}>
                      {selectedBranch.apa || "Pilih apoteker penanggung jawab"}
                    </span>
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </div>
                  
                  {showEditPharmacistDropdown && (
                    <div className="absolute z-10 w-full mt-1 rounded-md border border-orange-100 bg-white shadow-lg">
                      <div className="max-h-[200px] overflow-auto py-1">
                        {pharmacists.length > 0 ? (
                          pharmacists.map((pharmacist) => (
                            <div 
                              key={pharmacist.id}
                              className="px-3 py-2 text-sm cursor-pointer hover:bg-orange-50 flex justify-between items-center"
                              onClick={() => {
                                setSelectedBranch({
                                  ...selectedBranch,
                                  apa: pharmacist.name,
                                  apaId: pharmacist.id
                                });
                                setShowEditPharmacistDropdown(false);
                              }}
                            >
                              <div className="flex items-center">
                                <FaUserMd className="text-red-600 mr-2 h-4 w-4" />
                                <span>{pharmacist.name}</span>
                              </div>
                              <div className="text-xs text-gray-500">{pharmacist.branch}</div>
                            </div>
                          ))
                        ) : (
                          <div className="px-3 py-2 text-sm text-gray-500">Tidak ada apoteker tersedia</div>
                        )}
                        
                        <div className="border-t border-orange-100 mt-1">
                          <div 
                            className="px-3 py-2 text-sm cursor-pointer hover:bg-orange-50 flex items-center text-orange-600 font-medium"
                            onClick={() => router.push('/settings/employees')}
                          >
                            <PlusCircle className="h-4 w-4 mr-2" />
                            Tambah apoteker baru
                            <ExternalLink className="h-3 w-3 ml-1" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                {pharmacists.length === 0 && (
                  <div className="flex items-center mt-2 text-xs text-orange-600">
                    <FaExclamationTriangle className="h-3 w-3 mr-1" />
                    <span>Tidak ada apoteker tersedia. <Link href="/settings/employees" className="underline font-medium">Tambah apoteker baru</Link></span>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-openHours">Jam Operasional</Label>
                <Input 
                  id="edit-openHours" 
                  value={selectedBranch.openHours}
                  onChange={(e) => setSelectedBranch({...selectedBranch, openHours: e.target.value})}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditBranchOpen(false)}>Batal</Button>
            <Button 
              onClick={handleUpdateBranch}
              disabled={!selectedBranch?.name || !selectedBranch?.address || !selectedBranch?.phone || !selectedBranch?.apa || !selectedBranch?.apaId}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              Simpan Perubahan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Subscription Limit Alert */}
      <SubscriptionLimitAlert
        isOpen={showLimitAlert}
        onClose={() => setShowLimitAlert(false)}
        resourceType="cabang"
        currentPlan={getPlanName()}
        limit={getLimitForResource('branches')}
      />
    </SettingsLayout>
  );
}
