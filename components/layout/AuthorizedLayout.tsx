import React, { ReactNode } from 'react';
import { Layout } from '@/components/Layout';

interface AuthorizedLayoutProps {
  children: ReactNode;
}

const AuthorizedLayout: React.FC<AuthorizedLayoutProps> = ({ children }) => {
  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        {children}
      </div>
    </Layout>
  );
};

export default AuthorizedLayout;
