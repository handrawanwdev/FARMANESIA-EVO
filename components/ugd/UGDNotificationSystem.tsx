import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FaBell, FaExclamationTriangle, FaHeartbeat, FaClock, 
  FaBed, FaUserMd, FaAmbulance, FaTimes, FaCheck,
  FaInfoCircle, FaExclamationCircle
} from 'react-icons/fa';

interface UGDNotification {
  id: string;
  type: 'critical' | 'urgent' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  category: 'patient' | 'resource' | 'system' | 'alert';
  priority: 'high' | 'medium' | 'low';
  isRead: boolean;
  actionRequired?: boolean;
  patientId?: string;
  resourceId?: string;
}

const UGDNotificationSystem: React.FC = () => {
  const [notifications, setNotifications] = useState<UGDNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'critical'>('all');

  // Mock notifications data
  const mockNotifications: UGDNotification[] = [
    {
      id: 'NOTIF-001',
      type: 'critical',
      title: 'Pasien Kritis Masuk',
      message: 'Ahmad Santoso (45 tahun) - Nyeri dada hebat, BP 180/110, HR 120',
      timestamp: new Date(Date.now() - 5 * 60000).toISOString(), // 5 minutes ago
      category: 'patient',
      priority: 'high',
      isRead: false,
      actionRequired: true,
      patientId: 'UGD-001'
    },
    {
      id: 'NOTIF-002',
      type: 'urgent',
      title: 'Bed Resusitasi Penuh',
      message: 'Semua bed resusitasi terisi. Pasien kritis menunggu.',
      timestamp: new Date(Date.now() - 10 * 60000).toISOString(), // 10 minutes ago
      category: 'resource',
      priority: 'high',
      isRead: false,
      actionRequired: true,
      resourceId: 'BED-01'
    },
    {
      id: 'NOTIF-003',
      type: 'warning',
      title: 'Waktu Tunggu Tinggi',
      message: 'Rata-rata waktu tunggu mencapai 45 menit untuk pasien triage level 3',
      timestamp: new Date(Date.now() - 15 * 60000).toISOString(), // 15 minutes ago
      category: 'system',
      priority: 'medium',
      isRead: false,
      actionRequired: false
    },
    {
      id: 'NOTIF-004',
      type: 'info',
      title: 'Shift Change',
      message: 'Dr. Maya Sari akan menggantikan Dr. Budi Setiawan pada pukul 14:00',
      timestamp: new Date(Date.now() - 30 * 60000).toISOString(), // 30 minutes ago
      category: 'system',
      priority: 'low',
      isRead: true,
      actionRequired: false
    },
    {
      id: 'NOTIF-005',
      type: 'critical',
      title: 'Ambulans Diperlukan',
      message: 'Pasien perlu dirujuk ke RS Pusat - Ambulans 2 sedang dalam perjalanan',
      timestamp: new Date(Date.now() - 20 * 60000).toISOString(), // 20 minutes ago
      category: 'resource',
      priority: 'high',
      isRead: false,
      actionRequired: true,
      resourceId: 'AMB-02'
    }
  ];

  useEffect(() => {
    // Initialize notifications
    setNotifications(mockNotifications);
    setUnreadCount(mockNotifications.filter(n => !n.isRead).length);

    // Simulate real-time notifications
    const interval = setInterval(() => {
      // Randomly add new notifications
      if (Math.random() > 0.8) {
        const newNotification: UGDNotification = {
          id: `NOTIF-${Date.now()}`,
          type: ['critical', 'urgent', 'warning', 'info'][Math.floor(Math.random() * 4)] as any,
          title: 'New Alert',
          message: 'Sistem monitoring mendeteksi aktivitas baru',
          timestamp: new Date().toISOString(),
          category: ['patient', 'resource', 'system'][Math.floor(Math.random() * 3)] as any,
          priority: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as any,
          isRead: false,
          actionRequired: Math.random() > 0.5
        };

        setNotifications(prev => [newNotification, ...prev]);
        setUnreadCount(prev => prev + 1);
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const getNotificationIcon = (type: string, category: string) => {
    if (type === 'critical') return FaExclamationTriangle;
    if (category === 'patient') return FaHeartbeat;
    if (category === 'resource') return FaBed;
    if (category === 'system') return FaInfoCircle;
    return FaBell;
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'urgent': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'info': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'urgent': return 'bg-orange-100 text-orange-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'info': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => 
        n.id === notificationId ? { ...n, isRead: true } : n
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const dismissNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    const notification = notifications.find(n => n.id === notificationId);
    if (notification && !notification.isRead) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const getFilteredNotifications = () => {
    switch (filter) {
      case 'unread':
        return notifications.filter(n => !n.isRead);
      case 'critical':
        return notifications.filter(n => n.type === 'critical' || n.priority === 'high');
      default:
        return notifications;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Baru saja';
    if (diffInMinutes < 60) return `${diffInMinutes} menit lalu`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} jam lalu`;
    return time.toLocaleDateString('id-ID');
  };

  return (
    <div className="relative">
      {/* Notification Bell */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative border-red-200 hover:bg-red-50"
      >
        <FaBell className="h-4 w-4" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center p-0">
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Notification Panel */}
      {showNotifications && (
        <Card className="absolute right-0 top-12 w-96 max-h-96 overflow-hidden shadow-lg border-red-100 z-50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-red-700 flex items-center">
                <FaBell className="mr-2" />
                Notifikasi UGD
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowNotifications(false)}
              >
                <FaTimes className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Filter Buttons */}
            <div className="flex gap-2 mt-2">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
                className={filter === 'all' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'border-red-200'}
              >
                Semua ({notifications.length})
              </Button>
              <Button
                variant={filter === 'unread' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('unread')}
                className={filter === 'unread' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'border-red-200'}
              >
                Belum Dibaca ({unreadCount})
              </Button>
              <Button
                variant={filter === 'critical' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('critical')}
                className={filter === 'critical' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'border-red-200'}
              >
                Kritis
              </Button>
            </div>

            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="text-red-600 hover:bg-red-50 mt-2"
              >
                <FaCheck className="mr-1 h-3 w-3" />
                Tandai Semua Dibaca
              </Button>
            )}
          </CardHeader>

          <CardContent className="p-0 max-h-80 overflow-y-auto">
            {getFilteredNotifications().length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <FaBell className="mx-auto h-8 w-8 mb-2 opacity-50" />
                <p>Tidak ada notifikasi</p>
              </div>
            ) : (
              <div className="space-y-1">
                {getFilteredNotifications().map((notification) => {
                  const Icon = getNotificationIcon(notification.type, notification.category);
                  return (
                    <div
                      key={notification.id}
                      className={`p-3 border-l-4 hover:bg-gray-50 cursor-pointer ${
                        !notification.isRead ? 'bg-blue-50/30' : ''
                      } ${getNotificationColor(notification.type)}`}
                      onClick={() => markAsRead(notification.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          <Icon className="h-4 w-4 mt-1 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="text-sm font-medium truncate">
                                {notification.title}
                              </h4>
                              <Badge className={`text-xs ${getBadgeColor(notification.type)}`}>
                                {notification.type.toUpperCase()}
                              </Badge>
                            </div>
                            <p className="text-xs text-gray-600 mb-2">
                              {notification.message}
                            </p>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-500">
                                {formatTimestamp(notification.timestamp)}
                              </span>
                              {notification.actionRequired && (
                                <Badge className="bg-red-100 text-red-800 text-xs">
                                  Perlu Tindakan
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            dismissNotification(notification.id);
                          }}
                          className="ml-2 h-6 w-6 p-0 hover:bg-red-100"
                        >
                          <FaTimes className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default UGDNotificationSystem;
