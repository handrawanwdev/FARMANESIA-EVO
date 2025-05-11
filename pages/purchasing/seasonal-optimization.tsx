import React from 'react';
import { SeasonalOptimization } from '@/modules/purchasing/components/seasonal-optimization';
import { PurchasingNavigation } from '@/modules/purchasing/components/purchasing-navigation';
import Layout from '@/components/Layout';

export default function SeasonalOptimizationPage() {
  return (
    <Layout>
      <div className="container mx-auto py-6">
        <PurchasingNavigation />
        <SeasonalOptimization />
      </div>
    </Layout>
  );
}
