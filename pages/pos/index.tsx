import ModulePos from "@/modules/pos/module-pos";
import PosLayout from "@/components/layouts/pos-layout";
import { FaCashRegister, FaArrowRight, FaStar, FaHistory } from 'react-icons/fa';
import Link from 'next/link';

const PosPage = () => {
  return (
    <PosLayout>
      <ModulePos />
      <div className="container mx-auto max-w-7xl px-4 pb-8">
        <h1 className="text-3xl font-bold text-gray-800 mt-6">Dashboard POS</h1>
        {/* Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
            <h4 className="text-sm font-medium text-gray-500">Total Penjualan</h4>
            <p className="text-2xl font-bold text-gray-800">Rp 0</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
            <h4 className="text-sm font-medium text-gray-500">Transaksi Hari Ini</h4>
            <p className="text-2xl font-bold text-gray-800">0</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
            <h4 className="text-sm font-medium text-gray-500">Jumlah Produk</h4>
            <p className="text-2xl font-bold text-gray-800">0</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
            <h4 className="text-sm font-medium text-gray-500">Voucher Aktif</h4>
            <p className="text-2xl font-bold text-gray-800">0</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {/* POS Kasir Card */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow">
            <div className="relative h-2 w-full bg-gradient-to-r from-red-200 via-orange-200 to-red-100"></div>
            <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-red-50 to-transparent"></div>
            <div className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-red-400 to-orange-300 text-white rounded-lg flex items-center justify-center shadow-md">
                  <FaCashRegister size={24} />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-800">POS Kasir</h3>
                  <p className="text-sm text-gray-500">Sistem kasir untuk transaksi penjualan obat dan produk kesehatan</p>
                </div>
              </div>
              <div className="mt-4 flex space-x-2">
                <Link href="/pos/kasir" className="inline-flex items-center rounded-lg bg-gradient-to-r from-red-400 to-orange-400 px-4 py-2 text-sm font-medium text-white shadow-sm hover:from-red-500 hover:to-orange-500 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2">
                  <FaArrowRight className="mr-2" size={14} />
                  Buka Kasir
                </Link>
                <Link href="/pos/kasir-backup" className="inline-flex items-center rounded-lg bg-white border border-red-200 px-4 py-2 text-sm font-medium text-red-500 shadow-sm hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-2">
                  <FaHistory className="mr-2" size={14} />
                  Versi Lama
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PosLayout>
  );
};

export default PosPage;