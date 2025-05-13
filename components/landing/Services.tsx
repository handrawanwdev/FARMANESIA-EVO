import React from 'react';
import { FaBoxes, FaDesktop, FaChartLine, FaUsers, FaShoppingCart, FaColumns, FaUserMd, FaClipboardList, FaFlask } from 'react-icons/fa';
import { StaggerContainer, StaggerItem } from './AnimatedElements';

interface ServiceProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const ServiceCard = ({ title, description, icon, onClick }: ServiceProps & { onClick?: () => void }) => {
  return (
    <StaggerItem direction="up" className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 relative group overflow-hidden border border-red-100 cursor-pointer" onClick={onClick}>
      <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-orange-400 transform origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-500 opacity-0 group-hover:opacity-10" />
      <div className="relative z-10">
        <div className="h-16 w-16 rounded-lg bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center mb-6 text-red-600 relative overflow-hidden border border-red-100">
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
    title: 'Klinik',
    description: 'Modul klinik untuk manajemen rekam medis, pemeriksaan pasien, dan riwayat kunjungan secara terintegrasi.',
    icon: <FaUserMd className="h-7 w-7" />,
    details: 'Klinik digital dengan fitur lengkap mulai dari pendaftaran, rekam medis elektronik (RME), monitoring riwayat kunjungan, hingga integrasi dengan laboratorium dan apotek.',
    advantages: [
      'Rekam medis terpusat dan mudah diakses',
      'Integrasi dengan lab, apotek, dan pembayaran',
      'Akses riwayat pasien lintas poli',
      'Mendukung telemedicine dan konsultasi online'
    ]
  },
  {
    title: 'Poli',
    description: 'Kelola layanan poliklinik, jadwal dokter, antrian pasien, dan kunjungan secara efisien.',
    icon: <FaClipboardList className="h-7 w-7" />,
    details: 'Manajemen poliklinik dengan fitur pengaturan jadwal dokter, pengelolaan antrian pasien, serta monitoring kunjungan dan tindakan medis.',
    advantages: [
      'Jadwal dokter fleksibel',
      'Antrian otomatis dan real-time',
      'Laporan kunjungan per poli',
      'Integrasi dengan sistem RME'
    ]
  },
  {
    title: 'Pembayaran Terintegrasi',
    description: 'Sistem pembayaran klinik, apotek, dan laboratorium yang terhubung langsung ke keuangan.',
    icon: <FaChartLine className="h-7 w-7" />,
    details: 'Transaksi pembayaran pasien dari berbagai layanan (klinik, apotek, lab) langsung terhubung ke modul keuangan. Mendukung pembayaran digital dan BPJS.',
    advantages: [
      'Pembayaran multi-layanan',
      'Rekonsiliasi otomatis keuangan',
      'Mendukung e-money & BPJS',
      'Riwayat transaksi transparan'
    ]
  },
  {
    title: 'Apotek',
    description: 'Manajemen resep, stok obat, transaksi apotek, dan pelaporan farmasi.',
    icon: <FaBoxes className="h-7 w-7" />,
    details: 'Pengelolaan resep elektronik, stok obat, transaksi penjualan apotek, dan pelaporan farmasi terintegrasi dengan klinik.',
    advantages: [
      'Integrasi resep digital',
      'Stok real-time',
      'Transaksi cepat',
      'Laporan farmasi otomatis'
    ]
  },
  {
    title: 'Laboratorium',
    description: 'Pencatatan hasil pemeriksaan laboratorium, integrasi dengan rekam medis, dan notifikasi hasil.',
    icon: <FaFlask className="h-7 w-7" />,
    details: 'Sistem pencatatan hasil lab, pengelolaan permintaan pemeriksaan, dan notifikasi hasil langsung ke dokter/pasien.',
    advantages: [
      'Permintaan & hasil lab digital',
      'Integrasi dengan RME',
      'Notifikasi hasil otomatis',
      'Laporan laboratorium lengkap'
    ]
  },
  {
    title: 'Keuangan',
    description: 'Pantau pemasukan, pengeluaran, laporan keuangan, dan integrasi pembayaran digital.',
    icon: <FaChartLine className="h-7 w-7" />,
    details: 'Manajemen keuangan klinik & apotek, pelaporan pemasukan-pengeluaran, serta integrasi dengan pembayaran digital.',
    advantages: [
      'Laporan keuangan real-time',
      'Integrasi pembayaran digital',
      'Pantau kas & transaksi',
      'Analitik keuangan otomatis'
    ]
  },
  // ...modul lain tetap seperti sebelumnya
];

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const Services = () => {
  const [selected, setSelected] = React.useState<any | null>(null);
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
              onClick={() => setSelected(service)}
            />
          ))}
        </StaggerContainer>
      </div>
      {/* Modal popup detail modul - hanya dirender pada client-side */}
      {typeof window !== 'undefined' && (
        <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
          <DialogContent className="max-w-lg">
            {selected && (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-4 mb-2">
                    <span className="text-3xl text-red-600">{selected.icon}</span>
                    <DialogTitle className="text-2xl">{selected.title}</DialogTitle>
                  </div>
                  <DialogDescription className="mb-2 text-base text-gray-700">
                    {selected.details || selected.description}
                  </DialogDescription>
                </DialogHeader>
                {selected.advantages && (
                  <div className="mb-2">
                    <div className="font-semibold text-red-600 mb-1">Kelebihan:</div>
                    <ul className="list-disc ml-6 text-gray-700">
                      {selected.advantages.map((adv: string, i: number) => (
                        <li key={i}>{adv}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {/* Bisa tambahkan info lain di sini */}
              </>
            )}
          </DialogContent>
        </Dialog>
      )}
    </section>
  );
};

export default Services;
