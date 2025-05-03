import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { toast } from 'react-hot-toast';
import { Tab } from '@headlessui/react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/tabs';
import AdminLayout from '../../components/layouts/AdminLayout';
import { Separator } from '../../components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import billingService from '../../services/billingService';
import SubscriptionTab from '../../modules/billing/SubscriptionTab';
import PaymentHistoryTab from '../../modules/billing/PaymentHistoryTab';
import BillingInfoTab from '../../modules/billing/BillingInfoTab';

const BillingPage = () => {
  const router = useRouter();
  const { tab = 'subscription' } = router.query;
  const [activeTab, setActiveTab] = useState(tab);
  const [loading, setLoading] = useState(true);
  const [tenantData, setTenantData] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [billingInfo, setBillingInfo] = useState(null);
  const [billingHistory, setBillingHistory] = useState([]);

  useEffect(() => {
    if (router.isReady) {
      setActiveTab(router.query.tab || 'subscription');
    }
  }, [router.isReady, router.query.tab]);

  useEffect(() => {
    const fetchTenantInfo = async () => {
      try {
        const response = await fetch('/api/tenant-info');
        const data = await response.json();
        setTenantData(data);
        
        if (data.tenant) {
          loadSubscriptionData(data.tenant.id);
        }
      } catch (error) {
        console.error('Error fetching tenant info:', error);
        toast.error('Failed to load tenant information');
      }
    };

    fetchTenantInfo();
  }, []);

  const loadSubscriptionData = async (tenantId) => {
    setLoading(true);
    try {
      // Load subscription data
      const subscriptionResponse = await billingService.getTenantSubscription(tenantId);
      setSubscription(subscriptionResponse.data);

      // Load billing info
      const billingInfoResponse = await billingService.getBillingInfo(tenantId);
      setBillingInfo(billingInfoResponse.data);

      // Load billing history
      const billingHistoryResponse = await billingService.getBillingHistory(tenantId);
      setBillingHistory(billingHistoryResponse.data || []);
    } catch (error) {
      console.error('Error loading subscription data:', error);
      toast.error('Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (value) => {
    setActiveTab(value);
    router.push(`/billing?tab=${value}`, undefined, { shallow: true });
  };

  if (!tenantData) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Head>
        <title>Billing & Subscription - FARMANESIA</title>
      </Head>

      <div className="container mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold text-gray-900">Billing & Subscription</h1>
        <p className="text-gray-500 mt-2">Manage your subscription plan and billing information</p>
        
        <Separator className="my-6" />

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid grid-cols-3 mb-8">
            <TabsTrigger 
              value="subscription" 
              className={`${activeTab === 'subscription' ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white' : 'bg-gray-100 text-gray-700'} py-3 rounded-md`}
            >
              Subscription
            </TabsTrigger>
            <TabsTrigger 
              value="payment-history" 
              className={`${activeTab === 'payment-history' ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white' : 'bg-gray-100 text-gray-700'} py-3 rounded-md`}
            >
              Payment History
            </TabsTrigger>
            <TabsTrigger 
              value="billing-info" 
              className={`${activeTab === 'billing-info' ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white' : 'bg-gray-100 text-gray-700'} py-3 rounded-md`}
            >
              Billing Information
            </TabsTrigger>
          </TabsList>

          <TabsContent value="subscription" className="mt-6">
            <SubscriptionTab 
              subscription={subscription} 
              tenantId={tenantData.tenant?.id}
              onUpdate={() => loadSubscriptionData(tenantData.tenant?.id)}
              loading={loading}
            />
          </TabsContent>

          <TabsContent value="payment-history" className="mt-6">
            <PaymentHistoryTab 
              billingHistory={billingHistory} 
              loading={loading}
            />
          </TabsContent>

          <TabsContent value="billing-info" className="mt-6">
            <BillingInfoTab 
              billingInfo={billingInfo} 
              tenantId={tenantData.tenant?.id}
              onUpdate={() => loadSubscriptionData(tenantData.tenant?.id)}
              loading={loading}
            />
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default BillingPage;
