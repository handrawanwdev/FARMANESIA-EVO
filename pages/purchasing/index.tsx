import React from 'react'
import MainLayout from '@/components/layouts/main-layout'
import ModulePurchasing from '@/modules/purchasing/module-purchasing-fixed'
import { Button } from '@/components/ui/button'
import { FaShoppingCart, FaClipboardList, FaFileInvoice, FaNotesMedical } from 'react-icons/fa'

const PurchasingPage = () => {
  return (
    <MainLayout title="Manajemen Pemesanan | FARMAX" description="Manajemen pemesanan dan pembelian produk dari supplier">
      <div className="container mx-auto px-4 py-6 max-w-[1280px]">
        {/* Page Title */}
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Manajemen Pemesanan</h1>
            <p className="text-sm text-gray-500">Kelola pemesanan dan pembelian produk dari supplier</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" className="text-sm h-9 px-4 border-red-200 hover:bg-red-50 text-red-700">
              <FaNotesMedical className="mr-1.5 h-4 w-4" />
              Laporan
            </Button>
            <Button className="text-sm h-9 px-4 bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500 text-white border-none">
              <FaShoppingCart className="mr-1.5 h-4 w-4" />
              Pesanan Baru
            </Button>
          </div>
        </div>
        
        {/* Purchasing Module */}
        <ModulePurchasing />
      </div>
    </MainLayout>
  )
}

export default PurchasingPage
