import React, { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { NewPurchaseOrder } from './components/new-purchase-order'
import { OrderHistory } from './components/order-history'
import { SupplierAnalysis } from './components/supplier-analysis'
import { FixedPurchasingDashboard } from './components/fixed/fixed-purchasing-dashboard'
import { EnhancedPurchasingDashboard } from './components/fixed/enhanced-dashboard'
import { AlignedPurchasingDashboard } from './components/fixed/aligned-dashboard'

export default function ModulePurchasing() {
  const [activeTab, setActiveTab] = useState<string>("dashboard")
  
  // Handle tab change
  const handleTabChange = (value: string) => {
    setActiveTab(value)
  }

  return (
    <div className="space-y-8">
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-gradient-to-br from-orange-500/10 to-amber-500/5 blur-xl"></div>
        <div className="absolute top-1/3 -left-40 w-80 h-80 rounded-full bg-gradient-to-tr from-amber-500/10 to-orange-500/5 blur-xl"></div>
        <div className="absolute -bottom-40 right-1/4 w-96 h-96 rounded-full bg-gradient-to-tl from-amber-500/5 to-orange-500/10 blur-xl"></div>
      </div>
        {/* Main content with tabs */}
        <Tabs defaultValue="dashboard" value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="new" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              Pemesanan Baru
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              Riwayat Pesanan
            </TabsTrigger>
            <TabsTrigger value="analysis" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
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
  )
}
