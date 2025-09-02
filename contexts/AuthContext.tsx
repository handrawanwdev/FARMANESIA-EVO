import React, { createContext, useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-hot-toast';

// Tipe untuk user
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tenantId?: string;
  accessLevel?: number;
  partnerType?: 'HQ' | 'BRANCH' | 'FRANCHISE' | 'MITRA';
}

// Tipe role untuk sistem
export type UserRole = 'PARTNER' | 'KARYAWAN' | 'ADMIN' | 'CASHIER' | 'PHARMACIST' | 'DOCTOR' | 'NURSE' | 'CLINICIAN' | 'RECEPTIONIST' | 'MANAGER' | 'SUPER_ADMIN' | 'ADMIN_OPERASIONAL' | 'STAFF' | 'FINANCE_STAFF';

// Tipe login untuk tampilan form login
export type LoginType = 'partner' | 'karyawan' | 'admin';

// Tipe untuk context
interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string, userType: LoginType, partnerCode?: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: () => boolean;
}

// Default value untuk context
const defaultContext: AuthContextType = {
  user: null,
  loading: false,
  error: null,
  login: async () => false,
  logout: () => {},
  isAuthenticated: () => false,
};

// Buat context
export const AuthContext = createContext<AuthContextType>(defaultContext);

// Mock users untuk development
const MOCK_USERS: Record<LoginType, User[]> = {
  partner: [
    {
      id: 'p1',
      name: 'Partner Demo',
      email: 'partner@demo.com',
      role: 'PARTNER',
      tenantId: 'partner-tenant-1',
      partnerType: 'HQ',
      accessLevel: 2,
    }
  ],
  karyawan: [
    {
      id: 'k1',
      name: 'Karyawan Demo',
      email: 'karyawan@demo.com',
      role: 'CASHIER',
      tenantId: 'partner-tenant-1',
      accessLevel: 1,
    },
    {
      id: 'k2',
      name: 'Apoteker Demo',
      email: 'apoteker@demo.com',
      role: 'PHARMACIST',
      tenantId: 'partner-tenant-1',
      accessLevel: 1,
    }
  ],
  admin: [
    {
      id: 'a1',
      name: 'Admin Farmanesia',
      email: 'admin@farmanesia.com',
      role: 'ADMIN',
      accessLevel: 3,
    }
  ]
};

// Redirect paths for each user type after login
const REDIRECT_PATHS: Record<UserRole, string> = {
  PARTNER: '/dashboard',
  KARYAWAN: '/dashboard/staff',
  CASHIER: '/dashboard/staff',
  PHARMACIST: '/inventory',
  ADMIN: '/partner-admin/dashboard',
  DOCTOR: '/clinic',
  NURSE: '/clinic',
  CLINICIAN: '/clinic',
  RECEPTIONIST: '/clinic',
  MANAGER: '/partner-admin/dashboard',
  SUPER_ADMIN: '/admins/dashboard',
  ADMIN_OPERASIONAL: '/partner-admin/dashboard',
  STAFF: '/dashboard',
  FINANCE_STAFF: '/finance',
};

// AuthProvider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Check if there's a saved session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('farmanesia_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Failed to parse saved user:', e);
        localStorage.removeItem('farmanesia_user');
      }
    }
  }, []);

  // Login function
  const login = async (
    email: string, 
    password: string, 
    userType: LoginType, 
    partnerCode?: string
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      // Simulasi delay network request
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Validate empty fields
      if (!email.trim() || !password.trim()) {
        throw new Error('Email dan password wajib diisi');
      }

      // Validate partner code for karyawan
      if (userType === 'karyawan' && !partnerCode?.trim()) {
        throw new Error('Kode Partner/Apotek wajib diisi');
      }

      // Find matching user from mock data
      const userGroup = MOCK_USERS[userType] || [];
      const foundUser = userGroup.find(u => u.email.toLowerCase() === email.toLowerCase());
      console.log("Found user:", foundUser);

      if (!foundUser) {
        throw new Error('Email atau password tidak valid');
      }

      // In a real app, we would verify the password here
      // For demo, we'll just assume it's valid if we found the user

      // Save to localStorage for persistence
      localStorage.setItem('farmanesia_user', JSON.stringify(foundUser));
      setUser(foundUser);

      // Show success toast
      toast.success('Login berhasil!');

      // Return success
      return true;
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Terjadi kesalahan saat login');
      toast.error(err.message || 'Terjadi kesalahan saat login');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('farmanesia_user');
    setUser(null);
    toast.success('Logout berhasil');
    router.push('/auth/login');
  };

  // Check if user is authenticated
  const isAuthenticated = (): boolean => {
    return user !== null;
  };

  // Provides the auth context value
  const contextValue: AuthContextType = {
    user,
    loading,
    error,
    login,
    logout,
    isAuthenticated,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Redirect helper function
export const redirectBasedOnRole = (role: UserRole): string => {
  return REDIRECT_PATHS[role] || '/auth/login';
};
