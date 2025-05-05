import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { useSession } from 'next-auth/react';

// Interface untuk notifikasi global
export interface Notification {
  id: string;
  type: 'billing' | 'inventory' | 'finance' | 'purchasing' | 'system' | 'other';
  subType?: string;
  title: string;
  message: string;
  status: 'unread' | 'read';
  createdAt: string;
  url?: string;
  priority: 'low' | 'medium' | 'high';
  icon?: string;
}

// Context untuk menyimpan state notifikasi
interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  fetchNotifications: () => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'status'>) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Provider untuk context notifikasi
export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const { data: session } = useSession();

  // Fungsi untuk mengambil data notifikasi dari server
  const fetchNotifications = async () => {
    try {
      // Hanya mengambil notifikasi jika pengguna sudah login
      if (session?.user) {
        const response = await axios.get('/api/notifications');
        if (response.data && response.data.success) {
          setNotifications(response.data.notifications || []);
          setUnreadCount(
            response.data.notifications.filter(
              (notification: Notification) => notification.status === 'unread'
            ).length
          );
        }
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Gunakan mock data jika API gagal
      setNotifications(getMockNotifications());
      setUnreadCount(getMockNotifications().filter(n => n.status === 'unread').length);
    }
  };

  // Fungsi untuk menandai notifikasi sebagai sudah dibaca
  const markAsRead = async (id: string) => {
    try {
      // Optimistic update
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === id ? { ...notif, status: 'read' } : notif
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));

      // Server update
      if (session?.user) {
        await axios.put(`/api/notifications/${id}/read`);
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
      // Rollback jika gagal
      fetchNotifications();
    }
  };

  // Fungsi untuk menandai semua notifikasi sebagai sudah dibaca
  const markAllAsRead = async () => {
    try {
      // Optimistic update
      setNotifications(prev =>
        prev.map(notif => ({ ...notif, status: 'read' }))
      );
      setUnreadCount(0);

      // Server update
      if (session?.user) {
        await axios.put('/api/notifications/read-all');
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      // Rollback jika gagal
      fetchNotifications();
    }
  };

  // Fungsi untuk menambahkan notifikasi baru
  const addNotification = async (notification: Omit<Notification, 'id' | 'createdAt' | 'status'>) => {
    try {
      // Optimistic update
      const newNotification: Notification = {
        ...notification,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        status: 'unread'
      };

      setNotifications(prev => [newNotification, ...prev]);
      setUnreadCount(prev => prev + 1);

      // Server update
      if (session?.user) {
        await axios.post('/api/notifications', notification);
        // Refresh untuk mendapatkan notifikasi yang sebenarnya dari server
        fetchNotifications();
      }
    } catch (error) {
      console.error('Error adding notification:', error);
      // Tetap tampilkan notifikasi meskipun API gagal
    }
  };

  // Load notifikasi saat komponen dimount atau sesi berubah
  useEffect(() => {
    if (session?.user) {
      fetchNotifications();

      // Polling untuk notifikasi baru (setiap 5 menit)
      const interval = setInterval(fetchNotifications, 5 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [session]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        addNotification
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

// Hook untuk menggunakan context notifikasi
export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

// Mock data untuk fallback
function getMockNotifications(): Notification[] {
  return [
    {
      id: '1',
      type: 'billing',
      subType: 'invoice_due',
      title: 'Faktur Jatuh Tempo',
      message: 'Faktur #INV-2025-001 akan jatuh tempo dalam 3 hari',
      status: 'unread',
      createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 hari yang lalu
      url: '/billing?tab=invoice',
      priority: 'high',
      icon: 'FaFileInvoice'
    },
    {
      id: '2',
      type: 'billing',
      subType: 'subscription_expiring',
      title: 'Langganan Akan Berakhir',
      message: 'Langganan Premium Anda akan berakhir pada 15 Mei 2025',
      status: 'unread',
      createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 hari yang lalu
      url: '/billing?tab=subscription',
      priority: 'medium',
      icon: 'FaCreditCard'
    },
    {
      id: '3',
      type: 'inventory',
      subType: 'low_stock',
      title: 'Stok Menipis',
      message: '5 produk memiliki stok di bawah batas minimum',
      status: 'read',
      createdAt: new Date(Date.now() - 259200000).toISOString(), // 3 hari yang lalu
      url: '/inventory',
      priority: 'high',
      icon: 'FaBoxes'
    },
    {
      id: '4',
      type: 'finance',
      subType: 'payment_received',
      title: 'Pembayaran Diterima',
      message: 'Pembayaran sebesar Rp 2.500.000 telah diterima',
      status: 'read',
      createdAt: new Date(Date.now() - 345600000).toISOString(), // 4 hari yang lalu
      url: '/finance',
      priority: 'low',
      icon: 'FaMoneyBillWave'
    }
  ];
}
