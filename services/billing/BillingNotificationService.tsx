import axios from 'axios';
import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useNotifications } from '@/services/NotificationService';

/**
 * Service untuk mengirim notifikasi terkait billing
 * Menghubungkan modul Billing dengan sistem notifikasi dan Finance
 */
export class BillingNotificationService {
  /**
   * Mengirim notifikasi untuk invoice yang akan jatuh tempo
   */
  static async sendInvoiceDueNotification(
    invoiceId: string, 
    invoiceNumber: string, 
    amount: number, 
    dueDate: Date,
    recipientId?: string
  ) {
    try {
      const daysUntilDue = Math.ceil((dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      let priority = 'medium';
      
      // Set prioritas berdasarkan seberapa dekat jatuh tempo
      if (daysUntilDue <= 2) {
        priority = 'high';
      } else if (daysUntilDue <= 7) {
        priority = 'medium';
      } else {
        priority = 'low';
      }
      
      // Format jumlah dalam Rupiah
      const formattedAmount = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(amount);
      
      // Buat notifikasi
      const notification = {
        type: 'billing',
        subType: 'invoice_due',
        title: `Faktur ${invoiceNumber} Akan Jatuh Tempo`,
        message: `Faktur ${invoiceNumber} senilai ${formattedAmount} akan jatuh tempo dalam ${daysUntilDue} hari pada ${dueDate.toLocaleDateString('id-ID')}`,
        url: `/billing/invoices/${invoiceId}`,
        priority,
        actionRequired: true,
        icon: 'file-text',
        relatedEntityId: invoiceId,
        relatedEntityType: 'invoice',
        recipientId
      };
      
      // Kirim notifikasi melalui API
      const response = await axios.post('/api/notifications', notification);
      
      // Jika invoice hampir jatuh tempo (2 hari atau kurang), kirim juga ke finance untuk perhatian khusus
      if (daysUntilDue <= 2) {
        await axios.post('/api/finance/alerts', {
          type: 'invoice_due',
          invoiceId,
          invoiceNumber,
          amount,
          dueDate: dueDate.toISOString(),
          daysUntilDue
        });
      }
      
      return response.data;
    } catch (error) {
      console.error('Error sending invoice due notification:', error);
      throw error;
    }
  }
  
  /**
   * Mengirim notifikasi untuk pembayaran yang diterima
   */
  static async sendPaymentReceivedNotification(
    paymentId: string,
    invoiceId: string,
    invoiceNumber: string,
    amount: number,
    recipientId?: string
  ) {
    try {
      // Format jumlah dalam Rupiah
      const formattedAmount = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(amount);
      
      // Buat notifikasi
      const notification = {
        type: 'billing',
        subType: 'payment_received',
        title: `Pembayaran Diterima: ${invoiceNumber}`,
        message: `Pembayaran senilai ${formattedAmount} untuk faktur ${invoiceNumber} telah diterima dan diproses`,
        url: `/billing/payments/${paymentId}`,
        priority: 'medium',
        icon: 'credit-card',
        relatedEntityId: paymentId,
        relatedEntityType: 'payment',
        recipientId
      };
      
      // Kirim notifikasi melalui API
      const response = await axios.post('/api/notifications', notification);
      
      // Informasikan juga ke finance untuk pencatatan
      await axios.post('/api/finance/transactions', {
        type: 'income',
        source: 'billing_payment',
        sourceId: paymentId,
        invoiceId,
        amount,
        description: `Pembayaran untuk faktur ${invoiceNumber}`,
        status: 'completed',
        date: new Date().toISOString()
      });
      
      return response.data;
    } catch (error) {
      console.error('Error sending payment received notification:', error);
      throw error;
    }
  }
  
  /**
   * Mengirim notifikasi untuk invoice baru
   */
  static async sendNewInvoiceNotification(
    invoiceId: string,
    invoiceNumber: string, 
    amount: number,
    dueDate: Date,
    customerName: string,
    recipientId?: string
  ) {
    try {
      // Format jumlah dalam Rupiah
      const formattedAmount = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(amount);
      
      // Buat notifikasi
      const notification = {
        type: 'billing',
        subType: 'new_invoice',
        title: `Faktur Baru Dibuat: ${invoiceNumber}`,
        message: `Faktur ${invoiceNumber} senilai ${formattedAmount} untuk ${customerName} telah dibuat dengan jatuh tempo ${dueDate.toLocaleDateString('id-ID')}`,
        url: `/billing/invoices/${invoiceId}`,
        priority: 'low',
        icon: 'file-text',
        relatedEntityId: invoiceId,
        relatedEntityType: 'invoice',
        recipientId
      };
      
      // Kirim notifikasi melalui API
      const response = await axios.post('/api/notifications', notification);
      
      return response.data;
    } catch (error) {
      console.error('Error sending new invoice notification:', error);
      throw error;
    }
  }
  
  /**
   * Mengirim notifikasi untuk invoice yang jatuh tempo
   */
  static async sendOverdueInvoiceNotification(
    invoiceId: string,
    invoiceNumber: string,
    amount: number,
    dueDate: Date,
    daysOverdue: number,
    recipientId?: string
  ) {
    try {
      // Format jumlah dalam Rupiah
      const formattedAmount = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(amount);
      
      // Buat notifikasi
      const notification = {
        type: 'billing',
        subType: 'invoice_overdue',
        title: `Faktur ${invoiceNumber} Telah Jatuh Tempo`,
        message: `Faktur ${invoiceNumber} senilai ${formattedAmount} telah jatuh tempo sejak ${daysOverdue} hari yang lalu (${dueDate.toLocaleDateString('id-ID')})`,
        url: `/billing/invoices/${invoiceId}`,
        priority: 'high',
        actionRequired: true,
        icon: 'alert-circle',
        relatedEntityId: invoiceId,
        relatedEntityType: 'invoice',
        recipientId
      };
      
      // Kirim notifikasi melalui API
      const response = await axios.post('/api/notifications', notification);
      
      // Informasikan juga ke finance untuk penagihan
      await axios.post('/api/finance/alerts', {
        type: 'invoice_overdue',
        invoiceId,
        invoiceNumber,
        amount,
        dueDate: dueDate.toISOString(),
        daysOverdue
      });
      
      return response.data;
    } catch (error) {
      console.error('Error sending overdue invoice notification:', error);
      throw error;
    }
  }
}

/**
 * Hook React untuk menggunakan BillingNotificationService
 * Perhatikan dependensi pada useNotifications untuk integrasi sistem notifikasi
 */
export function useBillingNotifications() {
  const { data: session } = useSession();
  const { addNotification } = useNotifications();
  
  // Menambahkan notifikasi billing ke sistem notifikasi
  const sendInvoiceDueNotification = async (
    invoiceId: string, 
    invoiceNumber: string, 
    amount: number, 
    dueDate: Date
  ) => {
    try {
      // Gunakan addNotification untuk optimistic update UI
      const newNotification = {
        type: 'billing' as const,
        subType: 'invoice_due',
        title: `Faktur ${invoiceNumber} Akan Jatuh Tempo`,
        message: `Faktur ${invoiceNumber} akan jatuh tempo dalam beberapa hari`,
        priority: 'medium' as const,
        icon: 'file-text',
        url: `/billing/invoices/${invoiceId}`,
      };
      
      addNotification(newNotification);
      
      // Kirim ke server secara asinkron
      await BillingNotificationService.sendInvoiceDueNotification(
        invoiceId, 
        invoiceNumber, 
        amount, 
        dueDate
      );
    } catch (error) {
      console.error('Error in sendInvoiceDueNotification:', error);
    }
  };
  
  const sendPaymentReceivedNotification = async (
    paymentId: string,
    invoiceId: string,
    invoiceNumber: string,
    amount: number
  ) => {
    try {
      // Format jumlah dalam Rupiah
      const formattedAmount = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(amount);
      
      // Gunakan addNotification untuk optimistic update UI
      const newNotification = {
        type: 'billing' as const,
        subType: 'payment_received',
        title: `Pembayaran Diterima: ${invoiceNumber}`,
        message: `Pembayaran senilai ${formattedAmount} untuk faktur ${invoiceNumber} telah diterima`,
        priority: 'medium' as const,
        icon: 'credit-card',
        url: `/billing/payments/${paymentId}`,
      };
      
      addNotification(newNotification);
      
      // Kirim ke server secara asinkron
      await BillingNotificationService.sendPaymentReceivedNotification(
        paymentId,
        invoiceId,
        invoiceNumber,
        amount
      );
    } catch (error) {
      console.error('Error in sendPaymentReceivedNotification:', error);
    }
  };
  
  return {
    sendInvoiceDueNotification,
    sendPaymentReceivedNotification
  };
}

export default BillingNotificationService;
