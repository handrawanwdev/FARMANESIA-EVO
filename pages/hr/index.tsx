import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useTranslation } from '@/lib/i18n';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';
import { 
  FaUsers, FaChartLine, FaMoneyBillWave, FaFileAlt, 
  FaCalendarAlt, FaTasks, FaUserTie, FaAward,
  FaClipboardList, FaEnvelope, FaCog, FaBell,
  FaUserPlus, FaSearch, FaFilter, FaDownload
} from 'react-icons/fa';
import FarmanesiaDashboardLayout from '@/components/layouts/farmanesia-dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import CrossModuleSync from '@/components/hr/CrossModuleSync';

const HRDashboard: NextPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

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

    // Only allow ADMIN, SUPER_ADMIN, OWNER, PARTNER roles to access HR
    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'OWNER', 'PARTNER'];
    
    if (session?.user?.role && allowedRoles.includes(session.user.role)) {
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  // HR Statistics - will be enhanced with real API calls
  const [hrStats, setHrStats] = useState({
    totalEmployees: 45,
    activeEmployees: 42,
    onLeave: 3,
    newHires: 5,
    pendingReviews: 8,
    totalPayroll: 125000000,
    avgSalary: 2777778,
    pendingDocuments: 12
  });

  // Fetch HR statistics from API
  useEffect(() => {
    const fetchHRStats = async () => {
      try {
        const response = await fetch('/api/admin/staff');
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            const employees = data.data;
            const activeEmployees = employees.filter((emp: any) => emp.status === 'active').length;
            const onLeave = employees.filter((emp: any) => emp.status === 'on_leave').length;
            
            setHrStats(prev => ({
              ...prev,
              totalEmployees: employees.length,
              activeEmployees: activeEmployees,
              onLeave: onLeave
            }));
          }
        }
      } catch (error) {
        console.log('Using mock HR stats due to API error:', error);
      }
    };

    if (!loading) {
      fetchHRStats();
    }
  }, [loading]);

  const recentActivities = [
    { id: 1, type: 'hire', employee: 'Dr. Sarah Johnson', action: 'New hire completed', time: '2 hours ago', status: 'completed' },
    { id: 2, type: 'review', employee: 'Ahmad Rizki', action: 'Performance review due', time: '1 day ago', status: 'pending' },
    { id: 3, type: 'payroll', employee: 'All Staff', action: 'Monthly payroll processed', time: '2 days ago', status: 'completed' },
    { id: 4, type: 'document', employee: 'Siti Nurhaliza', action: 'Contract renewal needed', time: '3 days ago', status: 'pending' }
  ];

  if (loading) {
    return (
      <FarmanesiaDashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 mx-auto border-4 border-red-600 border-t-transparent rounded-full"></div>
            <p className="mt-4 text-gray-700">Loading HR Dashboard...</p>
          </div>
        </div>
      </FarmanesiaDashboardLayout>
    );
  }

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>HR Management | FARMANESIA-EVO</title>
      </Head>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Header Section */}
        <Card className="border-red-100 bg-white shadow-sm">
          <CardContent className="py-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
              <div>
                <div className="flex items-center">
                  <div className="mr-3 h-8 w-8 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center">
                    <FaUsers className="text-white text-sm" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                      HR Management
                    </h1>
                    <div className="flex items-center mt-1">
                      <Badge variant="outline" className="border-red-200 text-red-700">
                        {session?.user?.role} Access
                      </Badge>
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 mt-1 ml-11">
                  Manajemen SDM, Performa, Gaji, dan Administrasi Karyawan
                </p>
              </div>
              
              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="border-red-100 hover:bg-red-50 hover:text-red-600"
                  onClick={() => router.push('/admin/staff')}
                >
                  <FaUserPlus className="mr-2 h-3 w-3" />
                  Tambah Karyawan
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="border-red-100 hover:bg-red-50 hover:text-red-600"
                >
                  <FaDownload className="mr-2 h-3 w-3" />
                  Export Data
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Total Karyawan</div>
                  <div className="text-2xl font-bold text-red-700">{hrStats.totalEmployees}</div>
                  <div className="text-xs text-green-600 mt-1">↑ +{hrStats.newHires} bulan ini</div>
                </div>
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-red-500/10 to-orange-500/10 flex items-center justify-center">
                  <FaUsers className="text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Aktif</div>
                  <div className="text-2xl font-bold text-red-700">{hrStats.activeEmployees}</div>
                  <div className="text-xs text-gray-500 mt-1">{hrStats.onLeave} sedang cuti</div>
                </div>
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-500/10 to-emerald-500/10 flex items-center justify-center">
                  <FaUserTie className="text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Total Gaji</div>
                  <div className="text-2xl font-bold text-red-700">
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: 'IDR',
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    }).format(hrStats.totalPayroll)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Rata-rata: {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                  }).format(hrStats.avgSalary)}</div>
                </div>
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500/10 to-cyan-500/10 flex items-center justify-center">
                  <FaMoneyBillWave className="text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Pending Tasks</div>
                  <div className="text-2xl font-bold text-red-700">{hrStats.pendingReviews + hrStats.pendingDocuments}</div>
                  <div className="text-xs text-amber-600 mt-1">{hrStats.pendingReviews} reviews, {hrStats.pendingDocuments} docs</div>
                </div>
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-amber-500/10 to-orange-500/10 flex items-center justify-center">
                  <FaTasks className="text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-7 mb-6">
            <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Overview
            </TabsTrigger>
            <TabsTrigger value="employees" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Karyawan
            </TabsTrigger>
            <TabsTrigger value="cross-sync" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Cross-Module Sync
            </TabsTrigger>
            <TabsTrigger value="performance" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Performa
            </TabsTrigger>
            <TabsTrigger value="payroll" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Gaji
            </TabsTrigger>
            <TabsTrigger value="documents" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Dokumen
            </TabsTrigger>
            <TabsTrigger value="activities" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Aktivitas
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activities */}
              <Card className="border-red-100 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-red-700">
                    <FaBell className="mr-2" />
                    Aktivitas Terbaru
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                          activity.type === 'hire' ? 'bg-green-100 text-green-600' :
                          activity.type === 'review' ? 'bg-blue-100 text-blue-600' :
                          activity.type === 'payroll' ? 'bg-purple-100 text-purple-600' :
                          'bg-amber-100 text-amber-600'
                        }`}>
                          {activity.type === 'hire' && <FaUserPlus className="h-4 w-4" />}
                          {activity.type === 'review' && <FaAward className="h-4 w-4" />}
                          {activity.type === 'payroll' && <FaMoneyBillWave className="h-4 w-4" />}
                          {activity.type === 'document' && <FaFileAlt className="h-4 w-4" />}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{activity.employee}</div>
                          <div className="text-sm text-gray-600">{activity.action}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={activity.status === 'completed' ? 'default' : 'secondary'}>
                          {activity.status === 'completed' ? 'Selesai' : 'Pending'}
                        </Badge>
                        <div className="text-xs text-gray-500 mt-1">{activity.time}</div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="border-red-100 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-red-700">
                    <FaCog className="mr-2" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    className="w-full justify-start bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
                    onClick={() => router.push('/admin/staff')}
                  >
                    <FaUserPlus className="mr-2" />
                    Tambah Karyawan Baru
                  </Button>
                  <Button variant="outline" className="w-full justify-start border-red-200 hover:bg-red-50">
                    <FaAward className="mr-2" />
                    Buat Performance Review
                  </Button>
                  <Button variant="outline" className="w-full justify-start border-red-200 hover:bg-red-50">
                    <FaMoneyBillWave className="mr-2" />
                    Proses Payroll
                  </Button>
                  <Button variant="outline" className="w-full justify-start border-red-200 hover:bg-red-50">
                    <FaFileAlt className="mr-2" />
                    Generate Laporan
                  </Button>
                  <Button variant="outline" className="w-full justify-start border-red-200 hover:bg-red-50">
                    <FaEnvelope className="mr-2" />
                    Kirim Surat Resmi
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Employee Management Tab */}
          <TabsContent value="employees">
            <Card className="border-red-100 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-red-700">
                  <div className="flex items-center">
                    <FaUsers className="mr-2" />
                    Manajemen Karyawan
                  </div>
                  <Button 
                    onClick={() => router.push('/admin/staff')}
                    className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
                  >
                    <FaCog className="mr-2 h-4 w-4" />
                    Kelola Staff
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-blue-800">Data Karyawan</h4>
                        <p className="text-sm text-blue-600">Biodata & Informasi Personal</p>
                      </div>
                      <FaUserTie className="text-blue-600 text-xl" />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-green-800">Sinkronisasi User</h4>
                        <p className="text-sm text-green-600">Integrasi dengan Sistem Auth</p>
                      </div>
                      <FaCog className="text-green-600 text-xl" />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-purple-800">Cross-Module Sync</h4>
                        <p className="text-sm text-purple-600">Integrasi POS, Finance, Inventory</p>
                      </div>
                      <FaChartLine className="text-purple-600 text-xl" />
                    </div>
                  </div>
                </div>
                
                <div className="text-center py-8">
                  <p className="text-gray-600 mb-4">
                    Sistem manajemen karyawan lengkap dengan integrasi user authentication dan sinkronisasi cross-module telah tersedia.
                  </p>
                  <Button 
                    onClick={() => router.push('/admin/staff')}
                    className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
                  >
                    <FaUsers className="mr-2 h-4 w-4" />
                    Akses Manajemen Staff
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Cross-Module Sync Tab */}
          <TabsContent value="cross-sync">
            <CrossModuleSync />
          </TabsContent>

          <TabsContent value="performance">
            <Card className="border-red-100 shadow-sm">
              <CardContent className="p-8 text-center">
                <FaChartLine className="h-16 w-16 mx-auto text-red-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Performance Tracking</h3>
                <p className="text-gray-600">Fitur tracking performa akan segera tersedia</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payroll">
            <Card className="border-red-100 shadow-sm">
              <CardContent className="p-8 text-center">
                <FaMoneyBillWave className="h-16 w-16 mx-auto text-red-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Payroll Management</h3>
                <p className="text-gray-600">Fitur manajemen gaji akan segera tersedia</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents">
            <Card className="border-red-100 shadow-sm">
              <CardContent className="p-8 text-center">
                <FaFileAlt className="h-16 w-16 mx-auto text-red-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Document Management</h3>
                <p className="text-gray-600">Fitur manajemen dokumen akan segera tersedia</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activities">
            <Card className="border-red-100 shadow-sm">
              <CardContent className="p-8 text-center">
                <FaClipboardList className="h-16 w-16 mx-auto text-red-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">HR Activities</h3>
                <p className="text-gray-600">Fitur aktivitas HR akan segera tersedia</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default HRDashboard;
