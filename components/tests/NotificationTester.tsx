import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { useNotifications } from '@/services/NotificationService';
import axios from 'axios';

/**
 * Komponen untuk menguji tampilan notifikasi di Dropdown
 * Dapat digunakan oleh developer untuk verifikasi visual
 */
export default function NotificationTester() {
  const { toast } = useToast();
  const { addNotification, fetchNotifications } = useNotifications();
  const [loading, setLoading] = useState(false);
  const [notificationType, setNotificationType] = useState('billing');
  const [subType, setSubType] = useState('invoice_due');
  const [title, setTitle] = useState('Faktur Akan Jatuh Tempo');
  const [message, setMessage] = useState('Faktur INV/2025/00123 senilai Rp 2.500.000 akan jatuh tempo dalam 3 hari');
  const [priority, setPriority] = useState('medium');
  const [icon, setIcon] = useState('file-text');

  // Subtype options berdasarkan tipe notifikasi
  const subTypeOptions = {
    billing: ['invoice_due', 'invoice_overdue', 'payment_received', 'new_invoice'],
    finance: ['payment_received', 'transaction_approved', 'budget_limit'],
    inventory: ['low_stock', 'expiring_product', 'stock_adjustment', 'new_stock'],
    system: ['update_available', 'maintenance', 'error'],
    approvals: ['pending_approval', 'approved', 'rejected'],
    purchasing: ['new_order', 'order_received', 'price_change']
  };

  // Icon options
  const iconOptions = [
    'file-text', 'credit-card', 'package', 'dollar-sign', 'settings',
    'alert-triangle', 'alert-circle', 'check-circle', 'file-check', 'clipboard-check',
    'info'
  ];

  // Handle perubahan tipe notifikasi
  const handleTypeChange = (value: string) => {
    setNotificationType(value);
    // Reset subtipe saat tipe berubah
    if (subTypeOptions[value]) {
      setSubType(subTypeOptions[value][0]);
    }
  };

  // Fungsi untuk menambahkan notifikasi lokal (untuk pengujian UI secara instan)
  const addLocalNotification = () => {
    addNotification({
      type: notificationType as any,
      subType,
      title,
      message,
      priority: priority as any,
      icon,
      url: `/test/notification/${Date.now()}`
    });

    toast({
      title: 'Notifikasi Lokal Ditambahkan',
      description: 'Notifikasi telah ditambahkan secara lokal, periksa dropdown notifikasi',
    });
  };

  // Fungsi untuk mengirim notifikasi via API
  const sendNotificationViaAPI = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/notifications', {
        type: notificationType,
        subType,
        title,
        message,
        priority,
        icon,
        url: `/test/notification/${Date.now()}`
      });

      if (response.data.success) {
        toast({
          title: 'Notifikasi API Berhasil',
          description: 'Notifikasi telah dikirim melalui API, refresh dropdown untuk melihat',
        });
        
        // Refresh notifikasi secara otomatis
        await fetchNotifications();
      } else {
        throw new Error(response.data.error || 'Unknown error');
      }
    } catch (error) {
      console.error('Error sending notification:', error);
      toast({
        title: 'Error',
        description: 'Gagal mengirim notifikasi. Lihat console untuk detail.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader>
        <CardTitle className="text-center text-red-600">Penguji Notifikasi</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="notificationType">Tipe Notifikasi</Label>
            <Select value={notificationType} onValueChange={handleTypeChange}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih tipe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="billing">Billing</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
                <SelectItem value="inventory">Inventory</SelectItem>
                <SelectItem value="system">System</SelectItem>
                <SelectItem value="approvals">Approvals</SelectItem>
                <SelectItem value="purchasing">Purchasing</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subType">Sub-Tipe</Label>
            <Select value={subType} onValueChange={setSubType}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih sub-tipe" />
              </SelectTrigger>
              <SelectContent>
                {subTypeOptions[notificationType]?.map(option => (
                  <SelectItem key={option} value={option}>
                    {option.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="title">Judul</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul notifikasi"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="message">Pesan</Label>
          <Input
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Isi pesan notifikasi"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="priority">Prioritas</Label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih prioritas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Rendah</SelectItem>
                <SelectItem value="medium">Sedang</SelectItem>
                <SelectItem value="high">Tinggi</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="icon">Icon</Label>
            <Select value={icon} onValueChange={setIcon}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih icon" />
              </SelectTrigger>
              <SelectContent>
                {iconOptions.map(icon => (
                  <SelectItem key={icon} value={icon}>{icon}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button
          onClick={addLocalNotification}
          variant="outline"
          className="border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          Tambah Lokal
        </Button>
        <Button
          onClick={sendNotificationViaAPI}
          disabled={loading}
          className="bg-gradient-to-r from-red-600 to-orange-500 text-white"
        >
          {loading ? 'Mengirim...' : 'Kirim Via API'}
        </Button>
      </CardFooter>
    </Card>
  );
}
