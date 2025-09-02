import { useEffect } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';

export default function LogoutPage() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    const performLogout = async () => {
      try {
        // Show logout message
        toast.success('Anda berhasil logout', {
          duration: 3000,
          position: 'top-center',
          style: {
            background: '#10B981',
            color: 'white',
            fontWeight: '500',
          },
        });

        // Sign out and redirect to homepage
        await signOut({ 
          redirect: false,
          callbackUrl: '/' 
        });

        // Manual redirect to homepage
        setTimeout(() => {
          router.push('/');
        }, 1000);

      } catch (error) {
        console.error('Logout error:', error);
        toast.error('Terjadi kesalahan saat logout');
        router.push('/');
      }
    };

    performLogout();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Logging out...</h2>
        <p className="text-gray-600">Anda sedang keluar dari sistem</p>
      </div>
    </div>
  );
}
