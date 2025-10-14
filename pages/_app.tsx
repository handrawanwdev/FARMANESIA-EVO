import '@/styles/global.scss'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import '@/styles/carousel.css'
import '@/styles/custom-colors.css'
import type { AppProps } from 'next/app'
import { Toaster } from 'react-hot-toast'
import Layout from '@/components/shared/layout'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import ClientOnly from '@/components/common/client-only'
import ErrorBoundary from '@/components/common/error-boundary'
import { SubscriptionProvider } from '@/context/subscription-context'
import { AuthProvider } from '@/contexts/AuthContext'
import { SessionProvider } from 'next-auth/react'
import NextAuthApiSync from '@/components/auth/NextAuthApiSync'
import TranslationProvider from '@/components/providers/TranslationProvider'
import type { NextPage } from 'next'
import type { ReactElement, ReactNode } from 'react'

type NextPageWithLayout = NextPage & {
  getLayout?: (page: ReactElement) => ReactNode
}

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout
}

export default function App({ Component, pageProps }: AppPropsWithLayout) {
  console.log("Session: ", pageProps);

  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  
  // Check if we're on a POS page
  const isPosPage = router.pathname.startsWith('/pos');
  
  // Check if we're on a login/auth page
  const isAuthPage = router.pathname.startsWith('/auth/login') || router.pathname === '/login';

  useEffect(() => {
    // Only show loading on actual route changes, not initial page load
    const handleStart = () => {
      setIsLoading(true);
    };

    const handleComplete = () => {
      // Immediate loading state reset
      setIsLoading(false);
    };

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleComplete);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleComplete);
    };
  }, [router.events]);

  // Loading state - only shows during actual route changes now
  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-700 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <SessionProvider session={pageProps.session}>
        <NextAuthApiSync />
        <TranslationProvider>
          <AuthProvider>
            <SubscriptionProvider>
              <ClientOnly fallback={
                <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-4 text-gray-700 font-medium">Loading...</p>
                  </div>
                </div>
              }>
                {(() => {
                  // Use the layout defined at the page level, if available
                  const getLayout = Component.getLayout ?? (page => 
                    isPosPage || isAuthPage ? page : <Layout>{page}</Layout>
                  )
                  
                  return getLayout(<Component {...pageProps} />)
                })()}
                <Toaster position="top-right" />
              </ClientOnly>
            </SubscriptionProvider>
          </AuthProvider>
        </TranslationProvider>
      </SessionProvider>
    </ErrorBoundary>
  )
}
