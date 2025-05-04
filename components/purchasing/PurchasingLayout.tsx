import React, { ReactNode } from 'react';
import Head from 'next/head';
import PurchasingNavigation from './PurchasingNavigation';

interface PurchasingLayoutProps {
  children: ReactNode;
  title?: string;
  hideNavigation?: boolean;
}

const PurchasingLayout: React.FC<PurchasingLayoutProps> = ({
  children,
  title = 'Purchasing Module',
  hideNavigation = false
}) => {
  return (
    <>
      <Head>
        <title>{title} | FARMANESIA-EVO</title>
      </Head>
      <div className="px-4 py-6 max-w-7xl mx-auto">
        {!hideNavigation && <PurchasingNavigation />}
        <div className="bg-white border border-red-100 rounded-lg shadow-sm p-6">
          {children}
        </div>
      </div>
    </>
  );
};

export default PurchasingLayout;
