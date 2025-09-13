import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { 
  FaMoneyBillWave, FaCalendarAlt, FaCalculator, FaFileInvoiceDollar,
  FaPlus, FaEdit, FaEye, FaDownload, FaFilter, FaSearch,
  FaCheckCircle, FaTimesCircle, FaClock, FaExclamationTriangle
} from 'react-icons/fa';
import FarmanesiaDashboardLayout from '@/components/layouts/farmanesia-dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  position: string;
  department: string;
  period: string;
  baseSalary: number;
  allowances: {
    transport: number;
    meal: number;
    health: number;
    performance: number;
  };
  deductions: {
    tax: number;
    bpjs: number;
    loan: number;
    other: number;
  };
  overtime: {
    hours: number;
    rate: number;
    total: number;
  };
  grossSalary: number;
  netSalary: number;
  status: 'draft' | 'approved' | 'paid' | 'cancelled';
  processedDate: string;
  paidDate?: string;
  paymentMethod: 'bank_transfer' | 'cash' | 'check';
}

interface PayrollSummary {
  period: string;
  totalEmployees: number;
  totalGrossSalary: number;
  totalNetSalary: number;
  totalDeductions: number;
  totalAllowances: number;
  status: 'draft' | 'processing' | 'completed';
  processedBy: string;
  processedDate: string;
}

const PayrollManagement: NextPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
  const [payrollSummaries, setPayrollSummaries] = useState<PayrollSummary[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [periodFilter, setPeriodFilter] = useState('all');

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
      loadPayrollData();
    } else {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  const loadPayrollData = () => {
    // Mock payroll records
    const mockPayrollRecords: PayrollRecord[] = [
      {
        id: '1',
        employeeId: 'EMP001',
        employeeName: 'Dr. Sarah Johnson',
        position: 'Apoteker Senior',
        department: 'Farmasi',
        period: '2024-08',
        baseSalary: 8500000,
        allowances: {
          transport: 500000,
          meal: 300000,
          health: 200000,
          performance: 1000000
        },
        deductions: {
          tax: 850000,
          bpjs: 170000,
          loan: 0,
          other: 0
        },
        overtime: {
          hours: 10,
          rate: 50000,
          total: 500000
        },
        grossSalary: 10500000,
        netSalary: 9480000,
        status: 'paid',
        processedDate: '2024-08-25',
        paidDate: '2024-08-30',
        paymentMethod: 'bank_transfer'
      },
      {
        id: '2',
        employeeId: 'EMP002',
        employeeName: 'Ahmad Rizki',
        position: 'Kasir',
        department: 'Penjualan',
        period: '2024-08',
        baseSalary: 4500000,
        allowances: {
          transport: 300000,
          meal: 200000,
          health: 150000,
          performance: 200000
        },
        deductions: {
          tax: 315000,
          bpjs: 90000,
          loan: 500000,
          other: 0
        },
        overtime: {
          hours: 15,
          rate: 25000,
          total: 375000
        },
        grossSalary: 5225000,
        netSalary: 4320000,
        status: 'paid',
        processedDate: '2024-08-25',
        paidDate: '2024-08-30',
        paymentMethod: 'bank_transfer'
      },
      {
        id: '3',
        employeeId: 'EMP004',
        employeeName: 'Dr. Budi Santoso',
        position: 'Dokter',
        department: 'Klinik',
        period: '2024-09',
        baseSalary: 12000000,
        allowances: {
          transport: 600000,
          meal: 400000,
          health: 300000,
          performance: 1500000
        },
        deductions: {
          tax: 1480000,
          bpjs: 240000,
          loan: 0,
          other: 0
        },
        overtime: {
          hours: 8,
          rate: 75000,
          total: 600000
        },
        grossSalary: 15400000,
        netSalary: 13680000,
        status: 'approved',
        processedDate: '2024-09-25',
        paymentMethod: 'bank_transfer'
      }
    ];

    // Mock payroll summaries
    const mockPayrollSummaries: PayrollSummary[] = [
      {
        period: '2024-08',
        totalEmployees: 45,
        totalGrossSalary: 125000000,
        totalNetSalary: 110000000,
        totalDeductions: 15000000,
        totalAllowances: 25000000,
        status: 'completed',
        processedBy: 'HR Manager',
        processedDate: '2024-08-25'
      },
      {
        period: '2024-09',
        totalEmployees: 47,
        totalGrossSalary: 130000000,
        totalNetSalary: 115000000,
        totalDeductions: 15000000,
        totalAllowances: 26000000,
        status: 'processing',
        processedBy: 'HR Manager',
        processedDate: '2024-09-25'
      }
    ];

    setPayrollRecords(mockPayrollRecords);
    setPayrollSummaries(mockPayrollSummaries);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Dibayar</Badge>;
      case 'approved':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Disetujui</Badge>;
      case 'draft':
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Draft</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Dibatalkan</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Selesai</Badge>;
      case 'processing':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Proses</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const payrollStats = {
    totalRecords: payrollRecords.length,
    paidRecords: payrollRecords.filter(r => r.status === 'paid').length,
    approvedRecords: payrollRecords.filter(r => r.status === 'approved').length,
    draftRecords: payrollRecords.filter(r => r.status === 'draft').length,
    totalPayroll: payrollRecords.reduce((sum, r) => sum + r.netSalary, 0),
    currentMonthPayroll: payrollRecords
      .filter(r => r.period === '2024-09')
      .reduce((sum, r) => sum + r.netSalary, 0)
  };

  if (loading) {
    return (
      <FarmanesiaDashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 mx-auto border-4 border-red-600 border-t-transparent rounded-full"></div>
            <p className="mt-4 text-gray-700">Loading Payroll Data...</p>
          </div>
        </div>
      </FarmanesiaDashboardLayout>
    );
  }

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Payroll Management | FARMANESIA-EVO</title>
      </Head>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <Card className="border-red-100 bg-white shadow-sm">
          <CardContent className="py-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
              <div>
                <div className="flex items-center">
                  <div className="mr-3 h-8 w-8 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center">
                    <FaMoneyBillWave className="text-white text-sm" />
                  </div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                    Payroll Management
                  </h1>
                </div>
                <p className="text-gray-600 mt-1 ml-11">
                  Kelola penggajian, tunjangan, potongan, dan pembayaran karyawan
                </p>
              </div>
              
              <div className="flex space-x-2">
                <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600">
                  <FaCalculator className="mr-2 h-4 w-4" />
                  Proses Payroll
                </Button>
                <Button variant="outline" className="border-red-200 hover:bg-red-50">
                  <FaDownload className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payroll Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-700">{formatCurrency(payrollStats.totalPayroll)}</div>
              <div className="text-sm text-gray-600">Total Payroll</div>
              <div className="text-xs text-gray-500 mt-1">{payrollStats.totalRecords} records</div>
            </CardContent>
          </Card>
          <Card className="border-green-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-700">{payrollStats.paidRecords}</div>
              <div className="text-sm text-gray-600">Dibayar</div>
              <div className="text-xs text-gray-500 mt-1">dari {payrollStats.totalRecords} total</div>
            </CardContent>
          </Card>
          <Card className="border-blue-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-700">{payrollStats.approvedRecords}</div>
              <div className="text-sm text-gray-600">Disetujui</div>
              <div className="text-xs text-gray-500 mt-1">siap dibayar</div>
            </CardContent>
          </Card>
          <Card className="border-yellow-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-700">{formatCurrency(payrollStats.currentMonthPayroll)}</div>
              <div className="text-sm text-gray-600">Bulan Ini</div>
              <div className="text-xs text-gray-500 mt-1">September 2024</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 mb-6">
            <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Overview
            </TabsTrigger>
            <TabsTrigger value="records" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Payroll Records
            </TabsTrigger>
            <TabsTrigger value="summaries" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Monthly Summary
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Payroll Activities */}
              <Card className="border-red-100 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-red-700">
                    <FaClock className="mr-2" />
                    Recent Activities
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {payrollRecords.slice(0, 5).map((record) => (
                    <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                          {record.employeeName.split(' ').map(n => n[0]).join('').substring(0, 2)}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{record.employeeName}</div>
                          <div className="text-sm text-gray-600">{record.period} - {formatCurrency(record.netSalary)}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(record.status)}
                        <div className="text-xs text-gray-500 mt-1">
                          {new Date(record.processedDate).toLocaleDateString('id-ID')}
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Payroll Summary by Department */}
              <Card className="border-red-100 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-red-700">
                    <FaFileInvoiceDollar className="mr-2" />
                    Department Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {['Farmasi', 'Klinik', 'Penjualan', 'Keuangan', 'HR'].map((dept) => {
                    const deptRecords = payrollRecords.filter(r => r.department === dept);
                    const deptTotal = deptRecords.reduce((sum, r) => sum + r.netSalary, 0);
                    return (
                      <div key={dept} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900">{dept}</div>
                          <div className="text-sm text-gray-600">{deptRecords.length} karyawan</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-red-700">{formatCurrency(deptTotal)}</div>
                          <div className="text-xs text-gray-500">
                            Avg: {formatCurrency(deptRecords.length > 0 ? deptTotal / deptRecords.length : 0)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Payroll Records Tab */}
          <TabsContent value="records" className="space-y-6">
            {/* Filters */}
            <Card className="border-red-100 shadow-sm">
              <CardContent className="py-4">
                <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
                  <div className="flex-1">
                    <div className="relative">
                      <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Cari karyawan..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 border-red-200 focus:border-red-400"
                      />
                    </div>
                  </div>
                  
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full md:w-48 border-red-200">
                      <SelectValue placeholder="Semua Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Status</SelectItem>
                      <SelectItem value="paid">Dibayar</SelectItem>
                      <SelectItem value="approved">Disetujui</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={periodFilter} onValueChange={setPeriodFilter}>
                    <SelectTrigger className="w-full md:w-48 border-red-200">
                      <SelectValue placeholder="Semua Period" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Period</SelectItem>
                      <SelectItem value="2024-09">September 2024</SelectItem>
                      <SelectItem value="2024-08">Agustus 2024</SelectItem>
                      <SelectItem value="2024-07">Juli 2024</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Payroll Records List */}
            <Card className="border-red-100 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center text-red-700">
                    <FaMoneyBillWave className="mr-2" />
                    Payroll Records ({payrollRecords.length})
                  </span>
                  <Button size="sm" className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                    <FaPlus className="mr-2 h-4 w-4" />
                    New Record
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {payrollRecords.map((record) => (
                    <div key={record.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-gray-900">{record.employeeName}</h3>
                            {getStatusBadge(record.status)}
                          </div>
                          <div className="text-sm text-gray-600 space-y-1">
                            <div>{record.position} - {record.department}</div>
                            <div>Period: {record.period} | Method: {record.paymentMethod}</div>
                          </div>
                          
                          <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <div className="text-gray-600">Base Salary</div>
                              <div className="font-medium">{formatCurrency(record.baseSalary)}</div>
                            </div>
                            <div>
                              <div className="text-gray-600">Allowances</div>
                              <div className="font-medium text-green-600">
                                +{formatCurrency(Object.values(record.allowances).reduce((a, b) => a + b, 0))}
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-600">Deductions</div>
                              <div className="font-medium text-red-600">
                                -{formatCurrency(Object.values(record.deductions).reduce((a, b) => a + b, 0))}
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-600">Net Salary</div>
                              <div className="font-bold text-blue-600">{formatCurrency(record.netSalary)}</div>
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
                            <FaDownload className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Monthly Summary Tab */}
          <TabsContent value="summaries" className="space-y-6">
            <Card className="border-red-100 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center text-red-700">
                  <FaCalendarAlt className="mr-2" />
                  Monthly Payroll Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {payrollSummaries.map((summary) => (
                    <div key={summary.period} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-gray-900">Period: {summary.period}</h3>
                            {getStatusBadge(summary.status)}
                          </div>
                          <div className="text-sm text-gray-600 space-y-1">
                            <div>Processed by: {summary.processedBy}</div>
                            <div>Date: {new Date(summary.processedDate).toLocaleDateString('id-ID')}</div>
                          </div>
                          
                          <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <div className="text-gray-600">Employees</div>
                              <div className="font-medium">{summary.totalEmployees}</div>
                            </div>
                            <div>
                              <div className="text-gray-600">Gross Salary</div>
                              <div className="font-medium">{formatCurrency(summary.totalGrossSalary)}</div>
                            </div>
                            <div>
                              <div className="text-gray-600">Deductions</div>
                              <div className="font-medium text-red-600">-{formatCurrency(summary.totalDeductions)}</div>
                            </div>
                            <div>
                              <div className="text-gray-600">Net Salary</div>
                              <div className="font-bold text-blue-600">{formatCurrency(summary.totalNetSalary)}</div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" className="border-blue-200 hover:bg-blue-50">
                            <FaEye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" className="border-green-200 hover:bg-green-50">
                            <FaDownload className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default PayrollManagement;
