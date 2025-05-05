import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/router';
import { AlertTriangle, ArrowRight, CreditCard, CalendarDays } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import axios from 'axios';
import { useNotifications } from '@/services/NotificationService';

interface BillingDueItem {
  id: string;
  invoiceNumber: string;
  dueDate: string;
  amount: number;
  status: string;
  daysRemaining: number;
}

export function BillingReminder() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [dueBillings, setDueBillings] = useState<BillingDueItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { addNotification } = useNotifications();

  // Format mata uang
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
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

  // Ambil data billing yang akan jatuh tempo
  useEffect(() => {
    const fetchDueBillings = async () => {
      setLoading(true);
      try {
        const response = await axios.get('/api/billing/billing-sequelize?resource=dueInvoices');
        
        if (response.data.success) {
          setDueBillings(response.data.data || []);
          
          // Tambahkan notifikasi untuk faktur yang akan jatuh tempo dalam 3 hari
          const criticalInvoices = response.data.data.filter((invoice: BillingDueItem) => 
            invoice.daysRemaining <= 3 && invoice.daysRemaining > 0
          );
          
          criticalInvoices.forEach((invoice: BillingDueItem) => {
            addNotification({
              type: 'billing',
              subType: 'invoice_due',
              title: 'Faktur Akan Jatuh Tempo',
              message: `Faktur ${invoice.invoiceNumber} sebesar ${formatCurrency(invoice.amount)} akan jatuh tempo dalam ${invoice.daysRemaining} hari.`,
              priority: 'high',
              url: '/billing?tab=invoice'
            });
          });
          
        } else {
          setDueBillings([]);
        }
      } catch (error) {
        console.error('Error fetching billing data:', error);
        setError('Gagal memuat data billing');
        
        // Fallback data
        setDueBillings([
          {
            id: 'mock1',
            invoiceNumber: 'INV-2025-001',
            dueDate: '2025-05-10T00:00:00Z',
            amount: 2500000,
            status: 'pending',
            daysRemaining: 5
          },
          {
            id: 'mock2',
            invoiceNumber: 'INV-2025-002',
            dueDate: '2025-05-15T00:00:00Z',
            amount: 1750000,
            status: 'pending',
            daysRemaining: 10
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchDueBillings();
  }, []);

  // Jika tidak ada faktur yang akan jatuh tempo
  if (dueBillings.length === 0 && !loading && !error) {
    return null;
  }

  return (
    <Card className="border-red-100 shadow-sm">
      <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50 pb-4">
        <CardTitle className="text-gray-800 flex items-center gap-2 text-lg">
          <CreditCard className="h-5 w-5 text-red-600" />
          Pengingat Faktur
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-5">
        {loading ? (
          <div className="flex justify-center py-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto mb-2" />
            <p className="text-gray-600">{error}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {dueBillings.map((item) => (
              <div 
                key={item.id}
                className={`p-3 border rounded-md flex justify-between items-center
                  ${item.daysRemaining <= 3 ? 'bg-red-50 border-red-200' : 
                    item.daysRemaining <= 7 ? 'bg-amber-50 border-amber-200' : 
                    'bg-blue-50 border-blue-200'}`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Badge 
                      className={
                        item.daysRemaining <= 3 ? 'bg-red-100 text-red-800 hover:bg-red-200' : 
                        item.daysRemaining <= 7 ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 
                        'bg-blue-100 text-blue-800 hover:bg-blue-200'
                      }
                    >
                      {item.invoiceNumber}
                    </Badge>
                    <span className="text-xs font-medium">
                      {item.daysRemaining <= 0 
                        ? 'Jatuh tempo hari ini!' 
                        : `${item.daysRemaining} hari lagi`}
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <div className="text-sm font-medium">{formatCurrency(item.amount)}</div>
                    <div className="text-xs text-gray-500 flex items-center">
                      <CalendarDays className="h-3 w-3 mr-1" /> 
                      {formatDate(item.dueDate)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="bg-gray-50 py-3 flex justify-end">
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={() => router.push('/billing?tab=invoice')}
        >
          Lihat Semua <ArrowRight className="h-3 w-3 ml-1" />
        </Button>
      </CardFooter>
    </Card>
  );
}
