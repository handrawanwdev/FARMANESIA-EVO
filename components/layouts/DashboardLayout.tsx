import React from 'react';
import Layout from '../Layout';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  return (
    <Layout>
      <div className="p-6 space-y-6">
        {children}
      </div>
    </Layout>
  );
};

export { DashboardLayout };
