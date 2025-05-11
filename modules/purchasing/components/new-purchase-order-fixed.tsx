import React, { useState, useEffect } from 'react'
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle 
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/use-toast'
import { Badge } from '@/components/ui/badge'
import { FaShoppingCart, FaBoxes, FaFileInvoiceDollar } from 'react-icons/fa'

// Komponen dasar NewPurchaseOrderFixed untuk menggantikan komponen yang rusak
export function NewPurchaseOrderFixed() {
  const { toast } = useToast();
  
  return (
    <div className="space-y-6">
      {/* Header with title and badge */}
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <div className="flex items-center justify-center h-12 w-12 rounded-lg mr-3 bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-sm">
            <FaShoppingCart className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Pemesanan Produk Baru
            </h2>
            <p className="text-gray-500 mt-0.5">
              Buat pesanan pembelian baru ke supplier
            </p>
          </div>
        </div>
        <Badge className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-3 py-1.5 text-xs font-medium">
          New Order
        </Badge>
      </div>

      {/* Two-column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column - Purchase Order Form */}
        <div className="lg:col-span-7">
          <Card className="border-red-100 shadow-sm overflow-hidden">
            {/* Card header gradient line */}
            <div className="h-1.5 w-full bg-gradient-to-r from-red-600 to-orange-500"></div>
            
            <CardHeader className="border-b border-red-100 pb-4">
              <CardTitle className="text-lg flex items-center">
                <FaFileInvoiceDollar className="mr-2 h-5 w-5 text-red-600" />
                Form Pemesanan
              </CardTitle>
              <CardDescription>
                Isi informasi detail pesanan
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Supplier</label>
                  <Input placeholder="Pilih supplier" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Nomor PO</label>
                  <Input placeholder="PO-YYYYMMDD-XXX" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Tanggal Pengiriman</label>
                  <Input placeholder="Pilih tanggal" />
                </div>
                
                <div className="pt-4">
                  <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                    Proses PO
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Right Column - Product Catalog */}
        <div className="lg:col-span-5">
          <Card className="border-red-100 shadow-sm overflow-hidden">
            {/* Card header gradient line */}
            <div className="h-1.5 w-full bg-gradient-to-r from-red-600 to-orange-500"></div>
            
            <CardHeader className="border-b border-red-100 pb-4">
              <CardTitle className="text-lg flex items-center">
                <FaBoxes className="mr-2 h-5 w-5 text-red-600" />
                Katalog Produk
              </CardTitle>
              <CardDescription>
                Pilih produk untuk ditambahkan ke pesanan
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-4">
              <div className="space-y-4">
                <div>
                  <Input placeholder="Cari produk..." />
                </div>
                <div className="border rounded-md p-4 text-center">
                  <p className="text-gray-500">Katalog produk akan ditampilkan di sini</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
