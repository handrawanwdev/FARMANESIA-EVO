import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
  FaHome, FaCashRegister, FaBoxes, FaChartLine, FaUsers, 
  FaCog, FaBars, FaChevronLeft, FaChevronRight, FaSignOutAlt, 
  FaShoppingCart, FaUserCog, FaExclamationTriangle, FaLock,
  FaDollarSign, FaCalendarAlt, FaShieldAlt
} from 'react-icons/fa';
import useBranchInfo from '@/hooks/useBranchInfo';
import useRoleAccess, { UserRole } from '@/hooks/useRoleAccess';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableHead, TableHeader, TableRow, TableCell } from "@/components/ui/table";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from "chart.js";
import { Line } from "react-chartjs-2";

// register ChartJS components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

// static sales chart data (demo)
const salesChartData = {
  labels: ['Sen','Sel','Rab','Kam','Jum','Sab','Min'],
  datasets: [{
    label: 'Penjualan (7 hari)',
    data: [1200000,1500000,2000000,1800000,2200000,1700000,2100000],
    borderColor: '#ef4444',
    backgroundColor: 'rgba(239,68,68,0.1)',
    tension: 0.3,
    fill: true
  }]
};
const salesChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(239,68,68,0.1)' },
      ticks: { callback: (v:any)=> 'Rp'+(v/1000000).toFixed(1)+'jt' }
    },
    x: { grid: { display: false } }
  }
};

// Sidebar item component props
interface SidebarItemProps {
  icon: React.ReactNode;
  title: string;
  collapsed: boolean;
  isActive: boolean;
  onClick: () => void;
}

// Sidebar item component for navigation
const SidebarItem = ({ icon, title, collapsed, isActive, onClick }: SidebarItemProps) => {
  return (
    <li>
      <button
        onClick={onClick}
        className={`w-full flex items-center p-3 ${
          isActive ? 'bg-red-600/30' : 'hover:bg-red-600/20'
        } transition-colors duration-200`}
      >
        <span className="inline-flex items-center justify-center w-8">
          {icon}
        </span>
        {!collapsed && <span className="ml-2">{title}</span>}
      </button>
    </li>
  );
};

// Error boundary component to catch rendering errors
const ErrorFallback = () => (
  <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
    <div className="text-red-500 mb-4">
      <FaExclamationTriangle size={48} />
    </div>
    <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
    <p className="text-gray-600 mb-4">There was an error loading the POS module</p>
    <Button 
      onClick={() => window.location.href = '/pos'}
      className="bg-red-500 hover:bg-red-600"
    >
      Try Again
    </Button>
  </div>
);

// Main POS module component
const ModulePos = () => {
  const router = useRouter();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState('dashboard');
  const { branchInfo } = useBranchInfo();
  const { userRole, isAuthenticated, isLoading, hasAccessToPath } = useRoleAccess();
  
  // Error state for catching rendering errors
  const [hasError, setHasError] = useState(false);
  
  // Define accessible menu items based on user role
  const [accessibleMenuItems, setAccessibleMenuItems] = useState<string[]>([]);
  
  // Dashboard data
  const [transactionCount, setTransactionCount] = useState<number>(0);
  const [todayRevenue, setTodayRevenue] = useState<number>(0);
  const [isShiftActive, setIsShiftActive] = useState(false);
  const [lastTransactions, setLastTransactions] = useState<any[] | null>(null);
  const [topProducts, setTopProducts] = useState<any[] | null>(null);
  const [shiftDialogOpen, setShiftDialogOpen] = useState(false);
  const [cashAmount, setCashAmount] = useState<number | ''>('');

  // Load shift status, last transactions, and top products
  useEffect(() => {
    async function loadDashboard() {
      try {
        const st = await fetch('/api/pos/shifts/status');
        const js = await st.json();
        if(js.isActive && js.shiftData) {
          setIsShiftActive(true);
          setTransactionCount(js.shiftData.transactions);
          setTodayRevenue(js.shiftData.totalSales);
        } else {
          setIsShiftActive(false);
          setTransactionCount(0);
          setTodayRevenue(0);
        }
        const tx = await fetch('/api/finance/transactions');
        const txj = await tx.json();
        setLastTransactions(txj.transactions.slice(-5).reverse());
        const pr = await fetch('/api/inventory/products');
        const prj = await pr.json();
        // Verificar si prj.data es un array antes de usar slice
        if (prj.data && Array.isArray(prj.data)) {
          setTopProducts(prj.data.slice(0, 10));
        } else if (prj.products && Array.isArray(prj.products)) {
          // Alternativa si los datos están en prj.products en lugar de prj.data
          setTopProducts(prj.products.slice(0, 10));
        } else {
          // Fallback: establecer una matriz vacía o mostrar un mensaje de error
          console.warn('Formato de datos de productos inesperado:', prj);
          setTopProducts([]);
        }
      } catch(err) {
        console.error('Error loading dashboard data:', err);
      }
    }
    loadDashboard();
  }, []);

  // confirm shift open/close
  const handleShiftConfirm = async () => {
    try {
      const res = await fetch('/api/pos/shifts/start',{
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ startingCash: cashAmount })
      });
      const js = await res.json();
      if(js.success && js.shiftData) {
        setIsShiftActive(true);
        setTransactionCount(js.shiftData.transactions);
        setTodayRevenue(js.shiftData.totalSales);
      }
    } catch(err) {
      console.error('Error starting shift:', err);
    }
    setShiftDialogOpen(false);
  };

  // Determine accessible menu items based on user role
  useEffect(() => {
    if (!userRole) return;
    
    // Base accessible items for all roles
    const baseItems = ['dashboard'];
    
    // Role-specific accessible items
    const roleItems: Record<UserRole, string[]> = {
      ADMIN: ['dashboard', 'kasir', 'inventory', 'reports', 'customers', 'settings'],
      MANAGER: ['dashboard', 'kasir', 'inventory', 'reports', 'customers', 'settings'],
      PHARMACIST: ['dashboard', 'inventory', 'reports'],
      CASHIER: ['dashboard', 'kasir'],
      STAFF: ['dashboard']
    };
    
    setAccessibleMenuItems([...baseItems, ...(roleItems[userRole] || [])]);
  }, [userRole]);

  const handleNavigation = (path: string) => {
    // Check if user has access to the path
    if (path && !hasAccessToPath(path)) {
      // Show error or redirect to appropriate page
      console.error('Access denied: User does not have permission to access this path');
      alert('Anda tidak memiliki akses ke halaman ini.');
      return;
    }
    
    router.push(path);
  };
  
  // Handle start/end shift
  const handleShiftToggle = () => {
    setIsShiftActive(!isShiftActive);
    // In a real app, this would make an API call to start/end the shift
  };
  
  // Format number as Indonesian Rupiah
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // If there's an error, show the error fallback UI
  if (hasError) {
    return <ErrorFallback />;
  }
  
  return (
    <>
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div 
        className={`${
          isSidebarCollapsed ? 'w-20' : 'w-64'
        } bg-gradient-to-b from-red-500 to-orange-500 text-white transition-all duration-300 ease-in-out`}
      >
        <div className="flex items-center justify-between p-4 border-b border-red-400">
          <div className={`${isSidebarCollapsed ? 'hidden' : 'block'}`}>
            <h2 className="font-bold text-xl">POS System</h2>
            <p className="text-sm font-light text-white/80">{branchInfo?.name || 'Loading branch...'}</p>
          </div>
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-2 rounded-full hover:bg-red-400/20"
          >
            {isSidebarCollapsed ? <FaChevronRight /> : <FaChevronLeft />}
          </button>
        </div>

        <nav className="mt-4">
          <ul>
            {/* Dashboard - Always visible */}
            <SidebarItem
              icon={<FaHome size={20} />}
              title="Dashboard"
              collapsed={isSidebarCollapsed}
              isActive={activeNavItem === 'dashboard'}
              onClick={() => {
                setActiveNavItem('dashboard');
                handleNavigation('/pos');
              }}
            />
            
            {/* Cashier - Only for ADMIN, MANAGER, CASHIER */}
            {accessibleMenuItems.includes('kasir') && (
              <SidebarItem
                icon={<FaCashRegister size={20} />}
                title="Kasir"
                collapsed={isSidebarCollapsed}
                isActive={activeNavItem === 'kasir'}
                onClick={() => {
                  setActiveNavItem('kasir');
                  handleNavigation('/pos/kasir');
                }}
              />
            )}
            
            {/* Inventory - Only for ADMIN, MANAGER, PHARMACIST */}
            {accessibleMenuItems.includes('inventory') && (
              <SidebarItem
                icon={<FaBoxes size={20} />}
                title="Inventory"
                collapsed={isSidebarCollapsed}
                isActive={activeNavItem === 'inventory'}
                onClick={() => {
                  setActiveNavItem('inventory');
                  handleNavigation('/inventory');
                }}
              />
            )}
            
            {/* Reports - Only for ADMIN, MANAGER, PHARMACIST */}
            {accessibleMenuItems.includes('reports') && (
              <SidebarItem
                icon={<FaChartLine size={20} />}
                title="Laporan"
                collapsed={isSidebarCollapsed}
                isActive={activeNavItem === 'reports'}
                onClick={() => {
                  setActiveNavItem('reports');
                  handleNavigation('/pos/reports');
                }}
              />
            )}
            
            {/* Customers - Only for ADMIN, MANAGER */}
            {accessibleMenuItems.includes('customers') && (
              <SidebarItem
                icon={<FaUsers size={20} />}
                title="Pelanggan"
                collapsed={isSidebarCollapsed}
                isActive={activeNavItem === 'customers'}
                onClick={() => {
                  setActiveNavItem('customers');
                  handleNavigation('/pos/customers');
                }}
              />
            )}
            
            {/* Settings - Only for ADMIN, MANAGER */}
            {accessibleMenuItems.includes('settings') && (
              <SidebarItem
                icon={<FaCog size={20} />}
                title="Pengaturan"
                collapsed={isSidebarCollapsed}
                isActive={activeNavItem === 'settings'}
                onClick={() => {
                  setActiveNavItem('settings');
                  handleNavigation('/pos/settings');
                }}
              />
            )}
          </ul>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-red-400">
          {/* User role badge */}
          {!isSidebarCollapsed && userRole && (
            <div className="mb-2 px-3 py-1 rounded-md bg-red-700/30 text-white text-xs flex items-center justify-center">
              <FaShieldAlt className="mr-1" size={12} />
              <span>{userRole}</span>
            </div>
          )}
          <button
            onClick={() => router.push('/login')}
            className="flex items-center justify-center p-2 w-full rounded-md hover:bg-red-400/20"
          >
            <FaSignOutAlt size={20} />
            {!isSidebarCollapsed && <span className="ml-2">Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="lg:hidden mr-2 p-2 rounded-md hover:bg-gray-100"
            >
              <FaBars />
            </button>
            <h1 className="text-xl font-semibold text-gray-800">POS Dashboard</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600 hidden md:inline-block">
              <span className="font-bold text-red-600">{branchInfo?.name || 'Loading branch...'}</span>
            </span>
            {userRole && (
              <Badge variant="outline" className="border-red-500 text-red-500">
                {userRole}
              </Badge>
            )}
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white">
              <FaUserCog />
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-6">
          {isLoading ? (
            // Loading skeleton when data is being fetched
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardHeader className="pb-2">
                    <Skeleton className="h-6 w-36" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-8 w-24 mb-2" />
                    <Skeleton className="h-4 w-40" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            // Actual dashboard cards with data
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              {/* Transaction count card */}
              <Card className="border-l-4 border-l-red-500">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-medium flex items-center">
                    <FaShoppingCart className="mr-2 text-red-500" size={16} />
                    Transaksi Hari Ini
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{transactionCount}</div>
                  <p className="text-xs text-gray-500 mt-1">Total transaksi hari ini</p>
                </CardContent>
              </Card>

              {/* Revenue card */}
              <Card className="border-l-4 border-l-orange-500">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-medium flex items-center">
                    <FaDollarSign className="mr-2 text-orange-500" size={16} />
                    Pendapatan Hari Ini
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">
                    {formatRupiah(todayRevenue)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Total pendapatan hari ini</p>
                </CardContent>
              </Card>

              {/* Shift status card */}
              <Card className="border-l-4 border-l-red-500">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-medium flex items-center">
                    <FaCalendarAlt className="mr-2 text-red-500" size={16} />
                    Status Shift
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center">
                    <div 
                      className={`h-3 w-3 rounded-full mr-2 ${
                        isShiftActive ? 'bg-green-500' : 'bg-red-500'
                      }`} 
                    />
                    <div className="text-lg font-medium text-gray-800">
                      {isShiftActive ? 'Aktif' : 'Tidak Aktif'}
                    </div>
                  </div>
                  
                  {/* Only CASHIER, MANAGER, ADMIN can manage shifts */}
                  {(userRole === 'CASHIER' || userRole === 'MANAGER' || userRole === 'ADMIN') ? (
                    <Button 
                      onClick={() => setShiftDialogOpen(true)}
                      className={`mt-3 ${
                        isShiftActive 
                          ? 'bg-red-500 hover:bg-red-600' 
                          : 'bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700'
                      }`}
                    >
                      {isShiftActive ? 'Akhiri Shift' : 'Mulai Shift'}
                    </Button>
                  ) : (
                    <div className="flex items-center text-sm text-red-500 mt-3">
                      <FaLock className="mr-1" size={12} />
                      <span>Tidak memiliki akses</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Grafik Penjualan (Demo)</CardTitle>
                  {/* Only show this badge to non-ADMIN users */}
                  {userRole && userRole !== 'ADMIN' && (
                    <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                      Terbatas
                    </Badge>
                  )}
                </CardHeader>
                <CardContent className="h-80 flex items-center justify-center bg-gray-50">
                  {/* Show different content based on user role */}
                  {userRole && ['ADMIN', 'MANAGER'].includes(userRole) ? (
                    <div className="text-center text-gray-500">
                      <FaChartLine className="mx-auto mb-2 text-red-500" size={40} />
                      <p>Grafik penjualan akan ditampilkan di sini</p>
                      <p className="text-xs mt-2">Data penjualan 30 hari terakhir</p>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500">
                      <FaExclamationTriangle className="mx-auto mb-2 text-red-500" size={40} />
                      <p>Akses terbatas untuk melihat data grafik penjualan</p>
                      <p className="text-xs mt-2">Hubungi manager untuk informasi lebih lanjut</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            <div>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Top Produk (Demo)</CardTitle>
                  {isLoading && <Skeleton className="h-4 w-20" />}
                </CardHeader>
                <CardContent className="h-80 flex items-center justify-center bg-gray-50">
                  {isLoading ? (
                    <div className="w-full space-y-3">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="flex items-center">
                          <Skeleton className="h-8 w-8 rounded-full mr-3" />
                          <div>
                            <Skeleton className="h-4 w-40 mb-1" />
                            <Skeleton className="h-3 w-20" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-gray-500">
                      <FaShoppingCart className="mx-auto mb-2 text-orange-500" size={40} />
                      <p>Daftar produk terlaris akan ditampilkan di sini</p>
                      <p className="text-xs mt-2">Berdasarkan penjualan hari ini</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Transaksi Terakhir */}
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Transaksi Terakhir</CardTitle>
                <CardDescription>5 transaksi terakhir</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Jumlah</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lastTransactions && lastTransactions.map(tx=>(
                      <TableRow key={tx.id}>
                        <TableCell>{tx.id}</TableCell>
                        <TableCell>{tx.date}</TableCell>
                        <TableCell>{formatRupiah(tx.amount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* Chart Penjualan */}
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Chart Penjualan</CardTitle>
              </CardHeader>
              <CardContent className="h-64">
                <Line data={salesChartData} options={salesChartOptions} />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>

    <Dialog
      open={shiftDialogOpen}
      onOpenChange={setShiftDialogOpen}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isShiftActive?'Tutup Shift':'Buka Shift'}</DialogTitle>
        </DialogHeader>
        <div className="mt-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {isShiftActive?'Jumlah uang di laci':'Masukkan jumlah uang awal di laci'}
          </label>
          <input type="number" className="w-full border px-2 py-1" value={cashAmount||''} onChange={e=>setCashAmount(Number(e.target.value))} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={()=>setShiftDialogOpen(false)}>Batal</Button>
          <Button onClick={handleShiftConfirm} disabled={cashAmount==='' }>Konfirmasi</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
};

export default ModulePos;
