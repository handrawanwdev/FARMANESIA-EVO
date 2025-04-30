import React, { ReactNode } from 'react';
import DashboardLayout from '@/components/layouts/dashboard-layout';
import InventorySidebar from '@/modules/inventory/components/InventorySidebar';
import InventoryBreadcrumb from '@/modules/inventory/components/InventoryBreadcrumb';

interface ReceivePageLayoutProps {
  children: ReactNode;
}

/**
 * Layout component for the Inventory Receive page
 * Adds sidebar and breadcrumb navigation while keeping existing page content
 */
const ReceivePageLayout: React.FC<ReceivePageLayoutProps> = ({ children }) => {
  return (
    <DashboardLayout>
      <div className="flex">
        {/* Sidebar */}
        <div className="w-16 h-screen fixed left-0 top-0 border-r bg-white">
          <InventorySidebar />
        </div>
        
        <div className="ml-16 flex-1">
          <div className="container mx-auto py-6">
            {/* Breadcrumb */}
            <InventoryBreadcrumb />
            
            <div className="mt-6">
              {children}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReceivePageLayout;
