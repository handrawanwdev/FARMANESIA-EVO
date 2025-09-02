import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import NoSSR from '../NoSSR';

const HeroButtons = () => {
  return (
    <NoSSR
      fallback={
        <div className="flex flex-wrap gap-6">
          <div className="px-8 py-4 bg-white text-red-600 rounded-lg font-medium inline-block">
            Akses Sekarang
          </div>
          <div className="px-8 py-4 border border-white/50 text-white/90 rounded-lg font-medium inline-block">
            Daftar
          </div>
        </div>
      }
    >
      <AuthenticatedButtons />
    </NoSSR>
  );
};

const AuthenticatedButtons = () => {
  const { data: session, status } = useSession();

  return (
    <div className="flex flex-wrap gap-6">
      {status === 'authenticated' && session ? (
        // Show dashboard button for logged-in users with role-based routing
        <Link href={(() => {
          const role = session.user?.role;
          switch (role) {
            case 'ADMIN': return '/admins/dashboard';
            case 'MANAGER': return '/admin/dashboard';
            case 'PHARMACIST': return '/inventory';
            case 'CASHIER': return '/pos/kasir';
            case 'DOCTOR': return '/clinic';
            case 'OWNER':
            case 'PARTNER': return '/partner/dashboard';
            default: return '/dashboard';
          }
        })()}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 1.8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="px-8 py-4 bg-white text-red-600 rounded-lg font-medium hover:bg-red-50 transition-colors duration-300 inline-block"
          >
            Buka Dashboard
          </motion.div>
        </Link>
      ) : (
        // Show access buttons for non-logged users
        <>
          <Link href="/auth/login">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 1.8 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="px-8 py-4 bg-white text-red-600 rounded-lg font-medium hover:bg-red-50 transition-colors duration-300 inline-block"
            >
              Akses Sekarang
            </motion.div>
          </Link>
          
          
          <Link href="/register">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 2.2 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="px-8 py-4 border border-white/50 text-white/90 rounded-lg font-medium hover:bg-white/10 transition-all duration-300 inline-block"
            >
              Daftar
            </motion.div>
          </Link>
        </>
      )}
    </div>
  );
};

export default HeroButtons;
