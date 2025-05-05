import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import BillingLayout from './components/BillingLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SubscriptionManagement } from './components/subscription-management';
import { InvoiceManagement } from './components/invoice-management';
import { PaymentMethods } from './components/payment-methods';
import { UsageAnalytics } from './components/usage-analytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FaCreditCard, FaFileInvoice, FaHistory, FaChartLine, FaCog, FaBell } from 'react-icons/fa';
import { CreditCard, AlertTriangle, Bell, ShieldAlert } from 'lucide-react';
import { BillingNotifications } from './components/billing-notifications';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'react-hot-toast';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { RoleProtected } from './components/RoleProtected';

export default function ModuleBilling() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("subscription");
  const { data: session } = useSession();

  // Check for tab in URL query parameters
  useEffect(() => {
    const { tab } = router.query;
    if (tab && typeof tab === 'string') {
      const validTabs = ['subscription', 'invoice', 'payment-methods', 'notifications', 'analytics'];
      if (validTabs.includes(tab)) {
        setActiveTab(tab);
      }
    }
  }, [router.query]);

  // Handle tab change
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    
    // Update URL without refresh to maintain state across navigation
    const newQuery = { ...router.query, tab: value };
    router.push(
      {
        pathname: router.pathname,
        query: newQuery,
      },
      undefined,
      { shallow: true }
    );
  };

  // Tab data untuk konsistensi
  const tabsData = [
    {
      id: 'subscription',
      label: 'Subscription',
      icon: <CreditCard className="mr-2 h-4 w-4" />,
      component: <SubscriptionManagement />
    },
    {
      id: 'invoice',
      label: 'Faktur',
      icon: <FaFileInvoice className="mr-2 h-4 w-4" />,
      component: <InvoiceManagement />
    },
    {
      id: 'payment-methods',
      label: 'Metode Pembayaran',
      icon: <FaCreditCard className="mr-2 h-4 w-4" />,
      component: <PaymentMethods />
    },
    {
      id: 'notifications',
      label: 'Notifikasi',
      icon: <Bell className="mr-2 h-4 w-4" />,
      component: <BillingNotifications />
    },
    {
      id: 'analytics',
      label: 'Analisis Penggunaan',
      icon: <FaChartLine className="mr-2 h-4 w-4" />,
      component: <UsageAnalytics />
    }
  ];

  return (
    <RoleProtected requiredPermissions={['billing.view']} fallback={
      <div className="container mx-auto py-8 px-4">
        <Card className="border-red-100 shadow-md">
          <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
            <CardTitle className="flex items-center text-2xl text-gray-800">
              <ShieldAlert className="w-6 h-6 mr-2 text-red-600" />
              Akses Terbatas
            </CardTitle>
            <CardDescription>
              Modul billing dan langganan memerlukan izin khusus
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8 text-center">
            <div className="my-6 flex flex-col items-center">
              <div className="rounded-full bg-red-100 p-4 mb-4">
                <FaCreditCard className="text-red-600 w-12 h-12" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Anda Tidak Memiliki Akses</h3>
              <p className="text-gray-600 mb-6 max-w-md">
                Modul billing hanya tersedia untuk Admin dan Manajer. Silakan hubungi administrator untuk mendapatkan akses.
              </p>
              <div className="flex gap-3">
                <Button 
                  onClick={() => router.push('/')}
                  variant="outline"
                  className="border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  Kembali ke Dashboard
                </Button>
                <Button 
                  onClick={() => router.push('/settings/roles')}
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                >
                  Pengaturan Peran
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    }>
      <BillingLayout>
        <div className="mb-6">
          <Card className="border-red-100 shadow-md">
            <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
              <CardTitle className="text-gray-800">Billing & Subscription</CardTitle>
              <CardDescription>
                Kelola langganan, lihat faktur, dan atur metode pembayaran Anda
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="grid w-full grid-cols-5 mb-8">
                  {tabsData.map(tab => (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="flex items-center justify-center data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                    >
                      {tab.icon}
                      <span className="hidden md:inline">{tab.label}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>
                
                {tabsData.map(tab => (
                  <TabsContent key={tab.id} value={tab.id} className="mt-0">
                    {tab.component}
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </BillingLayout>
    </RoleProtected>
  );
}
