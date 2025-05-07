import React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import RoleManagement from '../../components/admin/RoleManagement';
import AdminLayout from '../../components/layouts/AdminLayout';
import { NextPage } from 'next';

// Define page with layout
interface PageWithLayoutProps {}

type PageWithLayoutComponent = NextPage<PageWithLayoutProps> & {
  getLayout?: (page: React.ReactElement) => React.ReactNode;
};

const RoleManagementPage: PageWithLayoutComponent = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const loading = status === 'loading';

  // Redirect if not authenticated or not an admin
  React.useEffect(() => {
    if (!loading && (!session || !session.user || session.user.role !== 'ADMIN')) {
      router.push('/auth/signin?callbackUrl=/admins/role-management');
    }
  }, [session, loading, router]);

  if (loading || !session) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>FARMANESIA EVO - Manajemen Role</title>
      </Head>
      <RoleManagement />
    </>
  );
};

RoleManagementPage.getLayout = function getLayout(page: React.ReactElement) {
  return <AdminLayout>{page}</AdminLayout>;
};

export default RoleManagementPage;
