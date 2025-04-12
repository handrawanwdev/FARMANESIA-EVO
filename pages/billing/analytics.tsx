import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

export default function BillingAnalyticsRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/billing?tab=analytics&from=settings');
  }, [router]);

  return (
    <>
      <Head>
        <title>Redirecting to Billing Analytics...</title>
      </Head>
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-700 font-medium">Redirecting to Billing Analytics...</p>
        </div>
      </div>
    </>
  );
}
