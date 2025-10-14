import React, { useState } from 'react'
import MainLayout from '@/components/layouts/main-layout'
import ModulePurchasingWithRedux from '@/modules/purchasing/module-purchasing-with-redux'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FaShoppingCart, FaClipboardList, FaFileInvoice, FaNotesMedical, FaBoxes, FaTruckLoading, FaChartLine, FaHandshake } from 'react-icons/fa'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useTranslation } from '@/lib/i18n'

const PurchasingPage = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Handler untuk tombol Pesanan Baru
  const handleNewOrderClick = () => {
    // Jika kita berada di halaman modul purchasing, kita bisa langsung mengubah tab
    const purchasingModule = document.getElementById('purchasing-module');
    if (purchasingModule) {
      // Set tab ke 'new-po' jika element ditemukan
      const newOrderTab = document.querySelector('[data-state="new-po"]');
      if (newOrderTab) {
        (newOrderTab as HTMLElement).click();
      }
    } else {
      // Jika tidak, navigasi ke halaman dengan tab yang benar
      router.push('/purchasing?tab=new-po');
    }
  };
  
  // Handler untuk tombol Laporan
  const handleReportClick = () => {
    // Buka modal atau navigasi ke halaman laporan
    router.push('/purchasing/reports');
  };
  
  return (
    <MainLayout title="Manajemen Pemesanan | FARMAX" description="Manajemen pemesanan dan pembelian produk dari supplier">
      <div className="container mx-auto px-4 py-6 max-w-[1280px]">
        {/* Header Card dengan gradient merah-orange */}
        <Card className="mb-6 overflow-hidden bg-gradient-to-r from-red-600 to-orange-500 border-none shadow-lg">
          <div className="absolute right-0 top-0 w-72 h-72 rounded-full bg-gradient-to-br from-orange-300 to-red-400 opacity-20 blur-2xl transform translate-x-16 -translate-y-16"></div>
          <div className="absolute left-0 bottom-0 w-48 h-48 rounded-full bg-gradient-to-tr from-red-400 to-orange-300 opacity-20 blur-xl transform -translate-x-8 translate-y-12"></div>
          
          <CardContent className="p-6 relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center">
                  <FaBoxes className="mr-3 h-7 w-7" />
                  {t('purchasing.orderManagement')}
                </h2>
                <p className="text-red-50 max-w-lg">
                  {t('purchasing.manageOrdersDescription')}
                </p>
                
                <div className="flex flex-wrap gap-3 mt-4">
                  <Badge className="bg-white/20 hover:bg-white/30 text-white py-1.5 flex items-center gap-1.5">
                    <FaTruckLoading className="h-3.5 w-3.5" />
                    Pemesanan Aktif: 5
                  </Badge>
                  <Badge className="bg-white/20 hover:bg-white/30 text-white py-1.5 flex items-center gap-1.5">
                    <FaChartLine className="h-3.5 w-3.5" />
                    Supplier Aktif: 12
                  </Badge>
                  <Badge className="bg-white/20 hover:bg-white/30 text-white py-1.5 flex items-center gap-1.5">
                    <FaHandshake className="h-3.5 w-3.5" />
                    Perlu Persetujuan: 2
                  </Badge>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="bg-red-700/20 text-white border-red-400/30 hover:bg-red-700/30 hover:text-white gap-1"
                  onClick={handleReportClick}
                >
                  <FaNotesMedical className="h-4 w-4" />
                  Laporan
                </Button>
                <Button 
                  size="sm"
                  className="bg-white text-red-600 hover:bg-red-50 gap-1"
                  onClick={handleNewOrderClick}
                >
                  <FaShoppingCart className="h-4 w-4" />
                  Pesanan Baru
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Page Title - Digantikan oleh header card */}
        
        {/* Purchasing Module with Redux Integration */}
        <div id="purchasing-module">
          <ModulePurchasingWithRedux />
        </div>
      </div>
    </MainLayout>
  )
}

export default PurchasingPage
