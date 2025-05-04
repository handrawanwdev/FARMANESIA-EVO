import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import MainLayout from '@/components/layouts/main-layout';
import Head from 'next/head';
import { 
  Tabs, 
  TabsList, 
  TabsTrigger, 
  TabsContent 
} from '@/components/ui/tabs';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Bell,
  FileText,
  Info,
  AlertCircle,
  Clock,
  CheckCircle,
  Badge,
  RefreshCw,
  Newspaper,
  Bell as BellIcon,
  BarChart3
} from 'lucide-react';

// Types for various notifications
interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'DANGER' | 'ACTION';
  module: string;
  isRead: boolean;
  createdAt: string;
  linkTo?: string;
}

interface SystemLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
  module: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
}

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  publishedAt: string;
  author: string;
  category: string;
  isHighlighted: boolean;
  imageUrl?: string;
}

// Main component
const NotificationsPage: React.FC = () => {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState('notifications');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([]);
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await fetch('/api/notifications');
        const data = await response.json();
        
        if (data && data.notifications) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount || 0);
        }
      } catch (error) {
        console.error('Error fetching notifications:', error);
        // Use fallback data
        setNotifications([]);
      }
    };

    const fetchSystemLogs = async () => {
      // Mock data for system logs (in a real app this would be an API call)
      const mockSystemLogs: SystemLog[] = [
        {
          id: 'LOG001',
          action: 'Login',
          user: 'admin@farmanesia.com',
          timestamp: '2025-05-04T08:30:00Z',
          details: 'Successful login from IP 192.168.1.105',
          module: 'AUTH',
          severity: 'LOW'
        },
        {
          id: 'LOG002',
          action: 'Update Product',
          user: 'pharmacist@farmanesia.com',
          timestamp: '2025-05-04T09:15:22Z',
          details: 'Updated product Paracetamol 500mg (PRD001) price from Rp 12.500 to Rp 13.200',
          module: 'INVENTORY',
          severity: 'MEDIUM'
        },
        {
          id: 'LOG003',
          action: 'Delete User',
          user: 'admin@farmanesia.com',
          timestamp: '2025-05-03T15:45:30Z',
          details: 'Deleted user account for kasir2@farmanesia.com',
          module: 'ADMIN',
          severity: 'HIGH'
        },
        {
          id: 'LOG004',
          action: 'Process Order',
          user: 'cashier@farmanesia.com',
          timestamp: '2025-05-03T14:22:10Z',
          details: 'Processed order #ORD8821 for total Rp 156.700',
          module: 'POS',
          severity: 'LOW'
        },
        {
          id: 'LOG005',
          action: 'System Backup',
          user: 'system',
          timestamp: '2025-05-03T01:00:00Z',
          details: 'Automatic daily backup completed successfully',
          module: 'SYSTEM',
          severity: 'LOW'
        },
      ];
      
      setSystemLogs(mockSystemLogs);
    };

    const fetchNews = async () => {
      // Mock data for news items (in a real app this would be an API call)
      const mockNewsItems: NewsItem[] = [
        {
          id: 'NEWS001',
          title: 'Pembaruan Aplikasi FARMANESIA v2.5',
          summary: 'Versi terbaru dengan fitur-fitur baru dan perbaikan bug',
          content: 'FARMANESIA v2.5 telah dirilis dengan berbagai perbaikan dan fitur baru, termasuk integrasi kalender Indonesia, pelaporan jadwal yang lebih detail, dan optimasi kinerja aplikasi. Pastikan untuk memeriksa panduan pengguna terbaru di menu bantuan.',
          publishedAt: '2025-05-01T09:00:00Z',
          author: 'Tim Pengembangan',
          category: 'Update Sistem',
          isHighlighted: true,
          imageUrl: '/images/update-v2.5.jpg'
        },
        {
          id: 'NEWS002',
          title: 'Pelatihan Fitur Manajemen Inventaris',
          summary: 'Jadwal pelatihan untuk fitur manajemen inventaris terbaru',
          content: 'Kami akan mengadakan pelatihan daring untuk fitur manajemen inventaris terbaru pada tanggal 10 Mei 2025. Pelatihan akan mencakup cara menggunakan fitur stok opname, penerimaan barang, dan pelaporan inventaris. Silakan daftar melalui tautan yang tersedia di email Anda.',
          publishedAt: '2025-04-28T14:30:00Z',
          author: 'Tim Pelatihan',
          category: 'Pelatihan',
          isHighlighted: false
        },
        {
          id: 'NEWS003',
          title: 'Pedoman Baru Penggunaan Resep Elektronik',
          summary: 'Pemerintah merilis pedoman baru untuk sistem resep elektronik',
          content: 'Kementerian Kesehatan telah merilis pedoman baru mengenai penggunaan sistem resep elektronik yang akan berlaku mulai 1 Juni 2025. FARMANESIA telah mengupdate fitur e-prescription untuk memenuhi semua persyaratan baru. Penambahan fitur otentikasi dua faktor dan log audit yang lebih detail akan tersedia dalam update mendatang.',
          publishedAt: '2025-04-25T10:45:00Z',
          author: 'Tim Kepatuhan',
          category: 'Regulasi',
          isHighlighted: true
        },
        {
          id: 'NEWS004',
          title: 'Pemeliharaan Server Terjadwal',
          summary: 'Server akan mengalami pemeliharaan rutin minggu depan',
          content: 'Akan ada pemeliharaan server terjadwal pada hari Minggu, 11 Mei 2025, dari pukul 01:00 hingga 03:00 WIB. Selama waktu tersebut, sistem FARMANESIA mungkin tidak dapat diakses atau mengalami perlambatan. Kami menyarankan untuk menyelesaikan semua transaksi penting sebelum waktu pemeliharaan.',
          publishedAt: '2025-04-20T11:20:00Z',
          author: 'Tim Infrastruktur',
          category: 'Pemberitahuan',
          isHighlighted: false
        },
      ];
      
      setNewsItems(mockNewsItems);
    };

    const loadAllData = async () => {
      setIsLoading(true);
      await Promise.all([fetchNotifications(), fetchSystemLogs(), fetchNews()]);
      setIsLoading(false);
    };

    loadAllData();
  }, []);

  // Function to mark notifications as read
  const markAsRead = async (notificationId: string) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'markAsRead',
          notificationIds: [notificationId],
        }),
      });

      if (response.ok) {
        // Update the local state
        setNotifications(prevNotifications =>
          prevNotifications.map(notification =>
            notification.id === notificationId
              ? { ...notification, isRead: true }
              : notification
          )
        );
        
        // Update the unread count
        setUnreadCount(prevCount => Math.max(0, prevCount - 1));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Function to mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const notificationIds = notifications
        .filter(notification => !notification.isRead)
        .map(notification => notification.id);

      if (notificationIds.length === 0) return;

      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'markAsRead',
          notificationIds,
        }),
      });

      if (response.ok) {
        // Update the local state
        setNotifications(prevNotifications =>
          prevNotifications.map(notification => ({ ...notification, isRead: true }))
        );
        
        // Update the unread count
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  // Helper function for notification icon
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'INFO':
        return <Info className="h-5 w-5 text-blue-500" />;
      case 'WARNING':
        return <AlertCircle className="h-5 w-5 text-amber-500" />;
      case 'DANGER':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'ACTION':
        return <Bell className="h-5 w-5 text-orange-500" />;
      default:
        return <Info className="h-5 w-5 text-gray-500" />;
    }
  };

  // Helper function for log severity
  const getLogSeverityClass = (severity: string) => {
    switch (severity) {
      case 'LOW':
        return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'MEDIUM':
        return 'bg-amber-100 text-amber-800 border border-amber-200';
      case 'HIGH':
        return 'bg-red-100 text-red-800 border border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <MainLayout title="Pusat Notifikasi - Farmanesia" description="Lihat semua notifikasi, log sistem, dan pengumuman">
        <div className="container mx-auto pb-10">
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-red-500 border-r-transparent"></div>
              <p className="mt-2 text-gray-600">Memuat data pusat notifikasi...</p>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Pusat Notifikasi - Farmanesia" description="Lihat semua notifikasi, log sistem, dan pengumuman">
      <div className="container mx-auto pb-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Pusat Notifikasi</h1>
            <p className="text-gray-600">Semua notifikasi, log sistem, dan pengumuman terbaru</p>
          </div>
          
          <div className="flex space-x-4">
            <Button
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              onClick={markAllAsRead}
            >
              <CheckCircle className="mr-2" />
              Tandai Semua Dibaca
            </Button>
            
            <Button 
              variant="outline" 
              className="border-red-200 text-red-600 hover:bg-red-50"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="mr-2" />
              Segarkan
            </Button>
          </div>
        </div>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <Tabs
            defaultValue={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <div className="px-4 pt-4">
              <TabsList className="grid grid-cols-3 mb-4">
                <TabsTrigger 
                  value="notifications"
                  className={`${
                    activeTab === "notifications" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <Bell className="mr-2 h-4 w-4" />
                  Notifikasi {unreadCount > 0 && (
                    <span className="ml-2 bg-white text-red-600 text-xs font-medium rounded-full px-2 py-0.5">
                      {unreadCount}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger 
                  value="logs"
                  className={`${
                    activeTab === "logs" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Log Sistem
                </TabsTrigger>
                <TabsTrigger 
                  value="news"
                  className={`${
                    activeTab === "news" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <Newspaper className="mr-2 h-4 w-4" />
                  Pengumuman
                </TabsTrigger>
              </TabsList>
            </div>
            
            {/* Notifications Tab */}
            <TabsContent value="notifications" className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Notifikasi Sistem</h2>
              </div>

              {notifications.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-red-100 rounded-md">
                  <Bell className="mx-auto h-12 w-12 text-red-300" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">Tidak Ada Notifikasi</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Anda tidak memiliki notifikasi baru pada saat ini.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`border ${
                        notification.isRead ? 'border-gray-200' : 'border-red-200 bg-red-50'
                      } rounded-lg p-4 transition-all hover:shadow-sm`}
                    >
                      <div className="flex">
                        <div className="mr-4 mt-1">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <h3 className="font-medium text-gray-900">{notification.title}</h3>
                            <span className="text-sm text-gray-500">
                              {format(parseISO(notification.createdAt), 'dd MMM yyyy, HH:mm', { locale: id })}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-gray-600">{notification.message}</p>
                          <div className="mt-2 flex justify-between items-center">
                            <div className="flex items-center space-x-3">
                              <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">
                                <Badge className="mr-1 h-3 w-3" />
                                {notification.module}
                              </span>
                              {!notification.isRead && (
                                <span className="inline-flex items-center rounded-md bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
                                  Belum Dibaca
                                </span>
                              )}
                            </div>
                            <div className="flex items-center space-x-2">
                              {!notification.isRead && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-sm text-gray-600 hover:text-red-600"
                                  onClick={() => markAsRead(notification.id)}
                                >
                                  Tandai Dibaca
                                </Button>
                              )}
                              {notification.linkTo && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-sm text-red-600 hover:bg-red-50"
                                  onClick={() => window.location.href = notification.linkTo!}
                                >
                                  Lihat Detail
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
            
            {/* System Logs Tab */}
            <TabsContent value="logs" className="p-4">
              <h2 className="text-xl font-semibold mb-4">Log Aktivitas Sistem</h2>
              
              {systemLogs.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-red-100 rounded-md">
                  <FileText className="mx-auto h-12 w-12 text-red-300" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">Tidak Ada Log</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Tidak ada log aktivitas sistem yang tersedia.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {systemLogs.map((log) => (
                    <div
                      key={log.id}
                      className="border border-gray-200 rounded-lg p-4 transition-all hover:shadow-sm"
                    >
                      <div className="flex items-start">
                        <div className="mr-4 mt-1">
                          <Clock className="h-5 w-5 text-gray-500" />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <h3 className="font-medium text-gray-900">{log.action}</h3>
                            <span className="text-sm text-gray-500">
                              {format(parseISO(log.timestamp), 'dd MMM yyyy, HH:mm:ss', { locale: id })}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-gray-600">{log.details}</p>
                          <div className="mt-2 flex items-center space-x-3">
                            <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">
                              <Badge className="mr-1 h-3 w-3" />
                              {log.module}
                            </span>
                            <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${getLogSeverityClass(log.severity)}`}>
                              {log.severity === 'HIGH' ? 'Kritis' : log.severity === 'MEDIUM' ? 'Penting' : 'Normal'}
                            </span>
                            <span className="text-xs text-gray-500">
                              User: {log.user}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
            
            {/* News Tab */}
            <TabsContent value="news" className="p-4">
              <h2 className="text-xl font-semibold mb-4">Pengumuman & Berita</h2>
              
              {newsItems.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-red-100 rounded-md">
                  <Newspaper className="mx-auto h-12 w-12 text-red-300" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">Tidak Ada Pengumuman</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Tidak ada pengumuman atau berita yang tersedia saat ini.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Highlighted news */}
                  {newsItems.some(item => item.isHighlighted) && (
                    <div className="mb-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-3">Pengumuman Penting</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {newsItems
                          .filter(item => item.isHighlighted)
                          .map(news => (
                            <div
                              key={news.id}
                              className="border border-red-200 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg p-4 transition-all hover:shadow-md"
                            >
                              <div className="flex flex-col h-full">
                                <div>
                                  <h3 className="font-semibold text-gray-900 text-lg">{news.title}</h3>
                                  <p className="mt-1 text-sm text-gray-600">{news.summary}</p>
                                </div>
                                <div className="mt-4 pt-4 border-t border-red-100 text-sm text-gray-500 flex justify-between">
                                  <span>{news.category}</span>
                                  <span>{format(parseISO(news.publishedAt), 'dd MMM yyyy', { locale: id })}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Regular news */}
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Semua Pengumuman</h3>
                  {newsItems
                    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
                    .map(news => (
                      <div
                        key={news.id}
                        className={`border ${
                          news.isHighlighted ? 'border-red-200' : 'border-gray-200'
                        } rounded-lg p-4 transition-all hover:shadow-sm`}
                      >
                        <div className="flex">
                          <div className="mr-4 mt-1">
                            <Newspaper className={`h-5 w-5 ${news.isHighlighted ? 'text-red-500' : 'text-gray-500'}`} />
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between">
                              <h3 className="font-medium text-gray-900">{news.title}</h3>
                              <span className="text-sm text-gray-500">
                                {format(parseISO(news.publishedAt), 'dd MMM yyyy', { locale: id })}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-gray-600">{news.summary}</p>
                            <div className="mt-3 border-t border-gray-100 pt-3">
                              <div className="text-sm text-gray-500 mb-2">
                                {news.content.substring(0, 120)}
                                {news.content.length > 120 ? '...' : ''}
                              </div>
                              <div className="flex justify-between items-center">
                                <div className="flex items-center space-x-3">
                                  <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">
                                    {news.category}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    Oleh: {news.author}
                                  </span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-sm text-red-600 hover:bg-red-50"
                                >
                                  Baca Selengkapnya
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </MainLayout>
  );
};

export default NotificationsPage;
