import { useState, useEffect } from 'react';
import axios, { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { useSession } from 'next-auth/react';

// Interface for error response from API
interface ApiErrorResponse {
  error?: string;
  success: boolean;
}

// Types
export interface SubscriptionFeature {
  id: string;
  name: string;
  included: boolean;
}

export interface SubscriptionPackage {
  id: string;
  name: string;
  description: string;
  price: number;
  billingCycle: 'monthly' | 'quarterly' | 'annual';
  features: SubscriptionFeature[];
  isPopular: boolean;
  maxUsers: number;
  maxBranches: number;
  active: boolean;
  createdAt: string;
  creditScoreThreshold?: number;
  trialDays?: number;
}

interface UseSubscriptionsReturn {
  packages: SubscriptionPackage[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createPackage: (packageData: Partial<SubscriptionPackage>) => Promise<boolean>;
  updatePackage: (id: string, packageData: Partial<SubscriptionPackage>) => Promise<boolean>;
  deletePackage: (id: string) => Promise<boolean>;
}

// Mock data for fallback
const MOCK_SUBSCRIPTION_PACKAGES: SubscriptionPackage[] = [
  {
    id: '1',
    name: 'Basic',
    description: 'Paket dasar untuk apotek kecil',
    price: 499000,
    billingCycle: 'monthly',
    features: [
      { id: '1', name: 'Manajemen Kasir', included: true },
      { id: '2', name: 'Manajemen Persediaan', included: true },
      { id: '3', name: 'Laporan Keuangan Basic', included: true },
      { id: '4', name: 'Manajemen Karyawan', included: false },
      { id: '5', name: 'Modul Pembelian', included: false },
      { id: '6', name: 'Modul Resep', included: false },
      { id: '7', name: 'Analisis Bisnis', included: false },
      { id: '8', name: 'Integrasi e-Commerce', included: false },
    ],
    isPopular: false,
    maxUsers: 3,
    maxBranches: 1,
    active: true,
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Pro',
    description: 'Paket untuk apotek menengah dengan fitur tambahan',
    price: 899000,
    billingCycle: 'monthly',
    features: [
      { id: '1', name: 'Manajemen Kasir', included: true },
      { id: '2', name: 'Manajemen Persediaan', included: true },
      { id: '3', name: 'Laporan Keuangan Basic', included: true },
      { id: '4', name: 'Manajemen Karyawan', included: true },
      { id: '5', name: 'Modul Pembelian', included: true },
      { id: '6', name: 'Modul Resep', included: true },
      { id: '7', name: 'Analisis Bisnis', included: false },
      { id: '8', name: 'Integrasi e-Commerce', included: false },
    ],
    isPopular: true,
    maxUsers: 10,
    maxBranches: 3,
    active: true,
    createdAt: '2025-01-05T00:00:00Z',
  },
  {
    id: '3',
    name: 'Enterprise',
    description: 'Paket lengkap untuk jaringan apotek',
    price: 1999000,
    billingCycle: 'monthly',
    features: [
      { id: '1', name: 'Manajemen Kasir', included: true },
      { id: '2', name: 'Manajemen Persediaan', included: true },
      { id: '3', name: 'Laporan Keuangan Basic', included: true },
      { id: '4', name: 'Manajemen Karyawan', included: true },
      { id: '5', name: 'Modul Pembelian', included: true },
      { id: '6', name: 'Modul Resep', included: true },
      { id: '7', name: 'Analisis Bisnis', included: true },
      { id: '8', name: 'Integrasi e-Commerce', included: true },
    ],
    isPopular: false,
    maxUsers: 50,
    maxBranches: 10,
    active: true,
    createdAt: '2025-01-10T00:00:00Z',
    creditScoreThreshold: 70, // Minimal credit score untuk Enterprise
  },
];

export function useSubscriptions(): UseSubscriptionsReturn {
  const { data: session, status } = useSession();
  const [packages, setPackages] = useState<SubscriptionPackage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch subscription packages
  const fetchPackages = async () => {
    setIsLoading(true);
    setError(null);

    // If no session yet and still loading, use mock data and wait
    if (status === 'loading') {
      console.log('Session loading, using mock data temporarily');
      setPackages(MOCK_SUBSCRIPTION_PACKAGES);
      setIsLoading(false);
      return;
    }
    
    // If no session at all, use mock data
    if (!session) {
      console.warn('No active session found, using mock data');
      setError('Silakan login untuk mengakses data langganan');
      setPackages(MOCK_SUBSCRIPTION_PACKAGES);
      setIsLoading(false);
      return;
    }

    try {
      // Include session token in the request
      const response = await axios.get('/api/partner-admin/subscriptions', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.user?.id || ''}`
        }
      });
      
      if (response.data.success) {
        setPackages(response.data.data);
      } else {
        throw new Error(response.data.error || 'Failed to fetch subscription packages');
      }
    } catch (err: unknown) {
      console.error('Error fetching subscription packages:', err);
      
      // More detailed error message
      const axiosError = err as AxiosError<ApiErrorResponse>;
      if (axiosError.response?.status === 401) {
        setError('Akses tidak sah: Silakan login kembali');
      } else if (axiosError.response?.status === 403) {
        setError('Akses ditolak: Anda tidak memiliki izin untuk melihat data langganan');
      } else {
        setError('Terjadi kesalahan saat mengambil data paket langganan');
      }
      
      // Data Mock First approach - fall back to mock data
      setPackages(MOCK_SUBSCRIPTION_PACKAGES);
    } finally {
      setIsLoading(false);
    }
  };

  // Create a new subscription package
  const createPackage = async (packageData: Partial<SubscriptionPackage>): Promise<boolean> => {
    try {
      const response = await axios.post('/api/partner-admin/subscriptions', packageData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.user?.id || ''}`
        }
      });
      
      if (response.data.success) {
        await fetchPackages();
        toast.success('Paket langganan berhasil dibuat');
        return true;
      } else {
        throw new Error(response.data.error || 'Failed to create subscription package');
      }
    } catch (err: unknown) {
      const axiosError = err as AxiosError<ApiErrorResponse>;
      const errorMessage = axiosError.response?.data?.error || 'Terjadi kesalahan saat membuat paket langganan';
      toast.error(errorMessage);
      return false;
    }
  };

  // Update an existing subscription package
  const updatePackage = async (id: string, packageData: Partial<SubscriptionPackage>): Promise<boolean> => {
    try {
      const response = await axios.put(`/api/partner-admin/subscriptions/${id}`, packageData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.user?.id || ''}`
        }
      });
      
      if (response.data.success) {
        await fetchPackages();
        toast.success('Paket langganan berhasil diperbarui');
        return true;
      } else {
        throw new Error(response.data.error || 'Failed to update subscription package');
      }
    } catch (err: unknown) {
      const axiosError = err as AxiosError<ApiErrorResponse>;
      const errorMessage = axiosError.response?.data?.error || 'Terjadi kesalahan saat memperbarui paket langganan';
      toast.error(errorMessage);
      return false;
    }
  };

  // Delete a subscription package
  const deletePackage = async (id: string): Promise<boolean> => {
    try {
      const response = await axios.delete(`/api/partner-admin/subscriptions/${id}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.user?.id || ''}`
        }
      });
      
      if (response.data.success) {
        await fetchPackages();
        toast.success('Paket langganan berhasil dihapus');
        return true;
      } else {
        throw new Error(response.data.error || 'Failed to delete subscription package');
      }
    } catch (err: unknown) {
      const axiosError = err as AxiosError<ApiErrorResponse>;
      const errorMessage = axiosError.response?.data?.error || 'Terjadi kesalahan saat menghapus paket langganan';
      toast.error(errorMessage);
      return false;
    }
  };

  // Initial fetch - only fetch when session is ready
  useEffect(() => {
    if (status !== 'loading') {
      fetchPackages();
    }
  }, [status]);

  return {
    packages,
    isLoading,
    error,
    refetch: fetchPackages,
    createPackage,
    updatePackage,
    deletePackage,
  };
}
