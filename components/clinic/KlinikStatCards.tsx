import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  FaUserInjured, FaStethoscope, FaCalendarDay, 
  FaHospitalUser, FaUserMd, FaFlask
} from 'react-icons/fa';

interface KlinikStatCardsProps {
  stats?: {
    totalPatients: number;
    activePatients: number;
    todayVisits: number;
    queueWaiting: number;
    doctorsAvailable: number;
    pendingLabResults: number;
  };
  loading?: boolean;
}

const KlinikStatCards: React.FC<KlinikStatCardsProps> = ({ 
  stats, 
  loading = false 
}) => {
  // Default stats jika tidak ada data yang disediakan
  const defaultStats = {
    totalPatients: 5462,
    activePatients: 3218,
    todayVisits: 32,
    queueWaiting: 8,
    doctorsAvailable: 5,
    pendingLabResults: 14
  };

  const cardStats = stats || defaultStats;

  // Format angka dengan pemisah ribuan
  const formatNumber = (num: number) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const cards = [
    {
      title: 'Total Pasien',
      value: formatNumber(cardStats.totalPatients),
      icon: <FaUserInjured />,
      color: 'from-red-600 to-orange-500',
      bgIcon: 'bg-red-50',
      change: '+5% bulan ini',
      trend: 'up'
    },
    {
      title: 'Pasien Aktif',
      value: formatNumber(cardStats.activePatients),
      icon: <FaHospitalUser />,
      color: 'from-red-600 to-orange-500',
      bgIcon: 'bg-red-50',
      change: '+3.2% bulan ini',
      trend: 'up'
    },
    {
      title: 'Kunjungan Hari Ini',
      value: formatNumber(cardStats.todayVisits),
      icon: <FaCalendarDay />,
      color: 'from-red-600 to-orange-500',
      bgIcon: 'bg-red-50',
      change: '+12 dari kemarin',
      trend: 'up'
    },
    {
      title: 'Antrian Menunggu',
      value: formatNumber(cardStats.queueWaiting),
      icon: <FaStethoscope />,
      color: 'from-red-600 to-orange-500',
      bgIcon: 'bg-red-50',
      change: '~5 menit estimasi',
      trend: 'neutral'
    },
    {
      title: 'Dokter Tersedia',
      value: formatNumber(cardStats.doctorsAvailable),
      icon: <FaUserMd />,
      color: 'from-red-600 to-orange-500',
      bgIcon: 'bg-red-50',
      change: 'Aktif sekarang',
      trend: 'neutral'
    },
    {
      title: 'Hasil Lab Pending',
      value: formatNumber(cardStats.pendingLabResults),
      icon: <FaFlask />,
      color: 'from-red-600 to-orange-500',
      bgIcon: 'bg-red-50',
      change: 'Perlu tindak lanjut',
      trend: 'urgent'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-5">
      {cards.map((card, index) => (
        <Card 
          key={index} 
          className="border-red-100 bg-white shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-500">{card.title}</p>
                {loading ? (
                  <div className="h-8 w-24 bg-gray-200 animate-pulse rounded"></div>
                ) : (
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                )}
                
                <p className={`text-xs font-medium ${
                  card.trend === 'up' ? 'text-green-600' : 
                  card.trend === 'down' ? 'text-red-600' : 
                  card.trend === 'urgent' ? 'text-orange-600' : 'text-gray-500'
                }`}>
                  {card.change}
                </p>
              </div>
              
              <div className={`${card.bgIcon} p-3 rounded-lg`}>
                <div className={`bg-gradient-to-r ${card.color} h-10 w-10 rounded-lg flex items-center justify-center text-white`}>
                  {card.icon}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default KlinikStatCards;
