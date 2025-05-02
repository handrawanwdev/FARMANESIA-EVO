import React from 'react';
import { useSession, signIn } from 'next-auth/react';
import Link from 'next/link';

const AccessDenied = () => {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <svg 
            className="mx-auto h-16 w-16 text-red-600" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
            />
          </svg>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Akses Ditolak
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Anda tidak memiliki akses yang cukup untuk melihat halaman ini.
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="space-y-6">
            {session ? (
              <>
                <p className="text-center text-sm text-gray-600">
                  Anda sedang login sebagai <span className="font-semibold">{session.user?.name}</span> 
                  {session.user?.role && <span className="block mt-1">Role: {session.user?.role}</span>}
                </p>
                <div className="mt-6">
                  <Link 
                    href="/dashboard" 
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    Kembali ke Dashboard
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="text-center text-sm text-gray-600">
                  Silakan login dengan akun yang memiliki akses ke modul ini.
                </p>
                <div className="mt-6">
                  <button
                    onClick={() => signIn()}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    Login
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccessDenied;
