import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SubscriptionSummary } from '../services/billing-finance';
import BillingFinanceService from '../services/billing-finance';
import { ArrowRight, AlertTriangle, CheckCircle, CreditCard, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

export function BillingDashboardWidget() {
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await BillingFinanceService.getSubscriptionSummary();
        setSubscriptionData(data);
      } catch (err) {
        console.error('Error fetching subscription data:', err);
        setError('Gagal memuat data langganan');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Format mata uang
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Render badge status langganan
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
            <CheckCircle className="h-3 w-3 mr-1" /> Aktif
          </Badge>
        );
      case 'canceled':
        return (
          <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200">
            <AlertTriangle className="h-3 w-3 mr-1" /> Dibatalkan
          </Badge>
        );
      case 'past_due':
      case 'unpaid':
        return (
          <Badge className="bg-red-100 text-red-800 hover:bg-red-200">
            <AlertTriangle className="h-3 w-3 mr-1" /> Menunggak
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">
            {status}
          </Badge>
        );
    }
  };

  return (
    <Card className="border-red-100 shadow-sm">
      <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50 pb-4">
        <CardTitle className="text-gray-800 flex items-center gap-2 text-lg">
          <CreditCard className="h-5 w-5 text-red-600" />
          Status Langganan
        </CardTitle>
        <CardDescription>
          Ringkasan langganan dan faktur
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <p className="text-red-600 mb-2">{error}</p>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.location.reload()}
            >
              Coba Lagi
            </Button>
          </div>
        ) : subscriptionData ? (
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">Paket Langganan</p>
                <p className="text-lg font-semibold">{subscriptionData.planName}</p>
              </div>
              <div>
                {renderStatusBadge(subscriptionData.status)}
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div>
                <p className="text-sm text-gray-500">Biaya Bulanan</p>
                <p className="font-medium text-red-600">{formatCurrency(subscriptionData.amount)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Tagihan Selanjutnya</p>
                <p className="font-medium flex items-center">
                  <Calendar className="h-3 w-3 mr-1 text-gray-400" />
                  {subscriptionData.nextBillingDate}
                </p>
              </div>
            </div>
            
            {subscriptionData.unpaidInvoices > 0 && (
              <div className="bg-amber-50 p-3 rounded-md border border-amber-200">
                <div className="flex items-center text-amber-800">
                  <AlertTriangle className="h-4 w-4 mr-2 text-amber-600" />
                  <p className="text-sm">
                    Anda memiliki {subscriptionData.unpaidInvoices} faktur yang belum dibayar
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-gray-500">Tidak ada data langganan</p>
            <Link href="/billing" passHref>
              <Button variant="link" className="text-red-600 hover:text-red-700 p-0 mt-2">
                Aktifkan Langganan
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
      <CardFooter className="bg-gray-50 flex justify-between items-center pt-3 pb-3">
        <p className="text-xs text-gray-500">Update data otomatis setiap hari</p>
        <Link href="/billing" passHref>
          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
            Kelola Langganan <ArrowRight className="h-3 w-3 ml-1" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
