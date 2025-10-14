import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { 
  FaUsers, FaSearch, FaFilter, FaPlus, FaEdit, FaTrash, 
  FaEye, FaDownload, FaUpload, FaUserTie, FaCalendarAlt,
  FaPhone, FaEnvelope, FaMapMarkerAlt, FaBriefcase,
  FaIdCard, FaMoneyBillWave, FaCheckCircle, FaTimesCircle
} from 'react-icons/fa';
import FarmanesiaDashboardLayout from '@/components/layouts/farmanesia-dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Employee {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  status: 'active' | 'inactive' | 'on_leave';
  joinDate: string;
  salary: number;
  avatar?: string;
  address: string;
  emergencyContact: string;
  lastPerformanceReview?: string;
}

const EmployeeManagement: NextPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Check authentication and role-based access
  useEffect(() => {
    if (status === 'loading') {
      setLoading(true);
      return;
    }

    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }

    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'OWNER', 'PARTNER'];
    
    if (session?.user?.role && allowedRoles.includes(session.user.role)) {
      setLoading(false);
      loadEmployees();
    } else {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  // Mock employee data - will be replaced with API calls
  const loadEmployees = () => {
    const mockEmployees: Employee[] = [
      {
        id: '1',
        employeeId: 'EMP001',
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@farmanesia.com',
        phone: '+62 812-3456-7890',
        position: 'Apoteker Senior',
        department: 'Farmasi',
        status: 'active',
        joinDate: '2023-01-15',
        salary: 8500000,
        address: 'Jl. Sudirman No. 123, Jakarta',
        emergencyContact: '+62 811-2233-4455',
        lastPerformanceReview: '2024-06-15'
      },
      {
        id: '2',
        employeeId: 'EMP002',
        name: 'Ahmad Rizki',
        email: 'ahmad.rizki@farmanesia.com',
        phone: '+62 813-5678-9012',
        position: 'Kasir',
        department: 'Penjualan',
        status: 'active',
        joinDate: '2023-03-20',
        salary: 4500000,
        address: 'Jl. Thamrin No. 456, Jakarta',
        emergencyContact: '+62 812-3344-5566',
        lastPerformanceReview: '2024-05-20'
      },
      {
        id: '3',
        employeeId: 'EMP003',
        name: 'Siti Nurhaliza',
        email: 'siti.nurhaliza@farmanesia.com',
        phone: '+62 814-9012-3456',
        position: 'Admin Gudang',
        department: 'Inventori',
        status: 'on_leave',
        joinDate: '2022-11-10',
        salary: 5200000,
        address: 'Jl. Gatot Subroto No. 789, Jakarta',
        emergencyContact: '+62 813-4455-6677'
      },
      {
        id: '4',
        employeeId: 'EMP004',
        name: 'Dr. Budi Santoso',
        email: 'budi.santoso@farmanesia.com',
        phone: '+62 815-2345-6789',
        position: 'Dokter',
        department: 'Klinik',
        status: 'active',
        joinDate: '2023-02-01',
        salary: 12000000,
        address: 'Jl. Kuningan No. 321, Jakarta',
        emergencyContact: '+62 814-5566-7788',
        lastPerformanceReview: '2024-07-01'
      },
      {
        id: '5',
        employeeId: 'EMP005',
        name: 'Maya Indira',
        email: 'maya.indira@farmanesia.com',
        phone: '+62 816-3456-7890',
        position: 'Manager Keuangan',
        department: 'Keuangan',
        status: 'active',
        joinDate: '2022-08-15',
        salary: 9500000,
        address: 'Jl. Senayan No. 654, Jakarta',
        emergencyContact: '+62 815-6677-8899',
        lastPerformanceReview: '2024-08-15'
      }
    ];

    setEmployees(mockEmployees);
    setFilteredEmployees(mockEmployees);
  };

  // Filter employees based on search and filters
  useEffect(() => {
    let filtered = employees;

    if (searchTerm) {
      filtered = filtered.filter(emp => 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.position.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (departmentFilter !== 'all') {
      filtered = filtered.filter(emp => emp.department === departmentFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(emp => emp.status === statusFilter);
    }

    setFilteredEmployees(filtered);
  }, [employees, searchTerm, departmentFilter, statusFilter]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Aktif</Badge>;
      case 'inactive':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Tidak Aktif</Badge>;
      case 'on_leave':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Cuti</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const departments = ['Farmasi', 'Penjualan', 'Inventori', 'Klinik', 'Keuangan', 'HR', 'IT'];

  if (loading) {
    return (
      <FarmanesiaDashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 mx-auto border-4 border-red-600 border-t-transparent rounded-full"></div>
            <p className="mt-4 text-gray-700">Loading Employee Data...</p>
          </div>
        </div>
      </FarmanesiaDashboardLayout>
    );
  }

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Employee Management | FARMANESIA-EVO</title>
      </Head>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <Card className="border-red-100 bg-white shadow-sm">
          <CardContent className="py-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
              <div>
                <div className="flex items-center">
                  <div className="mr-3 h-8 w-8 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center">
                    <FaUsers className="text-white text-sm" />
                  </div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                    Manajemen Karyawan
                  </h1>
                </div>
                <p className="text-gray-600 mt-1 ml-11">
                  Kelola data karyawan, informasi pribadi, dan status kepegawaian
                </p>
              </div>
              
              <div className="flex space-x-2">
                <Button 
                  className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
                >
                  <FaPlus className="mr-2 h-4 w-4" />
                  Tambah Karyawan
                </Button>
                <Button variant="outline" className="border-red-200 hover:bg-red-50">
                  <FaUpload className="mr-2 h-4 w-4" />
                  Import
                </Button>
                <Button variant="outline" className="border-red-200 hover:bg-red-50">
                  <FaDownload className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters */}
        <Card className="border-red-100 shadow-sm">
          <CardContent className="py-4">
            <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Cari karyawan (nama, ID, email, posisi)..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-red-200 focus:border-red-400"
                  />
                </div>
              </div>
              
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-full md:w-48 border-red-200">
                  <SelectValue placeholder="Semua Departemen" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Departemen</SelectItem>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48 border-red-200">
                  <SelectValue placeholder="Semua Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="active">Aktif</SelectItem>
                  <SelectItem value="inactive">Tidak Aktif</SelectItem>
                  <SelectItem value="on_leave">Cuti</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Employee Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-700">{employees.length}</div>
              <div className="text-sm text-gray-600">Total Karyawan</div>
            </CardContent>
          </Card>
          <Card className="border-green-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-700">
                {employees.filter(e => e.status === 'active').length}
              </div>
              <div className="text-sm text-gray-600">Aktif</div>
            </CardContent>
          </Card>
          <Card className="border-yellow-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-700">
                {employees.filter(e => e.status === 'on_leave').length}
              </div>
              <div className="text-sm text-gray-600">Cuti</div>
            </CardContent>
          </Card>
          <Card className="border-blue-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-700">{departments.length}</div>
              <div className="text-sm text-gray-600">Departemen</div>
            </CardContent>
          </Card>
        </div>

        {/* Employee List */}
        <Card className="border-red-100 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center text-red-700">
                <FaUsers className="mr-2" />
                Daftar Karyawan ({filteredEmployees.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredEmployees.map((employee) => (
                <div key={employee.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold">
                        {employee.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-gray-900">{employee.name}</h3>
                          {getStatusBadge(employee.status)}
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center space-x-4">
                            <span className="flex items-center">
                              <FaIdCard className="mr-1 h-3 w-3" />
                              {employee.employeeId}
                            </span>
                            <span className="flex items-center">
                              <FaBriefcase className="mr-1 h-3 w-3" />
                              {employee.position}
                            </span>
                            <span className="flex items-center">
                              <FaUserTie className="mr-1 h-3 w-3" />
                              {employee.department}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4">
                            <span className="flex items-center">
                              <FaEnvelope className="mr-1 h-3 w-3" />
                              {employee.email}
                            </span>
                            <span className="flex items-center">
                              <FaPhone className="mr-1 h-3 w-3" />
                              {employee.phone}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4">
                            <span className="flex items-center">
                              <FaCalendarAlt className="mr-1 h-3 w-3" />
                              Bergabung: {new Date(employee.joinDate).toLocaleDateString('id-ID')}
                            </span>
                            <span className="flex items-center">
                              <FaMoneyBillWave className="mr-1 h-3 w-3" />
                              {new Intl.NumberFormat('id-ID', {
                                style: 'currency',
                                currency: 'IDR',
                                minimumFractionDigits: 0
                              }).format(employee.salary)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" className="border-blue-200 hover:bg-blue-50">
                        <FaEye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="border-green-200 hover:bg-green-50">
                        <FaEdit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="border-red-200 hover:bg-red-50">
                        <FaTrash className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredEmployees.length === 0 && (
              <div className="text-center py-8">
                <FaUsers className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada karyawan ditemukan</h3>
                <p className="text-gray-600">Coba ubah filter pencarian atau tambah karyawan baru</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default EmployeeManagement;
