import { useRouter } from 'next/router';
import { usePermissions } from '../utils/permissions';
import { ReactNode } from 'react';

export interface NavItem {
  name: string;
  href: string;
  icon?: ReactNode;
  requiresPermission?: {
    resource: string;
    action: string;
    context?: Record<string, any>;
  };
  children?: NavItem[];
}

/**
 * Custom hook for navigation with permission checking
 * Provides filtered navigation items based on user permissions
 */
export function useNavigation(navigationItems: NavItem[]) {
  const router = useRouter();
  const { hasPermission } = usePermissions();

  // Filter navigation items based on permissions
  const filteredNavigation = navigationItems.filter(item => {
    if (!item.requiresPermission) return true;
    
    const { resource, action, context = {} } = item.requiresPermission;
    return hasPermission(resource, action, context);
  }).map(item => {
    // Recursively filter children
    if (item.children && item.children.length > 0) {
      return {
        ...item,
        children: item.children.filter(child => {
          if (!child.requiresPermission) return true;
          
          const { resource, action, context = {} } = child.requiresPermission;
          return hasPermission(resource, action, context);
        })
      };
    }
    return item;
  });

  // Check if a route is active
  const isActive = (href: string): boolean => {
    // Exact match for root paths
    if (href === router.pathname) {
      return true;
    }
    
    // For subpaths, check if current path starts with the href but is not exactly the root path
    if (href !== '/' && router.pathname.startsWith(href)) {
      return true;
    }
    
    return false;
  };

  return {
    navigation: filteredNavigation,
    isActive
  };
}

/**
 * Helper hooks for specific modules
 */

// Admin navigation
export function useAdminNavigation() {
  const adminNavItems: NavItem[] = [
    {
      name: 'Dashboard',
      href: '/admins/dashboard',
      requiresPermission: {
        resource: 'admin',
        action: 'access'
      }
    },
    {
      name: 'Manajemen Role',
      href: '/admins/role-management',
      requiresPermission: {
        resource: 'users',
        action: 'manage_roles'
      }
    },
    {
      name: 'Partner',
      href: '/admins/partners',
      requiresPermission: {
        resource: 'partners',
        action: 'manage'
      }
    },
    {
      name: 'Laporan',
      href: '/admins/reports',
      requiresPermission: {
        resource: 'reports',
        action: 'view'
      }
    }
  ];

  return useNavigation(adminNavItems);
}

// Inventory navigation
export function useInventoryNavigation() {
  const inventoryNavItems: NavItem[] = [
    {
      name: 'Beranda',
      href: '/inventory'
    },
    {
      name: 'Produk',
      href: '/inventory/products',
      requiresPermission: {
        resource: 'products',
        action: 'read'
      }
    },
    {
      name: 'Stock Opname',
      href: '/inventory/stockopname',
      requiresPermission: {
        resource: 'stockopname',
        action: 'manage'
      }
    },
    {
      name: 'Kadaluarsa',
      href: '/inventory/expiry',
      requiresPermission: {
        resource: 'inventory',
        action: 'manage'
      }
    },
    {
      name: 'Laporan',
      href: '/inventory/reports',
      requiresPermission: {
        resource: 'reports',
        action: 'view'
      }
    },
    {
      name: 'Penerimaan Barang',
      href: '/inventory/receiving',
      requiresPermission: {
        resource: 'inventory',
        action: 'manage'
      }
    },
    {
      name: 'Penyesuaian',
      href: '/inventory/adjustments',
      requiresPermission: {
        resource: 'inventory',
        action: 'manage'
      }
    },
    {
      name: 'Grafik Stok',
      href: '/inventory/stock-graph',
      requiresPermission: {
        resource: 'reports',
        action: 'view'
      }
    }
  ];

  return useNavigation(inventoryNavItems);
}

// Finance navigation
export function useFinanceNavigation() {
  const financeNavItems: NavItem[] = [
    {
      name: 'Dashboard',
      href: '/finance'
    },
    {
      name: 'Pemasukan',
      href: '/finance/income',
      requiresPermission: {
        resource: 'finance',
        action: 'view'
      }
    },
    {
      name: 'Pengeluaran',
      href: '/finance/expenses',
      requiresPermission: {
        resource: 'finance',
        action: 'view'
      }
    },
    {
      name: 'Transfer',
      href: '/finance/transfers',
      requiresPermission: {
        resource: 'finance',
        action: 'manage'
      }
    },
    {
      name: 'Laporan',
      href: '/finance/reports',
      requiresPermission: {
        resource: 'finance',
        action: 'view'
      }
    },
    {
      name: 'Buku Besar',
      href: '/finance/ledger',
      requiresPermission: {
        resource: 'finance',
        action: 'view'
      }
    }
  ];

  return useNavigation(financeNavItems);
}

// POS (Kasir) navigation
export function usePOSNavigation() {
  const posNavItems: NavItem[] = [
    {
      name: 'Kasir',
      href: '/pos/kasir'
    },
    {
      name: 'Riwayat Transaksi',
      href: '/pos/history',
      requiresPermission: {
        resource: 'pos',
        action: 'view'
      }
    },
    {
      name: 'Laporan Penjualan',
      href: '/pos/reports',
      requiresPermission: {
        resource: 'reports',
        action: 'view'
      }
    }
  ];

  return useNavigation(posNavItems);
}
