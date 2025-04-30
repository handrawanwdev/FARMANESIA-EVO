import React from "react";
import { NextPage } from "next";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { VerticalSidebar } from "@/components/layouts/vertical-sidebar";
import { Breadcrumbs } from "@/components/common/breadcrumbs";

const ReturnPage: NextPage = () => {
  return (
    <DashboardLayout>
      <VerticalSidebar />
      <div className="flex flex-col min-h-screen">
        <Breadcrumbs
          items={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "Inventori", href: "/inventory" },
            { title: "Retur Barang", href: "/inventory/return" },
          ]}
          className="p-6 pb-0"
        />
        
        <div className="px-6 pt-2 space-y-4">
          <div className="flex space-x-1 overflow-x-auto py-2 px-2 scrollbar-hide">
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 576 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M280.37 148.26L96 300.11V464a16 16 0 0 0 16 16l112.06-.29a16 16 0 0 0 15.92-16V368a16 16 0 0 1 16-16h64a16 16 0 0 1 16 16v95.64a16 16 0 0 0 16 16.05L464 480a16 16 0 0 0 16-16V300L295.67 148.26a12.19 12.19 0 0 0-15.3 0zM571.6 251.47L488 182.56V44.05a12 12 0 0 0-12-12h-56a12 12 0 0 0-12 12v72.61L318.47 43a48 48 0 0 0-61 0L4.34 251.47a12 12 0 0 0-1.6 16.9l25.5 31A12 12 0 0 0 45.15 301l235.22-193.74a12.19 12.19 0 0 1 15.3 0L530.9 301a12 12 0 0 0 16.9-1.6l25.5-31a12 12 0 0 0-1.7-16.93z"></path>
                </svg>
              </span>
              <span>Beranda</span>
            </a>
            
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-sm" href="/inventory/return">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M212.333 224.333H12c-6.627 0-12-5.373-12-12V12C0 5.373 5.373 0 12 0h48c6.627 0 12 5.373 12 12v78.112C117.773 39.279 184.26 7.47 258.175 8.007c136.906.994 246.448 111.623 246.157 248.532C504.041 393.258 393.12 504 256.333 504c-64.089 0-122.496-24.313-166.51-64.215-5.099-4.622-5.334-12.554-.467-17.42l33.967-33.967c4.474-4.474 11.662-4.717 16.401-.525C170.76 415.336 211.58 432 256.333 432c97.268 0 176-78.716 176-176 0-97.267-78.716-176-176-176-58.496 0-110.28 28.476-142.274 72.333h98.274c6.627 0 12 5.373 12 12v48c0 6.627-5.373 12-12 12z"></path>
                </svg>
              </span>
              <span>Retur Barang</span>
            </a>
            
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/receive">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 640 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M624 352h-16V243.9c0-12.7-5.1-24.9-14.1-33.9L494 110.1c-9-9-21.2-14.1-33.9-14.1H416V48c0-26.5-21.5-48-48-48H48C21.5 0 0 21.5 0 48v320c0 26.5 21.5 48 48 48h16c0 53 43 96 96 96s96-43 96-96h128c0 53 43 96 96 96s96-43 96-96h48c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zM160 464c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm320 0c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm80-208H416V144h44.1l99.9 99.9V256z"></path>
                </svg>
              </span>
              <span>Penerimaan Barang</span>
            </a>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-800">
            Retur Barang
          </h1>
          
          <p className="text-gray-600">
            Halaman ini menampilkan daftar retur barang. Gunakan skema warna merah-oranye untuk inventaris.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReturnPage;
