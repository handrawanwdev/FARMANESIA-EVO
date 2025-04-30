import React, { useState, useEffect } from 'react';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { HorizontalNavigation } from '@/components/navigations/horizontal-navigation';
import { ReturnHistoryPage } from './return-history';
import { CreateReturnPage } from './create-return';

// Import kedua service (lama dan baru) untuk transisi bertahap
import returnHistoryService from '../../modules/inventory/services/return-history-service';
import microserviceReturnService from '../../modules/inventory/services/microservice-return-service';

// Toggle untuk menggunakan microservice
const USE_MICROSERVICE = process.env.NEXT_PUBLIC_USE_MICROSERVICE === 'true';

// Komponen utama untuk halaman retur
const ReturnPage = () => {
  // State untuk menyimpan active tab
  const [activeTab, setActiveTab] = useState(0);

  // Gunakan service berdasarkan konfigurasi
  const activeService = USE_MICROSERVICE ? microserviceReturnService : returnHistoryService;

  // Tentukan tab yang aktif berdasarkan URL
  useEffect(() => {
    const hash = window.location.hash;
    if (hash === '#history') {
      setActiveTab(1);
    } else {
      setActiveTab(0);
    }
  }, []);

  // Handler saat tab berubah
  const handleTabChange = (index) => {
    setActiveTab(index);
    if (index === 0) {
      window.history.pushState(null, '', '#create');
    } else {
      window.history.pushState(null, '', '#history');
    }
  };

  return (
    <DashboardLayout title="Retur Barang" activePage="return">
      <div className="bg-white shadow-md rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Retur Barang</h1>
          {activeTab === 1 && (
            <Link href="/inventory/return" className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded">
              Buat Retur Baru
            </Link>
          )}
        </div>

        <HorizontalNavigation
          items={[
            { name: 'Dashboard', href: '/dashboard' },
            { name: 'Inventori', href: '/inventory' },
            { name: 'Penerimaan Barang', href: '/inventory/receive' },
            { name: 'Retur Barang', href: '/inventory/return', active: true },
            { name: 'Penyesuaian', href: '/inventory/adjustment' },
          ]}
        />

        <div className="mt-6">
          <Tabs selectedIndex={activeTab} onSelect={handleTabChange}>
            <TabList className="flex border-b">
              <Tab className="py-2 px-4 font-semibold cursor-pointer focus:outline-none">
                Buat Retur Baru
              </Tab>
              <Tab className="py-2 px-4 font-semibold cursor-pointer focus:outline-none">
                Riwayat Retur
              </Tab>
            </TabList>

            <TabPanel>
              <div className="mt-4">
                <CreateReturnPage service={activeService} />
              </div>
            </TabPanel>

            <TabPanel>
              <div className="mt-4">
                <ReturnHistoryPage service={activeService} />
              </div>
            </TabPanel>
          </Tabs>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReturnPage;
