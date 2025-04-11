import React, { useState } from 'react';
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

// Employee interface for type safety
interface Employee {
  id: number;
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
  password: string;
  newPassword?: string;
}

// Dummy data for employees
const initialEmployees: Employee[] = [
  {
    id: 1,
    name: 'Dr. Ahmad Suherman',
    role: 'Apoteker',
    email: 'ahmad.s@farmax.co.id',
    phone: '0812-3456-7890',
    branch: 'Cabang Utama',
    branches: ['Cabang Utama'],
    isMultiBranch: false,
    avatar: '/avatars/ahmad.jpg',
    status: 'active',
    joinDate: '2023-01-15',
    username: 'ahmad.s',
    password: '********'
  },
  {
    id: 2,
    name: 'Budi Santoso',
    role: 'Super Admin',
    email: 'budi@farmax.co.id',
    phone: '0813-2345-6789',
    branch: 'Cabang Utama',
    avatar: '/avatars/budi.jpg',
    status: 'active',
    joinDate: '2022-05-20',
    username: 'budi',
    password: '********'
  },
  {
    id: 3,
    name: 'Siti Aminah',
    role: 'Asisten Apoteker',
    email: 'siti@farmax.co.id',
    phone: '0857-1234-5678',
    branch: 'Cabang Utama',
    avatar: '/avatars/siti.jpg',
    status: 'active',
    joinDate: '2023-08-10',
    username: 'siti',
    password: '********'
  },
  {
    id: 4,
    name: 'Joko Widodo',
    role: 'Gudang',
    email: 'joko@farmax.co.id',
    phone: '0822-9876-5432',
    branch: 'Cabang Timur',
    avatar: '/avatars/joko.jpg',
    status: 'active',
    joinDate: '2023-03-05',
    username: 'joko',
    password: '********'
  },
  {
    id: 5,
    name: 'Ratna Dewi',
    role: 'Finance',
    email: 'ratna@farmax.co.id',
    phone: '0815-5678-9012',
    branch: 'Cabang Barat',
    avatar: '/avatars/ratna.jpg',
    status: 'active',
    joinDate: '2023-06-12',
    username: 'ratna',
    password: '********'
  },
  {
    id: 6,
    name: 'Dr. Hasan Sadikin',
    role: 'Apoteker',
    email: 'hasan@farmax.co.id',
    phone: '0877-8765-4321',
    branch: 'Cabang Timur',
    avatar: '/avatars/hasan.jpg',
    status: 'inactive',
    joinDate: '2022-11-18',
    username: 'hasan',
    password: '********'
  }
];

// Role icons mapping
const roleIcons: Record<'Super Admin' | 'Apoteker' | 'Asisten Apoteker' | 'Gudang' | 'Finance', React.ReactNode> = {
  'Super Admin': <FaUserCog className="w-4 h-4 text-purple-500" />,
  'Apoteker': <FaUserMd className="w-4 h-4 text-blue-500" />,
  'Asisten Apoteker': <FaUserTie className="w-4 h-4 text-green-500" />,
  'Gudang': <FaPrescriptionBottleAlt className="w-4 h-4 text-amber-500" />,
  'Finance': <FaMoneyBillWave className="w-4 h-4 text-red-500" />
};

// Branch data
const branches = [
  { id: 1, name: 'Cabang Utama' },
  { id: 2, name: 'Cabang Timur' },
  { id: 3, name: 'Cabang Barat' }
];

// Role data
const roles = [
  { id: 1, name: 'Super Admin' },
  { id: 2, name: 'Apoteker' },
  { id: 3, name: 'Asisten Apoteker' },
  { id: 4, name: 'Gudang' },
  { id: 5, name: 'Finance' }
];

export default function EmployeesPage() {
  const router = useRouter();
  const { currentUsage, getLimitForResource, willExceedLimit, getPlanName } = useSubscription();
  
  const [employees, setEmployees] = useState(initialEmployees);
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
    branches: [] as string[],  // For multi-branch selection
    isMultiBranch: false,     // Flag to indicate multi-branch employee
    status: 'active',
    username: '',
    password: ''
  });
  const [autoGeneratePassword, setAutoGeneratePassword] = useState(false);

  // Filter employees based on search and filters
  const filteredEmployees = employees.filter(employee => {
    const matchesSearch = employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          employee.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === '' || employee.role === filterRole;
    const matchesBranch = filterBranch === '' || employee.branch === filterBranch;
    
    return matchesSearch && matchesRole && matchesBranch;
  });

  const handleAddEmployee = () => {
    const employeeId = employees.length > 0 ? Math.max(...employees.map(e => e.id)) + 1 : 1;
    const today = new Date().toISOString().split('T')[0];
    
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
    
    const newEmployeeData = {
      ...newEmployee,
      ...branchInfo,
      id: employeeId,
      joinDate: today,
      avatar: '/avatars/default.jpg'
    };
    
    setEmployees([...employees, newEmployeeData]);
    setNewEmployee({
      name: '',
      role: '',
      email: '',
      phone: '',
      branch: '',
      branches: [],
      isMultiBranch: false,
      status: 'active',
      username: '',
      password: ''
    });
    setAutoGeneratePassword(false);
    setSelectedBranches([]);
    setIsMultiBranch(false);
    setIsAddEmployeeOpen(false);
  };

  const handleDeleteEmployee = (employeeId: number) => {
    setEmployees(employees.map(emp => 
      emp.id === employeeId 
        ? { ...emp, status: 'inactive' } 
        : emp
    ));
  };

  const handleReactivateEmployee = (employeeId: number) => {
    setEmployees(employees.map(emp => 
      emp.id === employeeId 
        ? { ...emp, status: 'active' } 
        : emp
    ));
  };

  const openEditEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsEditEmployeeOpen(true);
  };

  const handleUpdateEmployee = () => {
    if (!selectedEmployee) return;
    
    // Prepare data based on whether it's multi-branch or single branch
    let updatedEmployee: Employee;
    
    if (selectedEmployee.isMultiBranch) {
      // For multi-branch employees
      if (!selectedEmployee.branches || selectedEmployee.branches.length === 0) {
        return; // Don't update if no branches selected
      }
      
      updatedEmployee = {
        ...selectedEmployee,
        branch: 'Multi Cabang',
        isMultiBranch: true,
        password: selectedEmployee.newPassword || selectedEmployee.password,
        newPassword: undefined
      };
    } else {
      // For single branch employees
      updatedEmployee = {
        ...selectedEmployee,
        branches: [selectedEmployee.branch], // Store the single branch in the branches array too
        isMultiBranch: false,
        password: selectedEmployee.newPassword || selectedEmployee.password,
        newPassword: undefined
      };
    }
    
    setEmployees(employees.map(emp => 
      emp.id === selectedEmployee.id ? updatedEmployee : emp
    ));
    
    setIsEditEmployeeOpen(false);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part: string) => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  // Function to generate username from name
  const generateUsername = (name: string) => {
    if (!name) return '';
    // Convert to lowercase, remove spaces, take first 8 chars
    return name.toLowerCase().replace(/\s+/g, '.').substring(0, 8);
  };

  // Function to generate a random password
  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  // Handle username generation when name changes
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    const username = generateUsername(newName);
    setNewEmployee({...newEmployee, name: newName, username: username});
  };

  // Handle auto password generation
  const handleToggleAutoPassword = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setAutoGeneratePassword(isChecked);
    if (isChecked) {
      setNewEmployee({...newEmployee, password: generateRandomPassword()});
    } else {
      setNewEmployee({...newEmployee, password: ''});
    }
  };

  return (
    <SettingsLayout>
      <Head>
        <title>Manajemen Karyawan - FARMAX</title>
        <meta name="description" content="Kelola data karyawan apotek" />
      </Head>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Manajemen Karyawan</h1>
            <p className="text-gray-500">Kelola data karyawan apotek Anda</p>
          </div>
          <Button 
            onClick={() => setIsAddEmployeeOpen(true)} 
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
          >
            <FaPlus className="mr-2" /> Tambah Karyawan
          </Button>
        </div>

        <Card className="border-orange-100">
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <CardTitle>Daftar Karyawan</CardTitle>
              <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
                <div className="relative w-full md:w-64">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input 
                    placeholder="Cari karyawan..." 
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <select 
                    className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                  >
                    <option value="">Semua Role</option>
                    {roles.map(role => (
                      <option key={role.id} value={role.name}>{role.name}</option>
                    ))}
                  </select>
                  <select 
                    className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={filterBranch}
                    onChange={(e) => setFilterBranch(e.target.value)}
                  >
                    <option value="">Semua Cabang</option>
                    {branches.map(branch => (
                      <option key={branch.id} value={branch.name}>{branch.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Jabatan</TableHead>
                  <TableHead>Kontak</TableHead>
                  <TableHead>Cabang</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmployees.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarImage src={employee.avatar} alt={employee.name} />
                          <AvatarFallback className="bg-gradient-to-br from-orange-400 to-amber-600 text-white">
                            {getInitials(employee.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{employee.name}</div>
                          <div className="text-xs text-gray-500">Bergabung: {employee.joinDate}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        {roleIcons[employee.role as 'Super Admin' | 'Apoteker' | 'Asisten Apoteker' | 'Gudang' | 'Finance'] || 
                          <FaUserTie className="w-4 h-4 text-gray-500" />}
                        <span className="ml-2">{employee.role}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-xs text-gray-600">
                          <FaEnvelope className="w-3 h-3 mr-1.5" />
                          {employee.email}
                        </div>
                        <div className="flex items-center text-xs text-gray-600">
                          <FaPhoneAlt className="w-3 h-3 mr-1.5" />
                          {employee.phone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {employee.isMultiBranch ? (
                        <div>
                          <div className="flex items-center mb-1">
                            <FaBuilding className="w-3.5 h-3.5 mr-1.5 text-orange-500" />
                            <span className="text-sm font-medium text-orange-600">Multi Cabang</span>
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {employee.branches && employee.branches.map((branch, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs bg-orange-50 border-orange-200 text-orange-700">
                                {branch}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <FaBuilding className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
                          {employee.branch}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {employee.status === 'active' ? (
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
                          onClick={() => openEditEmployee(employee)}
                        >
                          <FaEdit className="mr-1" /> Edit
                        </Button>
                        
                        {employee.status === 'active' ? (
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="h-8 border-red-200 hover:bg-red-50 text-red-700"
                            onClick={() => handleDeleteEmployee(employee.id)}
                          >
                            <FaTrash className="mr-1" /> Nonaktifkan
                          </Button>
                        ) : (
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="h-8 border-green-200 hover:bg-green-50 text-green-700"
                            onClick={() => handleReactivateEmployee(employee.id)}
                          >
                            <FaUserMd className="mr-1" /> Aktifkan
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredEmployees.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-6 text-gray-500">
                      Tidak ada karyawan yang ditemukan
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Add Employee Dialog */}
      <Dialog open={isAddEmployeeOpen} onOpenChange={setIsAddEmployeeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Karyawan Baru</DialogTitle>
            <DialogDescription>
              Masukkan informasi karyawan baru di bawah ini.
            </DialogDescription>
          </DialogHeader>
          
          {/* Subscription Quota Info */}
          <div className="bg-orange-50 border border-orange-100 rounded-md p-3 mt-2 mb-1">
            <div className="flex items-start">
              <div className="mr-3 mt-1 bg-orange-100 rounded-full p-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-orange-800">Kuota Karyawan</p>
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-gray-600">Paket {getPlanName()}</span>
                  <span className="text-xs font-medium">
                    {currentUsage.users} / {getLimitForResource('users')}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1.5">
                  <div 
                    className="bg-gradient-to-r from-orange-500 to-amber-500 h-1.5 rounded-full" 
                    style={{ width: `${(currentUsage.users / getLimitForResource('users') * 100)}%` }}
                  ></div>
                </div>
                <p className={`text-xs mt-1.5 ${willExceedLimit('users', 1) ? 'text-red-600' : 'text-green-600'}`}>
                  {willExceedLimit('users', 1) 
                    ? 'Kuota karyawan sudah penuh. Upgrade paket langganan untuk menambah karyawan.'
                    : `Tersisa ${getLimitForResource('users') - currentUsage.users} kuota karyawan pada paket langganan Anda.`
                  }
                </p>
                {willExceedLimit('users', 1) && (
                  <div className="mt-2">
                    <Button 
                      size="sm" 
                      className="text-xs h-7 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 transition-all w-full justify-center"
                      onClick={() => {
                        setIsAddEmployeeOpen(false);
                        router.push('/billing?tab=subscription&from=settings');
                      }}
                    >
                      Upgrade Langganan
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Lengkap</Label>
              <Input 
                id="name" 
                placeholder="Masukkan nama lengkap" 
                value={newEmployee.name}
                onChange={handleNameChange}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role">Jabatan</Label>
                <select 
                  id="role"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={newEmployee.role}
                  onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})}
                >
                  <option value="">Pilih Jabatan</option>
                  {roles.map(role => (
                    <option key={role.id} value={role.name}>{role.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch">Cabang</Label>
                <select 
                  id="branch"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={newEmployee.branch}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === 'multi') {
                      setNewEmployee({...newEmployee, branch: value, isMultiBranch: true});
                      setIsMultiBranch(true);
                    } else {
                      setNewEmployee({...newEmployee, branch: value, isMultiBranch: false});
                      setIsMultiBranch(false);
                    }
                  }}
                >
                  <option value="">Pilih Cabang</option>
                  <option value="multi" className="font-medium text-orange-600">Multi Cabang</option>
                  {branches.map(branch => (
                    <option key={branch.id} value={branch.name}>{branch.name}</option>
                  ))}
                </select>
                
                {/* Multi Branch Selection */}
                {isMultiBranch && (
                  <div className="mt-3 p-3 border border-orange-100 rounded-md bg-orange-50">
                    <p className="text-sm font-medium mb-2 text-orange-800">Pilih cabang yang akan ditugaskan:</p>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                      {branches.map(branch => (
                        <div key={`multi-${branch.id}`} className="flex items-center">
                          <input 
                            type="checkbox" 
                            id={`branch-${branch.id}`} 
                            className="rounded text-orange-500 focus:ring-orange-500 mr-2"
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
                          />
                          <Label htmlFor={`branch-${branch.id}`} className="text-sm cursor-pointer">
                            {branch.name}
                          </Label>
                        </div>
                      ))}
                    </div>
                    {newEmployee.branches.length === 0 && (
                      <p className="text-xs text-red-500 mt-2">Pilih minimal satu cabang</p>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email"
                placeholder="email@farmax.co.id" 
                value={newEmployee.email}
                onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Nomor Telepon</Label>
              <Input 
                id="phone" 
                placeholder="08xx-xxxx-xxxx" 
                value={newEmployee.phone}
                onChange={(e) => setNewEmployee({...newEmployee, phone: e.target.value})}
              />
            </div>
            
            {/* New fields for username and password */}
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input 
                id="username" 
                placeholder="username.login" 
                value={newEmployee.username}
                onChange={(e) => setNewEmployee({...newEmployee, username: e.target.value})}
              />
              <p className="text-xs text-gray-500">Username dihasilkan otomatis dari nama, Anda dapat mengubahnya</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password">Password</Label>
                <div className="flex items-center space-x-2">
                  <input 
                    type="checkbox" 
                    id="auto-generate" 
                    className="rounded text-orange-500 focus:ring-orange-500"
                    checked={autoGeneratePassword}
                    onChange={handleToggleAutoPassword}
                  />
                  <Label htmlFor="auto-generate" className="text-xs font-normal cursor-pointer">Generate otomatis</Label>
                </div>
              </div>
              <Input 
                id="password" 
                type="text"
                placeholder="Masukkan password" 
                value={newEmployee.password}
                onChange={(e) => setNewEmployee({...newEmployee, password: e.target.value})}
                readOnly={autoGeneratePassword}
                className={autoGeneratePassword ? "bg-gray-50" : ""}
              />
              {autoGeneratePassword && (
                <p className="text-xs text-gray-500">Password dihasilkan secara otomatis dan aman</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddEmployeeOpen(false)}>Batal</Button>
            <Button 
              onClick={handleAddEmployee}
              disabled={!newEmployee.name || !newEmployee.role || 
                !newEmployee.email || !newEmployee.username || !newEmployee.password || 
                willExceedLimit('users', 1) ||
                (newEmployee.isMultiBranch && newEmployee.branches.length === 0) ||
                (!newEmployee.isMultiBranch && !newEmployee.branch)
              }
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
            >
              Tambah Karyawan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Employee Dialog */}
      <Dialog open={isEditEmployeeOpen} onOpenChange={setIsEditEmployeeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Karyawan</DialogTitle>
            <DialogDescription>
              Ubah informasi karyawan di bawah ini.
            </DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nama Lengkap</Label>
                <Input 
                  id="edit-name" 
                  value={selectedEmployee.name}
                  onChange={(e) => setSelectedEmployee({...selectedEmployee, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-role">Jabatan</Label>
                  <select 
                    id="edit-role"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={selectedEmployee.role}
                    onChange={(e) => setSelectedEmployee({...selectedEmployee, role: e.target.value})}
                  >
                    {roles.map(role => (
                      <option key={role.id} value={role.name}>{role.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-branch">Cabang</Label>
                  <select 
                    id="edit-branch"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={selectedEmployee.isMultiBranch ? 'multi' : selectedEmployee.branch}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === 'multi') {
                        setSelectedEmployee({
                          ...selectedEmployee, 
                          branch: 'Multi Cabang',
                          isMultiBranch: true,
                          branches: selectedEmployee.branches || []
                        });
                      } else {
                        setSelectedEmployee({
                          ...selectedEmployee, 
                          branch: value,
                          isMultiBranch: false,
                          branches: [value]
                        });
                      }
                    }}
                  >
                    <option value="multi" className="font-medium text-orange-600">Multi Cabang</option>
                    {branches.map(branch => (
                      <option key={branch.id} value={branch.name}>{branch.name}</option>
                    ))}
                  </select>
                  
                  {/* Multi Branch Selection for Edit */}
                  {selectedEmployee.isMultiBranch && (
                    <div className="mt-3 p-3 border border-orange-100 rounded-md bg-orange-50">
                      <p className="text-sm font-medium mb-2 text-orange-800">Pilih cabang yang akan ditugaskan:</p>
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                        {branches.map(branch => (
                          <div key={`edit-multi-${branch.id}`} className="flex items-center">
                            <input 
                              type="checkbox" 
                              id={`edit-branch-${branch.id}`} 
                              className="rounded text-orange-500 focus:ring-orange-500 mr-2"
                              checked={selectedEmployee.branches?.includes(branch.name) || false}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedEmployee({
                                    ...selectedEmployee, 
                                    branches: [...(selectedEmployee.branches || []), branch.name]
                                  });
                                } else {
                                  setSelectedEmployee({
                                    ...selectedEmployee, 
                                    branches: (selectedEmployee.branches || []).filter(b => b !== branch.name)
                                  });
                                }
                              }}
                            />
                            <Label htmlFor={`edit-branch-${branch.id}`} className="text-sm cursor-pointer">
                              {branch.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                      {(!selectedEmployee.branches || selectedEmployee.branches.length === 0) && (
                        <p className="text-xs text-red-500 mt-2">Pilih minimal satu cabang</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input 
                  id="edit-email" 
                  type="email"
                  value={selectedEmployee.email}
                  onChange={(e) => setSelectedEmployee({...selectedEmployee, email: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Nomor Telepon</Label>
                <Input 
                  id="edit-phone" 
                  value={selectedEmployee.phone}
                  onChange={(e) => setSelectedEmployee({...selectedEmployee, phone: e.target.value})}
                />
              </div>
              
              {/* New fields for username and password */}
              <div className="space-y-2">
                <Label htmlFor="edit-username">Username</Label>
                <Input 
                  id="edit-username" 
                  value={selectedEmployee.username}
                  onChange={(e) => setSelectedEmployee({...selectedEmployee, username: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-password">Reset Password</Label>
                <div className="flex space-x-2">
                  <Input 
                    id="edit-password" 
                    type="text"
                    placeholder="Masukkan password baru" 
                    value={selectedEmployee.newPassword || ""}
                    onChange={(e) => setSelectedEmployee({...selectedEmployee, newPassword: e.target.value})}
                  />
                  <Button 
                    onClick={() => setSelectedEmployee({
                      ...selectedEmployee, 
                      newPassword: generateRandomPassword()
                    })}
                    variant="outline"
                    className="whitespace-nowrap"
                  >
                    Generate
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Biarkan kosong jika tidak ingin mereset password</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditEmployeeOpen(false)}>Batal</Button>
            <Button 
              onClick={handleUpdateEmployee}
              disabled={selectedEmployee?.isMultiBranch && (!selectedEmployee.branches || selectedEmployee.branches.length === 0)}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
            >
              Simpan Perubahan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SettingsLayout>
  );
}
