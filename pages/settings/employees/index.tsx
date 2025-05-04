import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import SettingsLayout from '@/components/layouts/settings-layout';
import Link from 'next/link';
import { useSubscription } from '@/context/subscription-context';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'; 
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaSearch, 
  FaUserMd, 
  FaUserTie, 
  FaPrescriptionBottleAlt, 
  FaMoneyBillWave,
  FaUserCog,
  FaFilter,
  FaBuilding,
  FaPhoneAlt,
  FaEnvelope,
  FaIdCard
} from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '@/components/LoadingSpinner';

/**
 * Employee interface for type safety
 */
interface Employee {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  branch: string;
  branches?: string[];
  isMultiBranch?: boolean;
  avatar: string;
  status: string;
  joinDate: string;
  username: string;
  password?: string;
  newPassword?: string;
  tenantId?: string;
  updatedAt?: Date;
  createdAt?: Date;
}

interface Branch {
  id: string;
  name: string;
  code: string;
  status: string;
}

interface Role {
  id: string;
  name: string;
  description?: string;
}

// Placeholder data jika dibutuhkan untuk fallback
const initialDummyEmployees: Employee[] = [
  {
    id: "mock-emp-1",
    name: 'Dr. Anita Wijaya',
    role: 'Apoteker',
    email: 'anita.w@farmanesia.co.id',
    phone: '081234567890',
    branch: 'Cabang Pusat',
    branches: ['Cabang Pusat'],
    isMultiBranch: false,
    avatar: '/images/avatars/pharmacist-1.jpg',
    status: 'Active',
    joinDate: '2022-08-15',
    username: 'anitaw'
  },
  {
    id: "mock-emp-2",
    name: 'Budi Santoso',
    role: 'Asisten Apoteker',
    email: 'budi.s@farmanesia.co.id',
    phone: '081234567891',
    branch: 'Cabang Pusat',
    branches: ['Cabang Pusat', 'Cabang Barat'],
    isMultiBranch: true,
    avatar: '/images/avatars/staff-1.jpg',
    status: 'Active',
    joinDate: '2022-09-01',
    username: 'budis'
  }
];

function EmployeesPage() {
  const router = useRouter();
  const { currentUsage, getLimitForResource, willExceedLimit, getPlanName } = useSubscription();
  
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  const [isEditEmployeeOpen, setIsEditEmployeeOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterBranch, setFilterBranch] = useState('');
  const [isMultiBranch, setIsMultiBranch] = useState(false);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    role: '',
    email: '',
    phone: '',
    branch: '',
    branches: [] as string[],
    isMultiBranch: false,
    status: 'Active',
    username: '',
    password: ''
  });
  const [autoGeneratePassword, setAutoGeneratePassword] = useState(false);

  // Load data ketika komponen dimuat
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setLoadingError(null);
      
      try {
        // Fetch karyawan
        const employeesResponse = await axios.get('/api/settings/employees');
        
        if (employeesResponse.data.success) {
          setEmployees(employeesResponse.data.data);
        } else {
          throw new Error('Failed to fetch employees data');
        }
        
        // Fetch cabang
        const branchesResponse = await axios.get('/api/settings/branches');
        
        if (branchesResponse.data.success) {
          setBranches(branchesResponse.data.data);
        } else {
          throw new Error('Failed to fetch branches data');
        }
        
        // Fetch roles
        try {
          const rolesResponse = await axios.get('/api/settings/roles');
          if (rolesResponse.data.success) {
            setRoles(rolesResponse.data.data);
          }
        } catch (error) {
          // Fallback ke data statis untuk role
          setRoles([
            { id: '1', name: 'Super Admin' },
            { id: '2', name: 'Apoteker' },
            { id: '3', name: 'Asisten Apoteker' },
            { id: '4', name: 'Gudang' },
            { id: '5', name: 'Finance' }
          ]);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoadingError('Gagal memuat data');
        
        // Fallback ke data statis
        setEmployees(initialDummyEmployees);
        setBranches([
          { id: '1', name: 'Cabang Pusat', code: 'CP-001', status: 'Active' },
          { id: '2', name: 'Cabang Barat', code: 'CB-002', status: 'Active' },
          { id: '3', name: 'Cabang Timur', code: 'CT-003', status: 'Active' }
        ]);
        setRoles([
          { id: '1', name: 'Super Admin' },
          { id: '2', name: 'Apoteker' },
          { id: '3', name: 'Asisten Apoteker' },
          { id: '4', name: 'Gudang' },
          { id: '5', name: 'Finance' }
        ]);
        
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Filter employees based on search and filters
  const filteredEmployees = employees.filter(employee => {
    const matchesSearch = employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (employee.email && employee.email.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesRole = filterRole === '' || employee.role === filterRole;
    const matchesBranch = filterBranch === '' || employee.branch === filterBranch;
    
    return matchesSearch && matchesRole && matchesBranch;
  });

  // Generate random password
  const generateRandomPassword = (length = 10) => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      password += charset[randomIndex];
    }
    return password;
  };
  
  // Generate username from name
  const generateUsername = (name: string) => {
    if (!name) return '';
    // Ambil nama depan dan belakang
    const nameParts = name.toLowerCase().split(' ');
    let username = '';
    
    if (nameParts.length > 1) {
      // Jika ada nama belakang, gabungkan huruf pertama nama depan dengan nama belakang
      username = nameParts[0].charAt(0) + nameParts[nameParts.length - 1];
    } else {
      // Jika hanya satu kata, gunakan nama tersebut
      username = nameParts[0];
    }
    
    // Tambahkan 3 angka random
    const randomNum = Math.floor(Math.random() * 900) + 100; // 100-999
    return username + randomNum;
  };

  const handleAddEmployee = async () => {
    if (
      !newEmployee.name ||
      !newEmployee.role ||
      (!newEmployee.branch && !newEmployee.isMultiBranch) ||
      (newEmployee.isMultiBranch && newEmployee.branches.length === 0) ||
      !newEmployee.username ||
      !newEmployee.password
    ) {
      toast.error('Mohon lengkapi semua data karyawan!');
      return;
    }
    
    // Check if subscription would be exceeded
    if (willExceedLimit('users', 1)) {
      toast.error(`Batas karyawan pada paket ${getPlanName()} Anda telah tercapai`);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Prepare branch info based on whether it's multi-branch or single branch
      const branchInfo = newEmployee.isMultiBranch
        ? { 
            branch: 'Multi Cabang',
            branches: newEmployee.branches,
            isMultiBranch: true
          }
        : { 
            branch: newEmployee.branch,
            branches: [newEmployee.branch],
            isMultiBranch: false
          };
      
      // Panggil API untuk menambahkan karyawan
      const response = await axios.post('/api/settings/employees', {
        ...newEmployee,
        ...branchInfo,
      });
      
      if (response.data.success) {
        // Update state dengan data baru
        setEmployees(prevEmployees => [...prevEmployees, response.data.data]);
        
        // Reset form
        setNewEmployee({
          name: '',
          role: '',
          email: '',
          phone: '',
          branch: '',
          branches: [],
          isMultiBranch: false,
          status: 'Active',
          username: '',
          password: ''
        });
        setAutoGeneratePassword(false);
        setSelectedBranches([]);
        setIsMultiBranch(false);
        setIsAddEmployeeOpen(false);
        
        toast.success('Karyawan berhasil ditambahkan!');
      } else {
        toast.error(response.data.error || 'Gagal menambahkan karyawan');
      }
    } catch (error: any) {
      console.error('Error adding employee:', error);
      toast.error(error.response?.data?.error || 'Gagal menambahkan karyawan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditEmployee = async () => {
    if (!selectedEmployee) return;
    
    setIsSubmitting(true);
    
    try {
      // Prepare branch info based on whether it's multi-branch or single branch
      const branchInfo = isMultiBranch
        ? { 
            branch: 'Multi Cabang',
            branches: selectedBranches,
            isMultiBranch: true
          }
        : { 
            branch: selectedEmployee.branch,
            branches: [selectedEmployee.branch],
            isMultiBranch: false
          };
      
      // Prepare data untuk update
      const updateData = {
        ...selectedEmployee,
        ...branchInfo
      };
      
      // If a new password is set, include it
      if (selectedEmployee.newPassword) {
        updateData.password = selectedEmployee.newPassword;
      }
      
      // Remove unnecessary fields
      delete updateData.newPassword;
      
      // Panggil API untuk update karyawan
      const response = await axios.put(`/api/settings/employees?id=${selectedEmployee.id}`, updateData);
      
      if (response.data.success) {
        // Update state dengan data baru
        setEmployees(prevEmployees => 
          prevEmployees.map(emp => 
            emp.id === selectedEmployee.id ? response.data.data : emp
          )
        );
        
        setSelectedEmployee(null);
        setSelectedBranches([]);
        setIsMultiBranch(false);
        setIsEditEmployeeOpen(false);
        
        toast.success('Karyawan berhasil diperbarui!');
      } else {
        toast.error(response.data.error || 'Gagal memperbarui karyawan');
      }
    } catch (error: any) {
      console.error('Error updating employee:', error);
      toast.error(error.response?.data?.error || 'Gagal memperbarui karyawan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEmployee = async (employeeId: string) => {
    try {
      // Panggil API untuk menghapus/menonaktifkan karyawan
      const response = await axios.put(`/api/settings/employees?id=${employeeId}`, {
        status: 'Inactive'
      });
      
      if (response.data.success) {
        // Update state
        setEmployees(employees.map(emp => 
          emp.id === employeeId 
            ? { ...emp, status: 'Inactive' } 
            : emp
        ));
        
        toast.success('Karyawan berhasil dinonaktifkan!');
      } else {
        toast.error(response.data.error || 'Gagal menonaktifkan karyawan');
      }
    } catch (error: any) {
      console.error('Error deactivating employee:', error);
      toast.error(error.response?.data?.error || 'Gagal menonaktifkan karyawan');
    }
  };

  const handleReactivateEmployee = async (employeeId: string) => {
    try {
      // Panggil API untuk mengaktifkan kembali karyawan
      const response = await axios.put(`/api/settings/employees?id=${employeeId}`, {
        status: 'Active'
      });
      
      if (response.data.success) {
        // Update state
        setEmployees(employees.map(emp => 
          emp.id === employeeId 
            ? { ...emp, status: 'Active' } 
            : emp
        ));
        
        toast.success('Karyawan berhasil diaktifkan kembali!');
      } else {
        toast.error(response.data.error || 'Gagal mengaktifkan kembali karyawan');
      }
    } catch (error: any) {
      console.error('Error reactivating employee:', error);
      toast.error(error.response?.data?.error || 'Gagal mengaktifkan kembali karyawan');
    }
  };

  const handleEditClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsMultiBranch(!!employee.isMultiBranch);
    setSelectedBranches(employee.branches || []);
    setIsEditEmployeeOpen(true);
  };
  
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setNewEmployee({ ...newEmployee, name });
    
    if (autoGeneratePassword) {
      const username = generateUsername(name);
      const password = generateRandomPassword();
      setNewEmployee(prev => ({ ...prev, name, username, password }));
    }
  };
  
  const toggleAutoGeneratePassword = () => {
    const newValue = !autoGeneratePassword;
    setAutoGeneratePassword(newValue);
    
    if (newValue && newEmployee.name) {
      const username = generateUsername(newEmployee.name);
      const password = generateRandomPassword();
      setNewEmployee(prev => ({ ...prev, username, password }));
    }
  };
  
  // Render loading state
  if (isLoading) {
    return (
      <SettingsLayout>
        <div className="flex items-center justify-center min-h-[70vh]">
          <LoadingSpinner size="lg" text="Memuat data karyawan..." />
        </div>
      </SettingsLayout>
    );
  }

  return (
    <SettingsLayout>
      <Head>
        <title>Kelola Karyawan | FARMANESIA-EVO</title>
      </Head>
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Kelola Karyawan</h1>
            <p className="text-gray-600">Tambah, edit, dan kelola karyawan Anda</p>
          </div>
          
          <div className="flex space-x-2">
            <Button 
              onClick={() => setIsAddEmployeeOpen(true)}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              <FaPlus className="mr-2" /> Tambah Karyawan
            </Button>
          </div>
        </div>

        {loadingError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <p>{loadingError}</p>
            <p className="text-sm">Data yang ditampilkan adalah data statis.</p>
          </div>
        )}
        
        {/* Search and Filter */}
        <Card className="mb-6 border-red-100">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Cari karyawan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-gray-300"
                />
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
              </div>
              
              <div>
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="">Semua Peran</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.name}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <select
                  value={filterBranch}
                  onChange={(e) => setFilterBranch(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="">Semua Cabang</option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.name}>
                      {branch.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Employees Table */}
        <Card className="border-red-100">
          <CardHeader>
            <CardTitle>Daftar Karyawan</CardTitle>
            <CardDescription>
              Menampilkan {filteredEmployees.length} dari {employees.length} karyawan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Karyawan</TableHead>
                  <TableHead>Peran</TableHead>
                  <TableHead>Cabang</TableHead>
                  <TableHead>Kontak</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmployees.length > 0 ? (
                  filteredEmployees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell>
                        <div className="flex items-center">
                          <Avatar className="h-10 w-10 mr-3">
                            {employee.avatar ? (
                              <AvatarImage src={employee.avatar} alt={employee.name} />
                            ) : null}
                            <AvatarFallback className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                              {getInitials(employee.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-semibold">{employee.name}</div>
                            <div className="text-sm text-gray-500">@{employee.username}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="border-orange-300 text-orange-700">
                          {employee.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {employee.isMultiBranch ? (
                          <div>
                            <Badge className="bg-blue-100 text-blue-800 border-0">Multi Cabang</Badge>
                            <div className="text-xs text-gray-500 mt-1">
                              {employee.branches?.join(', ')}
                            </div>
                          </div>
                        ) : (
                          employee.branch
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <div className="flex items-center text-sm">
                            <FaEnvelope className="mr-2 text-gray-400" />
                            {employee.email}
                          </div>
                          <div className="flex items-center text-sm mt-1">
                            <FaPhoneAlt className="mr-2 text-gray-400" />
                            {employee.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {employee.status === 'Active' ? (
                          <Badge className="bg-green-100 text-green-800 border-0">
                            Aktif
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800 border-0">
                            Nonaktif
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button 
                            onClick={() => handleEditClick(employee)}
                            size="sm" 
                            variant="outline"
                            className="text-blue-600 border-blue-200 hover:bg-blue-50"
                          >
                            <FaEdit />
                          </Button>
                          
                          {employee.status === 'Active' ? (
                            <Button 
                              onClick={() => handleDeleteEmployee(employee.id)}
                              size="sm" 
                              variant="outline" 
                              className="text-red-600 border-red-200 hover:bg-red-50"
                            >
                              <FaTrash />
                            </Button>
                          ) : (
                            <Button 
                              onClick={() => handleReactivateEmployee(employee.id)}
                              size="sm" 
                              variant="outline" 
                              className="text-green-600 border-green-200 hover:bg-green-50"
                            >
                              Aktifkan
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <div className="flex flex-col items-center justify-center">
                        <FaUserTie className="text-gray-300 text-5xl mb-3" />
                        <p className="text-gray-500">Tidak ada karyawan yang ditemukan</p>
                        {(searchQuery || filterRole || filterBranch) && (
                          <Button 
                            variant="link" 
                            onClick={() => {
                              setSearchQuery('');
                              setFilterRole('');
                              setFilterBranch('');
                            }}
                            className="mt-2"
                          >
                            Reset filter
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        
        {/* Add Employee Dialog */}
        <Dialog open={isAddEmployeeOpen} onOpenChange={setIsAddEmployeeOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Tambah Karyawan Baru</DialogTitle>
              <DialogDescription>
                Tambahkan karyawan baru ke sistem. Isi semua informasi dengan benar.
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="col-span-2">
                <Label htmlFor="name">Nama Lengkap</Label>
                <Input 
                  id="name" 
                  value={newEmployee.name} 
                  onChange={handleNameChange}
                  placeholder="Masukkan nama lengkap karyawan"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="role">Peran</Label>
                <select
                  id="role"
                  value={newEmployee.role}
                  onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-md mt-1"
                >
                  <option value="">Pilih Peran</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.name}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <Label htmlFor="multi-branch">Penempatan</Label>
                <div className="flex items-center space-x-2 mt-2">
                  <input 
                    type="checkbox" 
                    id="multi-branch" 
                    checked={newEmployee.isMultiBranch}
                    onChange={(e) => setNewEmployee({...newEmployee, isMultiBranch: e.target.checked, branch: ''})}
                    className="mr-2"
                  />
                  <Label htmlFor="multi-branch" className="cursor-pointer">
                    Karyawan Multi Cabang
                  </Label>
                </div>
              </div>
              
              {newEmployee.isMultiBranch ? (
                <div className="col-span-2">
                  <Label>Pilih Cabang (Multi)</Label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {branches.map((branch) => (
                      <div key={branch.id} className="flex items-center">
                        <input 
                          type="checkbox" 
                          id={`branch-${branch.id}`} 
                          checked={newEmployee.branches.includes(branch.name)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewEmployee({
                                ...newEmployee, 
                                branches: [...newEmployee.branches, branch.name]
                              });
                            } else {
                              setNewEmployee({
                                ...newEmployee, 
                                branches: newEmployee.branches.filter(b => b !== branch.name)
                              });
                            }
                          }}
                          className="mr-2"
                        />
                        <Label htmlFor={`branch-${branch.id}`} className="cursor-pointer">
                          {branch.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="col-span-2">
                  <Label htmlFor="branch">Cabang</Label>
                  <select
                    id="branch"
                    value={newEmployee.branch}
                    onChange={(e) => setNewEmployee({...newEmployee, branch: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-md mt-1"
                    disabled={newEmployee.isMultiBranch}
                  >
                    <option value="">Pilih Cabang</option>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.name}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              
              <div>
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email"
                  value={newEmployee.email || ''}
                  onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
                  placeholder="email@farmanesia.co.id"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="phone">No. Telepon</Label>
                <Input 
                  id="phone" 
                  value={newEmployee.phone || ''}
                  onChange={(e) => setNewEmployee({...newEmployee, phone: e.target.value})}
                  placeholder="08xxxxxxxxxx"
                  className="mt-1"
                />
              </div>
              
              <div className="col-span-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="generate-password">Kredensial Akses</Label>
                  <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      id="generate-password" 
                      checked={autoGeneratePassword}
                      onChange={toggleAutoGeneratePassword}
                      className="mr-2"
                    />
                    <Label htmlFor="generate-password" className="text-sm cursor-pointer">
                      Buat otomatis
                    </Label>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <Input 
                      id="username" 
                      value={newEmployee.username}
                      onChange={(e) => setNewEmployee({...newEmployee, username: e.target.value})}
                      placeholder="Username"
                      className="mb-2"
                      disabled={autoGeneratePassword}
                    />
                  </div>
                  <div>
                    <Input 
                      id="password" 
                      type="text"
                      value={newEmployee.password}
                      onChange={(e) => setNewEmployee({...newEmployee, password: e.target.value})}
                      placeholder="Password"
                      disabled={autoGeneratePassword}
                    />
                  </div>
                </div>
                
                {autoGeneratePassword && (
                  <p className="text-sm text-gray-500 mt-2">
                    Username dan password akan dibuat otomatis berdasarkan nama
                  </p>
                )}
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setIsAddEmployeeOpen(false)}
              >
                Batal
              </Button>
              <Button 
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                onClick={handleAddEmployee}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" /> 
                    Menyimpan...
                  </>
                ) : (
                  'Simpan Karyawan'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        
        {/* Edit Employee Dialog */}
        <Dialog open={isEditEmployeeOpen} onOpenChange={setIsEditEmployeeOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Edit Karyawan</DialogTitle>
              <DialogDescription>
                Update informasi karyawan. Isi hanya data yang ingin diubah.
              </DialogDescription>
            </DialogHeader>
            
            {selectedEmployee && (
              <div className="grid grid-cols-2 gap-4 py-4">
                <div className="col-span-2">
                  <Label htmlFor="edit-name">Nama Lengkap</Label>
                  <Input 
                    id="edit-name" 
                    value={selectedEmployee.name} 
                    onChange={(e) => setSelectedEmployee({...selectedEmployee, name: e.target.value})}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="edit-role">Peran</Label>
                  <select
                    id="edit-role"
                    value={selectedEmployee.role}
                    onChange={(e) => setSelectedEmployee({...selectedEmployee, role: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-md mt-1"
                  >
                    <option value="">Pilih Peran</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.name}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <Label htmlFor="edit-multi-branch">Penempatan</Label>
                  <div className="flex items-center space-x-2 mt-2">
                    <input 
                      type="checkbox" 
                      id="edit-multi-branch" 
                      checked={isMultiBranch}
                      onChange={(e) => {
                        setIsMultiBranch(e.target.checked);
                        if (!e.target.checked) {
                          setSelectedEmployee({...selectedEmployee, isMultiBranch: false, branch: branches[0]?.name || ''});
                        } else {
                          setSelectedEmployee({...selectedEmployee, isMultiBranch: true, branch: 'Multi Cabang'});
                        }
                      }}
                      className="mr-2"
                    />
                    <Label htmlFor="edit-multi-branch" className="cursor-pointer">
                      Karyawan Multi Cabang
                    </Label>
                  </div>
                </div>
                
                {isMultiBranch ? (
                  <div className="col-span-2">
                    <Label>Pilih Cabang (Multi)</Label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {branches.map((branch) => (
                        <div key={branch.id} className="flex items-center">
                          <input 
                            type="checkbox" 
                            id={`edit-branch-${branch.id}`} 
                            checked={selectedBranches.includes(branch.name)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedBranches([...selectedBranches, branch.name]);
                              } else {
                                setSelectedBranches(selectedBranches.filter(b => b !== branch.name));
                              }
                            }}
                            className="mr-2"
                          />
                          <Label htmlFor={`edit-branch-${branch.id}`} className="cursor-pointer">
                            {branch.name}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="col-span-2">
                    <Label htmlFor="edit-branch">Cabang</Label>
                    <select
                      id="edit-branch"
                      value={selectedEmployee.branch}
                      onChange={(e) => setSelectedEmployee({...selectedEmployee, branch: e.target.value})}
                      className="w-full p-2 border border-gray-300 rounded-md mt-1"
                      disabled={isMultiBranch}
                    >
                      <option value="">Pilih Cabang</option>
                      {branches.map((branch) => (
                        <option key={branch.id} value={branch.name}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                <div>
                  <Label htmlFor="edit-email">Email</Label>
                  <Input 
                    id="edit-email" 
                    type="email"
                    value={selectedEmployee.email || ''}
                    onChange={(e) => setSelectedEmployee({...selectedEmployee, email: e.target.value})}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="edit-phone">No. Telepon</Label>
                  <Input 
                    id="edit-phone" 
                    value={selectedEmployee.phone || ''}
                    onChange={(e) => setSelectedEmployee({...selectedEmployee, phone: e.target.value})}
                    className="mt-1"
                  />
                </div>
                
                <div className="col-span-2">
                  <Label htmlFor="edit-username">Username</Label>
                  <Input 
                    id="edit-username" 
                    value={selectedEmployee.username}
                    onChange={(e) => setSelectedEmployee({...selectedEmployee, username: e.target.value})}
                    className="mt-1"
                  />
                </div>
                
                <div className="col-span-2">
                  <Label htmlFor="edit-password">Password Baru (kosongkan jika tidak diubah)</Label>
                  <Input 
                    id="edit-password" 
                    type="password"
                    value={selectedEmployee.newPassword || ''}
                    onChange={(e) => setSelectedEmployee({...selectedEmployee, newPassword: e.target.value})}
                    placeholder="Masukkan password baru"
                    className="mt-1"
                  />
                </div>
              </div>
            )}
            
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => {
                  setSelectedEmployee(null);
                  setIsEditEmployeeOpen(false);
                }}
              >
                Batal
              </Button>
              <Button 
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                onClick={handleEditEmployee}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" /> 
                    Menyimpan...
                  </>
                ) : (
                  'Simpan Perubahan'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </SettingsLayout>
  );
}

// Helper function for generating avatar initials
function getInitials(name: string): string {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
}

EmployeesPage.getLayout = function getLayout(page: React.ReactNode) {
  return <SettingsLayout>{page}</SettingsLayout>;
};

export default EmployeesPage;
