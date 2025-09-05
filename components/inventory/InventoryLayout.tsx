import React, { ReactNode } from 'react';
import { Layout } from '@/components/Layout';

interface InventoryLayoutProps {
  children: ReactNode;
}

const InventoryLayout: React.FC<InventoryLayoutProps> = ({ children }) => {
  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </div>
      </div>
    </Layout>
  );
};

export default InventoryLayout;
