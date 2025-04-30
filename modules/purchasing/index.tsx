import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PurchasingDashboard from './components/PurchasingDashboard';
import OrderHistory from './components/order-history';
import NewPurchaseOrder from './components/new-purchase-order';
import DefectaList from './components/defecta-list';
import SupplierAnalysis from './components/supplier-analysis';
import PurchasingPageLayout from './components/PurchasingPageLayout';

export default function PurchasingModule() {
  return (
    <PurchasingPageLayout>
      <div className="space-y-4 p-4 md:p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold text-red-700">Modul Purchasing</h2>
            <p className="text-gray-600">Kelola pesanan dan penerimaan barang dengan supplier</p>
          </div>
        </div>

        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="bg-white border border-red-100 shadow-sm rounded-lg p-1 mb-4">
            <TabsTrigger 
              value="dashboard"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white hover:bg-red-50 hover:text-red-600 rounded-md"
            >
              Dashboard
            </TabsTrigger>
            <TabsTrigger 
              value="new-po"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white hover:bg-red-50 hover:text-red-600 rounded-md"
            >
              Buat PO
            </TabsTrigger>
            <TabsTrigger 
              value="history"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white hover:bg-red-50 hover:text-red-600 rounded-md"
            >
              Riwayat PO
            </TabsTrigger>
            <TabsTrigger 
              value="defecta"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white hover:bg-red-50 hover:text-red-600 rounded-md"
            >
              Defecta
            </TabsTrigger>
            <TabsTrigger 
              value="suppliers"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white hover:bg-red-50 hover:text-red-600 rounded-md"
            >
              Analisis Supplier
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="bg-white border border-red-100 rounded-lg shadow-sm p-6">
            <PurchasingDashboard />
          </TabsContent>
          
          <TabsContent value="new-po" className="bg-white border border-red-100 rounded-lg shadow-sm p-6">
            <NewPurchaseOrder />
          </TabsContent>
          
          <TabsContent value="history" className="bg-white border border-red-100 rounded-lg shadow-sm p-6">
            <OrderHistory />
          </TabsContent>
          
          <TabsContent value="defecta" className="bg-white border border-red-100 rounded-lg shadow-sm p-6">
            <DefectaList />
          </TabsContent>
          
          <TabsContent value="suppliers" className="bg-white border border-red-100 rounded-lg shadow-sm p-6">
            <SupplierAnalysis />
          </TabsContent>
        </Tabs>
      </div>
    </PurchasingPageLayout>
  );
}
