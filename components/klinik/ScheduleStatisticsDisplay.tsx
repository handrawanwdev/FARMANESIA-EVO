import React from 'react';
import { useScheduleData } from '../../hooks/use-schedule-data';
import { CalendarIcon, UserIcon, ClockIcon, ChartBarIcon, ArrowPathIcon as RefreshIcon } from '@heroicons/react/24/outline';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color }) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-${color}-100 p-4 relative overflow-hidden`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
          <h3 className={`text-2xl font-bold text-${color}-700`}>{value}</h3>
        </div>
        <div className={`p-2 rounded-full bg-${color}-50 text-${color}-500`}>
          {icon}
        </div>
      </div>
      <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-${color}-600 to-orange-400`}></div>
    </div>
  );
};

interface ScheduleStatisticsDisplayProps {
  className?: string;
}

const ScheduleStatisticsDisplay: React.FC<ScheduleStatisticsDisplayProps> = ({ className = '' }) => {
  const { statistics, loading, error, fetchStatistics } = useScheduleData();

  const handleRefresh = () => {
    fetchStatistics(true); // bypass cache
  };

  if (error) {
    return (
      <div className={`bg-white p-6 rounded-lg shadow-sm border border-red-100 ${className}`}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium text-gray-800">Statistik Jadwal</h2>
          <button
            onClick={handleRefresh}
            className="p-1 rounded-full hover:bg-red-50 text-red-500"
            title="Refresh"
          >
            <RefreshIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="bg-red-50 text-red-600 p-4 rounded-md">
          <p>Gagal memuat data statistik. Silakan coba lagi.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white p-6 rounded-lg shadow-sm border border-red-100 ${className}`}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium text-gray-800">Statistik Jadwal</h2>
        <div className="flex items-center space-x-2">
          {statistics?.fromCache && (
            <span className="text-xs bg-orange-50 text-orange-600 py-1 px-2 rounded-full">
              Dari Cache
            </span>
          )}
          <button
            onClick={handleRefresh}
            className="p-1 rounded-full hover:bg-red-50 text-red-500"
            title="Refresh"
            disabled={loading}
          >
            <RefreshIcon className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
      
      {loading && !statistics ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-lg h-24 animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Jadwal"
            value={statistics?.totalSchedules || 0}
            icon={<CalendarIcon className="w-6 h-6" />}
            color="red"
          />
          <StatCard
            title="Jadwal Mendatang"
            value={statistics?.upcomingSchedules || 0}
            icon={<ClockIcon className="w-6 h-6" />}
            color="red"
          />
          <StatCard
            title="Janji Temu Mendatang"
            value={statistics?.upcomingAppointments || 0}
            icon={<ChartBarIcon className="w-6 h-6" />}
            color="red"
          />
          <StatCard
            title="Dokter dengan Jadwal"
            value={statistics?.doctorsWithSchedule || 0}
            icon={<UserIcon className="w-6 h-6" />}
            color="red"
          />
        </div>
      )}
    </div>
  );
};

export default ScheduleStatisticsDisplay;
