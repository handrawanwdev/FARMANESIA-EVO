import React from 'react';
import { FaBoxes, FaDesktop, FaChartLine, FaUsers, FaShoppingCart, FaColumns } from 'react-icons/fa';
import { StaggerContainer, StaggerItem } from './AnimatedElements';

interface ServiceProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const ServiceCard = ({ title, description, icon }: ServiceProps) => {
  return (
    <StaggerItem direction="up" className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 relative group overflow-hidden border border-red-100">
      <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-orange-400 transform origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-500 opacity-0 group-hover:opacity-10" />
      
      <div className="relative z-10">
        {/* Icon with animated background */}
        <div className="h-16 w-16 rounded-lg bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center mb-6 text-red-600 relative overflow-hidden border border-red-100">
          {/* Animated line */}
          <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-red-500 to-orange-400 group-hover:opacity-100 opacity-0 transition-opacity duration-300" />
          {icon}
        </div>
        
        <h3 className="text-xl font-bold mb-3 text-red-700 group-hover:text-red-600 transition-colors duration-300">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </StaggerItem>
  );
};

const services = [
  {
    title: 'Point of Sale (POS)',
    description: 'Sistem kasir yang mudah digunakan, dapat mengelola transaksi penjualan dengan cepat dan efisien.',
    icon: <FaDesktop className="h-7 w-7" />
  },
  {
    title: 'Manajemen Inventori',
    description: 'Kelola stok produk, pantau persediaan, dan dapatkan peringatan untuk stok menipis.',
    icon: <FaBoxes className="h-7 w-7" />
  },
  {
    title: 'Manajemen Pembelian',
    description: 'Buat pesanan pembelian, kelola supplier, dan lacak status pesanan dengan mudah.',
    icon: <FaShoppingCart className="h-7 w-7" />
  },
  {
    title: 'Laporan & Analisis',
    description: 'Akses laporan penjualan, inventori, keuangan, dan metrik bisnis penting lainnya.',
    icon: <FaChartLine className="h-7 w-7" />
  },
  {
    title: 'Manajemen Pengguna',
    description: 'Kelola akun pengguna, atur peran, dan tentukan izin akses untuk tim Anda.',
    icon: <FaUsers className="h-7 w-7" />
  },
  {
    title: 'Dashboard',
    description: 'Lihat ringkasan bisnis Anda, performa penjualan, dan metrik penting lainnya.',
    icon: <FaColumns className="h-7 w-7" />
  }
];

const Services = () => {
  return (
    <section className="py-20 bg-gray-50 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-red-200 to-orange-100 rounded-full opacity-20 blur-xl transform translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-red-200 to-orange-100 rounded-full opacity-20 blur-xl transform -translate-x-1/3 translate-y-1/3" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-6 relative inline-block">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-orange-500">Layanan Kami</span>
            <div className="h-1 w-24 bg-gradient-to-r from-red-500 to-orange-400 mx-auto mt-4" />
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Kami menyediakan berbagai solusi terintegrasi untuk membantu mengelola apotek Anda dengan lebih efisien
          </p>
        </div>
        
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <ServiceCard 
              key={index}
              title={service.title}
              description={service.description}
              icon={service.icon}
            />
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
};

export default Services;
