import React, { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FaCalendarCheck, FaEnvelope, FaCheck, FaTrash, FaUserMd } from 'react-icons/fa';
import notificationService, { Notification } from '@/services/api/notificationService';
import { formatDistanceToNow } from 'date-fns';
import { id } from 'date-fns/locale';

const NotificationBell: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [followUps, setFollowUps] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  // Function to fetch notifications
  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const [allNotificationsResponse, count, todayFollowUps] = await Promise.all([
        notificationService.getNotifications(false, 10),
        notificationService.getNotificationCount(),
        notificationService.getTodayFollowUps()
      ]);
      
      setNotifications(allNotificationsResponse.items || []);
      setUnreadCount(count);
      setFollowUps(todayFollowUps.items || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch notifications on component mount and when popover is opened
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  // Handle marking a notification as read
  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      
      // Update local state
      setNotifications(prev => prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true } 
          : notification
      ));
      
      // Decrement unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Handle marking all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      
      // Update local state
      setNotifications(prev => prev.map(notification => ({ ...notification, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  // Get notification icon based on type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'follow_up':
        return <FaCalendarCheck className="text-blue-500" />;
      case 'appointment':
        return <FaUserMd className="text-green-500" />;
      default:
        return <FaEnvelope className="text-gray-500" />;
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              className="absolute -top-2 -right-2 bg-red-500 px-1.5 py-0.5 min-w-[20px] h-5 flex items-center justify-center"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-[380px] p-0" 
        align="end" 
        sideOffset={5}
      >
        <Tabs 
          defaultValue={activeTab} 
          onValueChange={setActiveTab} 
          className="w-full"
        >
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-medium">Notifikasi</h3>
            {unreadCount > 0 && (
              <Button 
                variant="link" 
                size="sm" 
                onClick={handleMarkAllAsRead}
                className="h-auto p-0 text-blue-600"
              >
                Tandai semua dibaca
              </Button>
            )}
          </div>
          
          <TabsList className="grid grid-cols-2 p-0 border-b">
            <TabsTrigger value="all" className="data-[state=active]:bg-white data-[state=active]:border-b-2 data-[state=active]:border-red-500 data-[state=active]:shadow-none rounded-none">
              Semua
            </TabsTrigger>
            <TabsTrigger value="followups" className="data-[state=active]:bg-white data-[state=active]:border-b-2 data-[state=active]:border-red-500 data-[state=active]:shadow-none rounded-none">
              Kontrol Hari Ini
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="mt-0">
            <ScrollArea className="h-[300px]">
              {isLoading ? (
                <div className="flex items-center justify-center h-full py-8">
                  <p className="text-gray-500">Memuat notifikasi...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex items-center justify-center h-full py-12">
                  <div className="text-center">
                    <Bell className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                    <p className="text-gray-500">Tidak ada notifikasi</p>
                  </div>
                </div>
              ) : (
                <div className="divide-y">
                  {notifications.map((notification) => (
                    <div 
                      key={notification.id}
                      className={`flex items-start p-4 hover:bg-gray-50 ${!notification.read ? 'bg-blue-50/30' : ''}`}
                    >
                      <div className="mt-1 mr-3">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm mb-1 ${!notification.read ? 'font-medium' : ''}`}>
                          {notification.title}
                        </p>
                        <p className="text-xs text-gray-600 line-clamp-2 mb-1">
                          {notification.message}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true, locale: id })}
                          </span>
                          <div className="flex space-x-1">
                            {!notification.read && (
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-6 w-6"
                                onClick={() => handleMarkAsRead(notification.id)}
                              >
                                <FaCheck className="h-3 w-3 text-green-600" />
                              </Button>
                            )}
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6"
                            >
                              <FaTrash className="h-3 w-3 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
          
          <TabsContent value="followups" className="mt-0">
            <ScrollArea className="h-[300px]">
              {isLoading ? (
                <div className="flex items-center justify-center h-full py-8">
                  <p className="text-gray-500">Memuat data kontrol...</p>
                </div>
              ) : followUps.length === 0 ? (
                <div className="flex items-center justify-center h-full py-12">
                  <div className="text-center">
                    <FaCalendarCheck className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                    <p className="text-gray-500">Tidak ada jadwal kontrol hari ini</p>
                  </div>
                </div>
              ) : (
                <div className="divide-y">
                  {followUps.map((followUp) => (
                    <div 
                      key={followUp.id}
                      className={`flex items-start p-4 hover:bg-gray-50 ${!followUp.read ? 'bg-blue-50/30' : ''}`}
                    >
                      <div className="mt-1 mr-3">
                        <FaCalendarCheck className="text-blue-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm mb-1 ${!followUp.read ? 'font-medium' : ''}`}>
                          {followUp.title}
                        </p>
                        <p className="text-xs text-gray-600 line-clamp-2 mb-1">
                          {followUp.message}
                        </p>
                        {followUp.data?.patientName && (
                          <div className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded mb-1">
                            Pasien: {followUp.data.patientName} ({followUp.data.mrNumber})
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            Jam: {followUp.data?.appointmentTime || 'Tidak ditentukan'}
                          </span>
                          <Button 
                            variant="link" 
                            size="sm"
                            className="h-auto p-0 text-blue-600 text-xs"
                          >
                            Lihat Detail
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
        
        <div className="p-2 border-t">
          <Button 
            variant="link" 
            size="sm" 
            className="w-full text-center text-gray-600 hover:text-blue-600"
            onClick={() => window.location.href = '/klinik/notifications'}
          >
            Lihat Semua Notifikasi
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;
