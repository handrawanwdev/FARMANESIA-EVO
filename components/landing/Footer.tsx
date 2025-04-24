import React from 'react';
import Link from 'next/link';
import { FaBoxes, FaDesktop, FaChartLine, FaUsers, FaShoppingCart, FaColumns } from 'react-icons/fa';
import { FadeIn } from './AnimatedElements';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-br from-red-600 to-orange-500 text-white py-16 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-red-500 opacity-20 blur-md"></div>
        <div className="absolute -bottom-10 left-1/3 w-48 h-48 rounded-full bg-orange-500 opacity-15 blur-md"></div>
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Column 1: About */}
          <FadeIn direction="up" delay={0.1}>
            <div>
              <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-orange-200 mb-4">FARMANESIA</h3>
              <div className="h-1 w-20 bg-gradient-to-r from-red-400 to-orange-300 mb-6 rounded-full"></div>
              <p className="text-red-100 mb-6">
                Sistem Manajemen Apotek Terpadu yang efisien untuk membantu Anda mengelola bisnis apotek dengan lebih baik.
              </p>
            </div>
          </FadeIn>
          
          {/* Column 2: Quick Links */}
          <FadeIn direction="up" delay={0.2}>
            <div>
              <h4 className="text-lg font-semibold mb-4">Akses Cepat</h4>
              <div className="h-1 w-10 bg-white/30 mb-6 rounded-full"></div>
              <ul className="space-y-3">
                <li>
                  <Link href="/dashboard" className="text-red-100 hover:text-white transition-colors duration-200 flex items-center">
                    <FaColumns className="mr-2 h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                </li>
                <li>
                  <Link href="/pos/kasir" className="text-red-100 hover:text-white transition-colors duration-200 flex items-center">
                    <FaDesktop className="mr-2 h-4 w-4" />
                    <span>POS Kasir</span>
                  </Link>
                </li>
                <li>
                  <Link href="/inventory" className="text-red-100 hover:text-white transition-colors duration-200 flex items-center">
                    <FaBoxes className="mr-2 h-4 w-4" />
                    <span>Inventori</span>
                  </Link>
                </li>
                <li>
                  <Link href="/purchasing" className="text-red-100 hover:text-white transition-colors duration-200 flex items-center">
                    <FaShoppingCart className="mr-2 h-4 w-4" />
                    <span>Pembelian</span>
                  </Link>
                </li>
              </ul>
            </div>
          </FadeIn>
          
          {/* Column 3: Menu Links */}
          <FadeIn direction="up" delay={0.3}>
            <div>
              <h4 className="text-lg font-semibold mb-4">Menu Utama</h4>
              <div className="h-1 w-10 bg-white/30 mb-6 rounded-full"></div>
              <ul className="space-y-3">
                <li>
                  <Link href="/admins/dashboard" className="text-red-100 hover:text-white transition-colors duration-200">
                    Super Admin
                  </Link>
                </li>
                <li>
                  <Link href="/admin/dashboard" className="text-red-100 hover:text-white transition-colors duration-200">
                    Manager
                  </Link>
                </li>
                <li>
                  <Link href="/inventory" className="text-red-100 hover:text-white transition-colors duration-200">
                    Pharmacist
                  </Link>
                </li>
                <li>
                  <Link href="/pos/kasir" className="text-red-100 hover:text-white transition-colors duration-200">
                    Cashier
                  </Link>
                </li>
              </ul>
            </div>
          </FadeIn>
          
          {/* Column 4: Contact */}
          <FadeIn direction="up" delay={0.4}>
            <div>
              <h4 className="text-lg font-semibold mb-4">Kontak Kami</h4>
              <div className="h-1 w-10 bg-white/30 mb-6 rounded-full"></div>
              <div className="space-y-3">
                <p className="text-red-100">Jl. Farma No. 123, Jakarta</p>
                <p className="text-red-100">info@farmanesia.com</p>
                <p className="text-red-100">+62 123 4567 890</p>
              </div>
            </div>
          </FadeIn>
        </div>
        
        <div className="mt-12 pt-8 border-t border-red-400/30">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-red-200">
              &copy; {new Date().getFullYear()} FARMANESIA. All rights reserved.
            </p>
            
            <div className="mt-4 md:mt-0">
              <div className="flex space-x-4">
                <Link href="/login" className="text-red-100 hover:text-white transition-colors duration-200">
                  Login
                </Link>
                <Link href="/dashboard" className="text-red-100 hover:text-white transition-colors duration-200">
                  Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
