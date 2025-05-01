import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { ReturnHistoryPage } from './return-history';
import { CreateReturnPage } from './create-return';

// Import kedua service (lama dan baru) untuk transisi bertahap
import returnHistoryService from '../../modules/inventory/services/return-history-service';
import microserviceReturnService from '../../modules/inventory/services/microservice-return-service';

// Toggle untuk menggunakan microservice
const USE_MICROSERVICE = process.env.NEXT_PUBLIC_USE_MICROSERVICE === 'true';

// Simple horizontal navigation component
const HorizontalNavigation = ({ items }: { items: {href: string, label: string}[] }) => {
  return (
    <div className="flex space-x-4 border-b mb-4">
      {items.map((item, index) => (
        <Link 
          key={index} 
          href={item.href} 
          className="px-4 py-2 hover:text-red-600 hover:border-b-2 hover:border-red-600"
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
};

// Komponen utama untuk halaman retur
const ReturnPage = () => {
  // State untuk menyimpan active tab
  const [activeTab, setActiveTab] = useState("history");

  // State untuk data
  const [returnData, setReturnData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Service yang digunakan (berdasarkan toggle)
  const service = USE_MICROSERVICE ? microserviceReturnService : returnHistoryService;

  // Load data saat komponen dimount
  useEffect(() => {
    loadReturnData();
  }, []);

  // Fungsi untuk mengambil data retur
  const loadReturnData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await service.getReturns();
      setReturnData(data);
    } catch (err) {
      console.error('Error loading return data:', err);
      setError('Gagal memuat data retur');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout title="Retur Barang" activePage="return">
      <div className="container mx-auto p-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Retur</h1>
          <p className="text-gray-600">Kelola proses pengembalian barang ke supplier</p>
        </div>

        <HorizontalNavigation
          items={[
            { href: '/dashboard', label: 'Dashboard' },
            { href: '/inventory', label: 'Inventori' },
            { href: '/inventory/receive', label: 'Penerimaan Barang' },
            { href: '/inventory/return', label: 'Retur Barang' },
            { href: '/inventory/adjustment', label: 'Penyesuaian' },
          ]}
        />

        <div className="bg-white rounded-lg shadow-sm p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="history">Riwayat Retur</TabsTrigger>
              <TabsTrigger value="create">Buat Retur Baru</TabsTrigger>
            </TabsList>

            <TabsContent value="history">
              <ReturnHistoryPage 
                data={returnData} 
                isLoading={isLoading} 
                error={error} 
                onRefresh={loadReturnData} 
                service={service}
              />
            </TabsContent>

            <TabsContent value="create">
              <CreateReturnPage 
                onSuccess={loadReturnData} 
                service={service}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReturnPage;
