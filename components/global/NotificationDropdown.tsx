import React, { useState, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Bell, 
  CreditCard, 
  FileText, 
  Package, 
  DollarSign, 
  AlertTriangle, 
  Info, 
  Settings, 
  CheckCircle, 
  RefreshCw,
  AlertCircle,
  FileCheck,
  ClipboardCheck
} from 'lucide-react';
import { useRouter } from 'next/router';
import { useNotifications, Notification } from '@/services/NotificationService';
import { formatDistanceToNow } from 'date-fns';
import { id } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';

export function NotificationDropdown() {
  const router = useRouter();
  const { notifications, unreadCount, markAsRead, markAllAsRead, fetchNotifications } = useNotifications();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Memuat notifikasi saat dropdown dibuka
  useEffect(() => {
    if (open) {
      setLoading(true);
      fetchNotifications().finally(() => {
        setLoading(false);
      });
    }
  }, [open, fetchNotifications]);

  // Fungsi untuk menentukan icon berdasarkan tipe notifikasi
  const getNotificationIcon = (notification: Notification) => {
    // Bila notification.icon tersedia, gunakan itu untuk menentukan icon
    if (notification.icon) {
      switch (notification.icon) {
        case 'credit-card': return <CreditCard className="h-5 w-5 text-red-600" />;
        case 'file-text': return <FileText className="h-5 w-5 text-red-600" />;
        case 'package': return <Package className="h-5 w-5 text-amber-600" />;
        case 'dollar-sign': return <DollarSign className="h-5 w-5 text-green-600" />;
        case 'settings': return <Settings className="h-5 w-5 text-blue-600" />;
        case 'alert-triangle': return <AlertTriangle className="h-5 w-5 text-red-600" />;
        case 'alert-circle': return <AlertCircle className="h-5 w-5 text-red-600" />;
        case 'check-circle': return <CheckCircle className="h-5 w-5 text-green-600" />;
        case 'file-check': return <FileCheck className="h-5 w-5 text-blue-600" />;
        case 'clipboard-check': return <ClipboardCheck className="h-5 w-5 text-green-600" />;
        default: return <Info className="h-5 w-5 text-gray-600" />;
      }
    }

    // Bila icon tidak tersedia, gunakan tipe untuk menentukan icon
    switch (notification.type) {
      case 'billing':
        return notification.subType === 'invoice_due' ? 
          <FileText className="h-5 w-5 text-red-600" /> : 
          <CreditCard className="h-5 w-5 text-red-600" />;
      case 'inventory':
        return <Package className="h-5 w-5 text-amber-600" />;
      case 'finance':
        return <DollarSign className="h-5 w-5 text-green-600" />;
      case 'system':
        return <Settings className="h-5 w-5 text-blue-600" />;
      case 'approvals':
        return <ClipboardCheck className="h-5 w-5 text-orange-600" />;
      case 'purchasing':
        return <FileCheck className="h-5 w-5 text-amber-700" />;
      default:
        return <Info className="h-5 w-5 text-gray-600" />;
    }
  };

  // Fungsi untuk mendapatkan warna prioritas
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-amber-500';
      case 'low':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  // Fungsi untuk memformat waktu notifikasi
  const formatNotificationTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { 
        addSuffix: true,
        locale: id
      });
    } catch (error) {
      return 'waktu tidak valid';
    }
  };

  // Fungsi untuk menangani klik pada notifikasi
  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    setOpen(false);
    if (notification.url) {
      router.push(notification.url);
    }
  };

  // Fungsi untuk menandai semua notifikasi sebagai dibaca
  const handleMarkAllAsRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    markAllAsRead();
  };

  // Fungsi untuk refresh notifikasi
  const handleRefresh = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoading(true);
    fetchNotifications().finally(() => {
      setLoading(false);
    });
  };

  // Komponen skeleton untuk loading state
  const NotificationSkeleton = () => (
    <div className="p-3 flex gap-3">
      <Skeleton className="h-10 w-10 rounded-full" />
      <div className="flex-1">
        <Skeleton className="h-4 w-3/4 mb-2" />
        <Skeleton className="h-3 w-full mb-1" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );

  // Tidak ada notifikasi untuk ditampilkan
  const EmptyNotifications = () => (
    <div className="p-6 text-center text-gray-500">
      <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
        <Bell className="h-6 w-6 text-gray-400" />
      </div>
      <p className="text-sm font-medium mb-1">Tidak Ada Notifikasi</p>
      <p className="text-xs">Anda akan melihat notifikasi di sini saat ada pemberitahuan baru</p>
    </div>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative border-red-100 hover:bg-red-50 hover:text-red-600">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5">
              <Badge className="absolute inline-flex items-center justify-center h-5 w-5 rounded-full bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs">
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border-b border-red-100 p-3 flex justify-between items-center">
          <h4 className="font-medium text-gray-700 flex items-center">
            <Bell className="h-4 w-4 text-red-600 mr-2" />
            Notifikasi
          </h4>
          <div className="flex gap-1">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleRefresh}
              className="h-8 w-8 p-0 rounded-full text-gray-600 hover:bg-red-100 hover:text-red-700"
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            {unreadCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleMarkAllAsRead}
                className="h-8 text-xs text-red-600 hover:bg-red-100 hover:text-red-700"
                disabled={loading}
              >
                <CheckCircle className="h-3 w-3 mr-1" />
                Tandai Semua Dibaca
              </Button>
            )}
          </div>
        </div>
        
        <div className="max-h-[350px] overflow-y-auto">
          {loading ? (
            // Tampilkan skeleton loaders saat memuat
            <>
              <NotificationSkeleton />
              <NotificationSkeleton />
              <NotificationSkeleton />
            </>
          ) : notifications.length === 0 ? (
            <EmptyNotifications />
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map(notification => (
                <div 
                  key={notification.id}
                  className={`
                    p-3 flex gap-3 cursor-pointer hover:bg-gray-50
                    ${notification.status === 'unread' ? 'bg-red-50/50' : ''}
                  `}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="relative">
                    <div className="rounded-full p-2 bg-gray-100">
                      {getNotificationIcon(notification)}
                    </div>
                    {notification.status === 'unread' && (
                      <span className={`absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ${getPriorityColor(notification.priority)}`} />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h5 className="font-medium text-gray-800 truncate text-sm">{notification.title}</h5>
                    <p className="text-gray-600 text-xs mt-0.5 line-clamp-2">{notification.message}</p>
                    <p className="text-gray-400 text-xs mt-1">{formatNotificationTime(notification.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="p-3 border-t border-gray-100 flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/notifications')}
            className="text-xs text-gray-600 hover:text-red-600 w-full"
          >
            Lihat Semua Notifikasi
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
