import React, { useState, useMemo } from "react";
import { NextPage } from "next";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FaUndo, FaBoxOpen } from "react-icons/fa";

const ReturnPage: NextPage = () => {
  const [activeTab, setActiveTab] = useState("create");
  
  // Memoize komponen untuk mengurangi re-rendering
  const createTabContent = useMemo(() => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Form Card */}
      <div className="lg:col-span-1">
        <Card className="border-red-200 shadow-sm hover:shadow-md transition-shadow duration-200">
          <CardHeader className="border-b bg-gradient-to-r from-red-500 to-orange-400 text-white">
            <CardTitle className="flex items-center">
              <FaUndo className="mr-2" /> Form Retur
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <p className="text-gray-500">Form retur barang akan ditampilkan di sini.</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Table Card */}
      <div className="lg:col-span-2">
        <Card className="border-red-200 shadow-sm hover:shadow-md transition-shadow duration-200">
          <CardHeader className="border-b bg-gradient-to-r from-red-500 to-orange-400 text-white">
            <CardTitle className="flex items-center">
              <FaBoxOpen className="mr-2" /> Item Retur
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <p className="text-gray-500">Tabel item retur barang akan ditampilkan di sini.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  ), []);
  
  const historyTabContent = useMemo(() => (
    <Card className="border-red-200 shadow-sm hover:shadow-md transition-shadow duration-200">
      <CardHeader className="border-b bg-gradient-to-r from-red-500 to-orange-400 text-white">
        <CardTitle className="flex items-center">
          <FaUndo className="mr-2" /> Riwayat Retur Barang
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <p className="text-gray-500">Riwayat retur barang akan ditampilkan di sini.</p>
      </CardContent>
    </Card>
  ), []);
  
  return (
    <DashboardLayout>
      <div className="flex flex-col">
        <Breadcrumbs
          items={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "Inventori", href: "/inventory" },
            { title: "Retur Barang", href: "/inventory/return" },
          ]}
          className="p-6 pb-0"
        />
        
        <div className="px-6 pt-2 space-y-4">
          {/* Menu Navigasi Horizontal dengan warna merah-oranye */}
          <div className="flex space-x-1 overflow-x-auto py-2 px-2 scrollbar-hide">
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 576 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M280.37 148.26L96 300.11V464a16 16 0 0 0 16 16l112.06-.29a16 16 0 0 0 15.92-16V368a16 16 0 0 1 16-16h64a16 16 0 0 1 16 16v95.64a16 16 0 0 0 16 16.05L464 480a16 16 0 0 0 16-16V300L295.67 148.26a12.19 12.19 0 0 0-15.3 0zM571.6 251.47L488 182.56V44.05a12 12 0 0 0-12-12h-56a12 12 0 0 0-12 12v72.61L318.47 43a48 48 0 0 0-61 0L4.34 251.47a12 12 0 0 0-1.6 16.9l25.5 31A12 12 0 0 0 45.15 301l235.22-193.74a12.19 12.19 0 0 1 15.3 0L530.9 301a12 12 0 0 0 16.9-1.6l25.5-31a12 12 0 0 0-1.7-16.93z"></path>
                </svg>
              </span>
              <span>Beranda</span>
            </a>
            
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/products">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 640 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M425.7 256c-16.9 0-32.8-9-41.4-23.4L320 126l-64.2 106.6c-8.7 14.5-24.6 23.5-41.5 23.5-4.5 0-9-.6-13.3-1.9L64 215v178c0 14.7 10 27.5 24.2 31l216.2 54.1c10.2 2.5 20.9 2.5 31 0L551.8 424c14.2-3.6 24.2-16.4 24.2-31V215l-137 39.1c-4.3 1.3-8.8 1.9-13.3 1.9zm212.6-112.2L586.8 41c-3.1-6.2-9.8-9.8-16.7-8.9L320 64l91.7 152.1c3.8 6.3 11.4 9.3 18.5 7.3l197.9-56.5c9.9-2.9 14.7-13.9 10.2-23.1zM53.2 41L1.7 143.8c-4.6 9.2.3 20.2 10.1 23l197.9 56.5c7.1 2 14.7-1 18.5-7.3L320 64 69.8 32.1c-6.9-.8-13.5 2.7-16.6 8.9z"></path>
                </svg>
              </span>
              <span>Produk</span>
            </a>
            
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/stocktake">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 384 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M336 64h-80c0-35.3-28.7-64-64-64s-64 28.7-64 64H48C21.5 64 0 85.5 0 112v352c0 26.5 21.5 48 48 48h288c26.5 0 48-21.5 48-48V112c0-26.5-21.5-48-48-48zM96 424c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm0-96c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm0-96c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm96-192c13.3 0 24 10.7 24 24s-10.7 24-24 24-24-10.7-24-24 10.7-24 24-24zm128 368c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16z"></path>
                </svg>
              </span>
              <span>Stock Opname</span>
            </a>
            
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/receive">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 640 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M624 352h-16V243.9c0-12.7-5.1-24.9-14.1-33.9L494 110.1c-9-9-21.2-14.1-33.9-14.1H416V48c0-26.5-21.5-48-48-48H48C21.5 0 0 21.5 0 48v320c0 26.5 21.5 48 48 48h16c0 53 43 96 96 96s96-43 96-96h128c0 53 43 96 96 96s96-43 96-96h48c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zM160 464c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm320 0c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm80-208H416V144h44.1l99.9 99.9V256z"></path>
                </svg>
              </span>
              <span>Penerimaan dan Retur</span>
            </a>
            
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-sm" href="/inventory/return">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M212.333 224.333H12c-6.627 0-12-5.373-12-12V12C0 5.373 5.373 0 12 0h48c6.627 0 12 5.373 12 12v78.112C117.773 39.279 184.26 7.47 258.175 8.007c136.906.994 246.448 111.623 246.157 248.532C504.041 393.258 393.12 504 256.333 504c-64.089 0-122.496-24.313-166.51-64.215-5.099-4.622-5.334-12.554-.467-17.42l33.967-33.967c4.474-4.474 11.662-4.717 16.401-.525C170.76 415.336 211.58 432 256.333 432c97.268 0 176-78.716 176-176 0-97.267-78.716-176-176-176-58.496 0-110.28 28.476-142.274 72.333h98.274c6.627 0 12 5.373 12 12v48c0 6.627-5.373 12-12 12z"></path>
                </svg>
              </span>
              <span>Retur Barang</span>
            </a>
            
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/adjustment">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 168v-16c0-13.255 10.745-24 24-24h360V80c0-21.367 25.899-32.042 40.971-16.971l80 80c9.372 9.373 9.372 24.569 0 33.941l-80 80C409.956 271.982 384 261.456 384 240v-48H24c-13.255 0-24-10.745-24-24zm488 152H128v-48c0-21.314-25.862-32.08-40.971-16.971l-80 80c-9.372 9.373-9.372 24.569 0 33.941l80 80C102.057 463.997 128 453.437 128 432v-48h360c13.255 0 24-10.745 24-24v-16c0-13.255-10.745-24-24-24z"></path>
                </svg>
              </span>
              <span>Penyesuaian</span>
            </a>
          </div>
          
          <h2 className="text-2xl font-semibold text-gray-800 mt-4">
            Retur Barang
          </h2>
          
          {/* Tab Navigation dengan warna merah-oranye */}
          <Tabs defaultValue="create" value={activeTab} onValueChange={setActiveTab} className="w-full mt-4">
            <TabsList className="mb-4 border-b w-full justify-start rounded-none bg-transparent">
              <TabsTrigger 
                value="create" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 data-[state=active]:text-red-600 rounded-none"
              >
                Buat Retur Baru
              </TabsTrigger>
              <TabsTrigger 
                value="history" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 data-[state=active]:text-red-600 rounded-none"
              >
                Riwayat Retur
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="create">
              {createTabContent}
            </TabsContent>
            
            <TabsContent value="history">
              {historyTabContent}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReturnPage;
