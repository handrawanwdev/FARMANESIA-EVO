import React, { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { NewPurchaseOrder } from './components/new-purchase-order'
import { OrderHistory } from './components/order-history'
import { SupplierAnalysis } from './components/supplier-analysis'
import { AlignedPurchasingDashboard } from './components/fixed/aligned-dashboard'
import PurchasingNavigation from '@/components/purchasing/PurchasingNavigation'

export default function ModulePurchasing() {
  const [activeTab, setActiveTab] = useState<string>("dashboard")
  
  // Handle tab change
  const handleTabChange = (value: string) => {
    setActiveTab(value)
  }

  return (
    <div className="space-y-6">
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-gradient-to-br from-red-500/10 to-orange-400/5 blur-xl"></div>
        <div className="absolute top-1/3 -left-40 w-80 h-80 rounded-full bg-gradient-to-tr from-orange-400/10 to-red-500/5 blur-xl"></div>
        <div className="absolute -bottom-40 right-1/4 w-96 h-96 rounded-full bg-gradient-to-tl from-orange-400/5 to-red-500/10 blur-xl"></div>
      </div>

      {/* Navigation Tabs */}
      <PurchasingNavigation />

      {/* Main content with tabs */}
      <div className="bg-white border border-red-100 rounded-lg shadow-sm p-6">
        <Tabs defaultValue="dashboard" value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="new" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Pemesanan Baru
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Riwayat Pesanan
            </TabsTrigger>
            <TabsTrigger value="analysis" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Analisis Supplier
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="mt-6">
            <AlignedPurchasingDashboard />
          </TabsContent>

          {/* New Purchase Order Tab */}
          <TabsContent value="new" className="mt-6">
            <NewPurchaseOrder />
          </TabsContent>

          {/* Order History Tab */}
          <TabsContent value="history" className="mt-6">
            <OrderHistory />
          </TabsContent>

          {/* Supplier Analysis Tab */}
          <TabsContent value="analysis" className="mt-6">
            <SupplierAnalysis />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
