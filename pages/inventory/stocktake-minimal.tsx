import React from 'react';
import Head from 'next/head';
import { NextPage } from 'next';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FaExchangeAlt } from 'react-icons/fa';

// Import InventoryLayout dynamically to fix SSR issues
const InventoryLayout = dynamic(
  () => import('@/components/layouts/inventory-layout'),
  { ssr: false }
);

const StocktakePageMinimal: NextPage = () => {
  const router = useRouter();
  const stocktakeId = "SO-2025-04-001"; // Example stocktake ID
  
  return (
    <InventoryLayout>
      <Head>
        <title>Stock Opname | Farmanesia</title>
      </Head>
      
      <div className="max-w-7xl mx-auto">
        <Card className="mb-4">
          <CardHeader className="bg-gradient-to-r from-orange-500/10 to-amber-500/10">
            <CardTitle>Stock Opname</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <p className="mb-4">
              Contoh halaman minimalis untuk mengatasi error build. Fitur lengkap akan dikembalikan setelah error teratasi.
            </p>
            
            <div className="mt-4">
              <Button
                className="bg-gradient-to-r from-orange-400 to-amber-500 text-white hover:from-orange-500 hover:to-amber-600"
                onClick={() => router.push(`/inventory/adjustment?source=stocktake&id=${stocktakeId}`)}
              >
                <FaExchangeAlt className="mr-2 h-4 w-4" />
                Buat Penyesuaian Stok
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </InventoryLayout>
  );
};

export default StocktakePageMinimal;
