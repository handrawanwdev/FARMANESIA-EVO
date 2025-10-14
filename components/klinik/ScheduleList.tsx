import React, { useState } from 'react';
import { useScheduleData } from '../../hooks/use-schedule-data';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { ArrowPathIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

interface ScheduleListProps {
  doctorId?: string;
  className?: string;
  compact?: boolean;
}

const ScheduleList: React.FC<ScheduleListProps> = ({ 
  doctorId, 
  className = '',
  compact = false
}) => {
  const today = new Date();
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date(today.setDate(today.getDate() + 7)));
  
  const { schedules, loading, error, refetch } = useScheduleData({
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    doctorId,
    limit: 30
  });

  const handleRefresh = () => {
    refetch(true); // bypass cache
  };

  const nextWeek = () => {
    const newStart = new Date(startDate);
    newStart.setDate(newStart.getDate() + 7);
    setStartDate(newStart);
    
    const newEnd = new Date(endDate);
    newEnd.setDate(newEnd.getDate() + 7);
    setEndDate(newEnd);
  };

  const prevWeek = () => {
    const newStart = new Date(startDate);
    newStart.setDate(newStart.getDate() - 7);
    setStartDate(newStart);
    
    const newEnd = new Date(endDate);
    newEnd.setDate(newEnd.getDate() - 7);
    setEndDate(newEnd);
  };

  const getStatusColor = (date: Date) => {
    const now = new Date();
    if (date < now) return 'bg-gray-100 text-gray-500'; // past
    return 'bg-gradient-to-r from-red-500 to-orange-400 text-white'; // upcoming
  };

  if (error) {
    return (
      <div className={`bg-white p-6 rounded-lg shadow-sm border border-red-100 ${className}`}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium text-gray-800">Jadwal</h2>
          <button
            onClick={handleRefresh}
            className="p-1 rounded-full hover:bg-red-50 text-red-500"
            title="Refresh"
          >
            <ArrowPathIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="bg-red-50 text-red-600 p-4 rounded-md">
          <p>Gagal memuat data jadwal. Silakan coba lagi.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white p-6 rounded-lg shadow-sm border border-red-100 ${className}`}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium text-gray-800">
          {compact ? 'Jadwal Terdekat' : 'Jadwal Klinik'}
        </h2>
        
        <div className="flex items-center space-x-3">
          {!compact && (
            <div className="flex items-center space-x-2">
              <button 
                onClick={prevWeek}
                className="p-1 rounded-full hover:bg-red-50 text-gray-500"
              >
                <ChevronLeftIcon className="w-5 h-5" />
              </button>
              
              <div className="text-sm font-medium">
                {format(startDate, 'dd MMM', { locale: id })} - {format(endDate, 'dd MMM yyyy', { locale: id })}
              </div>
              
              <button 
                onClick={nextWeek}
                className="p-1 rounded-full hover:bg-red-50 text-gray-500"
              >
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </div>
          )}
          
          <button
            onClick={handleRefresh}
            className="p-1 rounded-full hover:bg-red-50 text-red-500"
            title="Refresh"
            disabled={loading}
          >
            <ArrowPathIcon className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
      
      {loading && !schedules.length ? (
        <div className="space-y-4">
          {[...Array(compact ? 3 : 5)].map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-lg h-20 animate-pulse"></div>
          ))}
        </div>
      ) : schedules.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-gray-500">Tidak ada jadwal dalam periode ini</p>
        </div>
      ) : (
        <div className="space-y-3">
          {schedules.slice(0, compact ? 5 : undefined).map((schedule) => (
            <div key={schedule.id} className="border border-gray-100 rounded-lg overflow-hidden">
              <div className={`p-3 flex justify-between ${getStatusColor(new Date(schedule.startTime))}`}>
                <div>
                  <p className="font-medium">
                    {schedule.title || 'Jadwal Praktek'}
                  </p>
                  <p className="text-sm opacity-90">
                    {schedule.doctorInfo?.name || 'Dokter'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">
                    {format(new Date(schedule.startTime), 'HH:mm', { locale: id })} - {format(new Date(schedule.endTime), 'HH:mm', { locale: id })}
                  </p>
                  <p className="text-sm opacity-90">
                    {format(new Date(schedule.startTime), 'EEEE, dd MMM yyyy', { locale: id })}
                  </p>
                </div>
              </div>
              
              {!compact && (
                <div className="p-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Lokasi</p>
                      <p className="font-medium text-gray-700">{schedule.location || 'Ruang Praktek Utama'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Spesialisasi</p>
                      <p className="font-medium text-gray-700">{schedule.doctorInfo?.specialty || 'Umum'}</p>
                    </div>
                  </div>
                  
                  {schedule.description && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-500">Catatan</p>
                      <p className="text-gray-700">{schedule.description}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          
          {compact && schedules.length > 5 && (
            <div className="text-center pt-2">
              <button className="text-sm text-red-600 hover:text-red-700 font-medium">
                Lihat Semua Jadwal
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ScheduleList;
