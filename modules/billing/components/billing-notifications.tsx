import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Switch
} from "@/components/ui/switch";
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, Bell, Calendar, CreditCard, Mail, RefreshCw, Settings, Smartphone } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Interface untuk notifikasi billing
interface BillingNotification {
  id: string;
  tenantId: string;
  type: 'invoice_due' | 'payment_received' | 'subscription_expiring' | 'subscription_renewed' | 'payment_failed';
  title: string;
  message: string;
  status: 'unread' | 'read';
  createdAt: string;
  dueDate?: string;
  amount?: number;
  invoiceId?: string;
}

// Interface untuk pengaturan notifikasi
interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  invoiceDueReminders: boolean;
  paymentReceipts: boolean;
  subscriptionAlerts: boolean;
}

export function BillingNotifications() {
  // State untuk data notifikasi dan settings
  const [notifications, setNotifications] = useState<BillingNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    pushNotifications: false,
    invoiceDueReminders: true,
    paymentReceipts: true,
    subscriptionAlerts: true,
  });
  const [activeTab, setActiveTab] = useState<'notifications' | 'settings'>('notifications');

  // Fetch notifikasi dari API
  useEffect(() => {
    // Di implementasi nyata, kita akan fetch dari API
    // Untuk sekarang, gunakan data mock
    
    setIsLoading(true);
    setError(null);
    
    const mockNotifications: BillingNotification[] = [
      {
        id: 'notif-001',
        tenantId: 'tenant-001',
        type: 'invoice_due',
        title: 'Faktur Menunggu Pembayaran',
        message: 'Faktur INV-20250505-001 jatuh tempo dalam 5 hari. Silakan lakukan pembayaran.',
        status: 'unread',
        createdAt: '2025-05-01T08:00:00.000Z',
        dueDate: '2025-05-10T00:00:00.000Z',
        amount: 499000,
        invoiceId: 'INV-20250505-001'
      },
      {
        id: 'notif-002',
        tenantId: 'tenant-001',
        type: 'payment_received',
        title: 'Pembayaran Diterima',
        message: 'Pembayaran untuk faktur INV-20250404-001 telah berhasil diterima. Terima kasih.',
        status: 'read',
        createdAt: '2025-04-05T10:15:00.000Z',
        amount: 499000,
        invoiceId: 'INV-20250404-001'
      },
      {
        id: 'notif-003',
        tenantId: 'tenant-001',
        type: 'subscription_expiring',
        title: 'Langganan Akan Berakhir',
        message: 'Langganan Premium Plan Anda akan berakhir pada 30 Mei 2025. Perpanjang untuk menjaga akses.',
        status: 'unread',
        createdAt: '2025-05-01T09:30:00.000Z',
        dueDate: '2025-05-30T00:00:00.000Z'
      }
    ];
    
    // Simulasi loading
    setTimeout(() => {
      setNotifications(mockNotifications);
      setIsLoading(false);
    }, 1000);
  }, []);

  // Fungsi untuk memperbarui status notifikasi sebagai sudah dibaca
  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, status: 'read' } 
          : notif
      )
    );
    
    // Di implementasi nyata, kirim update ke API
    toast.success('Notifikasi ditandai sebagai dibaca');
  };

  // Fungsi untuk mengubah pengaturan notifikasi
  const updateSettings = (key: keyof NotificationSettings, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    // Di implementasi nyata, kirim update ke API
    toast.success('Pengaturan notifikasi diperbarui');
  };

  // Format tanggal
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  // Format mata uang
  const formatCurrency = (amount?: number) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Render ikon berdasarkan tipe notifikasi
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'invoice_due':
        return <AlertCircle className="h-5 w-5 text-orange-500" />;
      case 'payment_received':
        return <CreditCard className="h-5 w-5 text-green-500" />;
      case 'subscription_expiring':
        return <Calendar className="h-5 w-5 text-blue-500" />;
      case 'subscription_renewed':
        return <RefreshCw className="h-5 w-5 text-green-500" />;
      case 'payment_failed':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  // Menghitung total notifikasi belum dibaca
  const unreadCount = notifications.filter(n => n.status === 'unread').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <Button
            variant={activeTab === 'notifications' ? 'default' : 'outline'}
            onClick={() => setActiveTab('notifications')}
            className={activeTab === 'notifications' ? 'bg-gradient-to-r from-red-600 to-orange-500' : ''}
          >
            <Bell className="h-4 w-4 mr-2" />
            Notifikasi
            {unreadCount > 0 && (
              <Badge className="ml-2 bg-white text-red-600">{unreadCount}</Badge>
            )}
          </Button>
          <Button
            variant={activeTab === 'settings' ? 'default' : 'outline'}
            onClick={() => setActiveTab('settings')}
            className={activeTab === 'settings' ? 'bg-gradient-to-r from-red-600 to-orange-500' : ''}
          >
            <Settings className="h-4 w-4 mr-2" />
            Pengaturan Notifikasi
          </Button>
        </div>
      </div>

      {activeTab === 'notifications' && (
        <Card className="border-red-100 shadow-md">
          <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
            <CardTitle className="text-gray-800 flex items-center">
              <Bell className="h-5 w-5 mr-2 text-red-600" />
              Notifikasi Billing
            </CardTitle>
            <CardDescription>
              Pemberitahuan terkait faktur, pembayaran, dan langganan Anda
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center items-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="text-center py-12">
                <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-1">Tidak Ada Notifikasi</h3>
                <p className="text-gray-500">Anda belum memiliki notifikasi billing saat ini</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notification) => (
                  <div 
                    key={notification.id} 
                    className={`p-4 hover:bg-gray-50 flex items-start gap-3 ${
                      notification.status === 'unread' ? 'bg-red-50' : ''
                    }`}
                  >
                    <div className="pt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className="text-base font-medium text-gray-900">
                          {notification.title}
                          {notification.status === 'unread' && (
                            <Badge className="ml-2 bg-red-100 text-red-800">Baru</Badge>
                          )}
                        </h4>
                        <span className="text-xs text-gray-500">
                          {formatDate(notification.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                      
                      {notification.dueDate && (
                        <div className="mt-2 text-sm">
                          <span className="text-gray-600">Jatuh Tempo: </span>
                          <span className="font-medium text-red-600">{formatDate(notification.dueDate)}</span>
                        </div>
                      )}
                      
                      {notification.amount && (
                        <div className="mt-1 text-sm">
                          <span className="text-gray-600">Jumlah: </span>
                          <span className="font-medium">{formatCurrency(notification.amount)}</span>
                        </div>
                      )}
                      
                      {notification.status === 'unread' && (
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="mt-2 p-0 h-auto text-red-600 hover:text-red-700"
                          onClick={() => markAsRead(notification.id)}
                        >
                          Tandai sudah dibaca
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'settings' && (
        <Card className="border-red-100 shadow-md">
          <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
            <CardTitle className="text-gray-800 flex items-center">
              <Settings className="h-5 w-5 mr-2 text-red-600" />
              Pengaturan Notifikasi
            </CardTitle>
            <CardDescription>
              Atur preferensi pemberitahuan untuk billing dan langganan
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium mb-4">Saluran Notifikasi</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-gray-600" />
                      <div>
                        <Label htmlFor="emailNotif" className="text-base">Notifikasi Email</Label>
                        <p className="text-sm text-gray-500">Terima pemberitahuan melalui email</p>
                      </div>
                    </div>
                    <Switch 
                      id="emailNotif" 
                      checked={settings.emailNotifications}
                      onCheckedChange={(checked) => updateSettings('emailNotifications', checked)}
                      className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-red-600 data-[state=checked]:to-orange-500"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Smartphone className="h-5 w-5 text-gray-600" />
                      <div>
                        <Label htmlFor="pushNotif" className="text-base">Notifikasi Push</Label>
                        <p className="text-sm text-gray-500">Terima pemberitahuan langsung di browser</p>
                      </div>
                    </div>
                    <Switch 
                      id="pushNotif" 
                      checked={settings.pushNotifications}
                      onCheckedChange={(checked) => updateSettings('pushNotifications', checked)}
                      className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-red-600 data-[state=checked]:to-orange-500"
                    />
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="text-lg font-medium mb-4">Tipe Notifikasi</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="invoiceReminders" className="text-base">Pengingat Faktur</Label>
                      <p className="text-sm text-gray-500">Dapatkan pengingat saat faktur hampir jatuh tempo</p>
                    </div>
                    <Switch 
                      id="invoiceReminders" 
                      checked={settings.invoiceDueReminders}
                      onCheckedChange={(checked) => updateSettings('invoiceDueReminders', checked)}
                      className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-red-600 data-[state=checked]:to-orange-500"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="paymentReceipts" className="text-base">Tanda Terima Pembayaran</Label>
                      <p className="text-sm text-gray-500">Dapatkan konfirmasi saat pembayaran berhasil</p>
                    </div>
                    <Switch 
                      id="paymentReceipts" 
                      checked={settings.paymentReceipts}
                      onCheckedChange={(checked) => updateSettings('paymentReceipts', checked)}
                      className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-red-600 data-[state=checked]:to-orange-500"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="subscriptionAlerts" className="text-base">Peringatan Langganan</Label>
                      <p className="text-sm text-gray-500">Dapatkan informasi tentang pembaruan atau perubahan langganan</p>
                    </div>
                    <Switch 
                      id="subscriptionAlerts" 
                      checked={settings.subscriptionAlerts}
                      onCheckedChange={(checked) => updateSettings('subscriptionAlerts', checked)}
                      className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-red-600 data-[state=checked]:to-orange-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-gray-50 px-6 py-4 flex justify-end">
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              onClick={() => toast.success('Pengaturan notifikasi disimpan')}
            >
              Simpan Pengaturan
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
