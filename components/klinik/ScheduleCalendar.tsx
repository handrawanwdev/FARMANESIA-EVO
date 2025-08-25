import React, { useState, useEffect } from 'react';
import { useScheduleData } from '../../hooks/use-schedule-data';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths } from 'date-fns';
import { id } from 'date-fns/locale';
import { RefreshIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/outline';

interface ScheduleCalendarProps {
  doctorId?: string;
  className?: string;
}

const ScheduleCalendar: React.FC<ScheduleCalendarProps> = ({ 
  doctorId,
  className = '',
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const firstDayCurrentMonth = startOfMonth(currentMonth);
  const lastDayCurrentMonth = endOfMonth(currentMonth);
  
  // Days of the current month
  const days = eachDayOfInterval({
    start: firstDayCurrentMonth,
    end: lastDayCurrentMonth,
  });
  
  // Get the schedules from our custom hook
  const { schedules, loading, error, refetch } = useScheduleData({
    startDate: firstDayCurrentMonth.toISOString(),
    endDate: lastDayCurrentMonth.toISOString(),
    doctorId,
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  
  // Refresh calendar data
  const handleRefresh = () => {
    refetch(true); // bypass cache
  };

  // Function to check if a specific day has schedules
  const getSchedulesForDay = (day: Date) => {
    return schedules.filter(schedule => 
      isSameDay(new Date(schedule.startTime), day)
    );
  };

  return (
    <div className={`bg-white rounded-lg border border-red-100 shadow-sm ${className}`}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-medium text-gray-800">Kalender Jadwal</h2>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <button 
                onClick={prevMonth}
                className="p-1.5 rounded-full hover:bg-red-50 text-gray-600"
              >
                <ChevronLeftIcon className="w-5 h-5" />
              </button>
              
              <span className="font-medium text-gray-700">
                {format(currentMonth, 'MMMM yyyy', { locale: id })}
              </span>
              
              <button 
                onClick={nextMonth}
                className="p-1.5 rounded-full hover:bg-red-50 text-gray-600"
              >
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </div>
            
            <button
              onClick={handleRefresh}
              className="p-1.5 rounded-full hover:bg-red-50 text-red-500"
              disabled={loading}
            >
              <RefreshIcon className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        
        {/* Calendar header - days of week */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day) => (
            <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>
        
        {/* Calendar body */}
        <div className="grid grid-cols-7 gap-1">
          {/* Render empty cells for days before the first day of the month */}
          {Array.from({ length: firstDayCurrentMonth.getDay() }).map((_, i) => (
            <div key={`empty-start-${i}`} className="h-24 bg-gray-50 rounded-md"></div>
          ))}
          
          {/* Render days of the month */}
          {days.map((day) => {
            const daySchedules = getSchedulesForDay(day);
            const isCurrentDay = isToday(day);
            
            return (
              <div 
                key={day.toString()}
                className={`h-24 p-1 rounded-md border overflow-y-auto ${
                  isCurrentDay 
                    ? 'border-red-300 bg-red-50' 
                    : 'border-gray-100 hover:bg-gray-50'
                }`}
              >
                <div className={`text-right mb-1 ${isCurrentDay ? 'font-bold text-red-600' : ''}`}>
                  {format(day, 'd')}
                </div>
                
                {daySchedules.length > 0 ? (
                  <div className="space-y-1">
                    {daySchedules.slice(0, 3).map((schedule) => (
                      <div 
                        key={schedule.id}
                        className="text-xs px-1.5 py-0.5 truncate rounded bg-gradient-to-r from-red-500 to-orange-400 text-white"
                        title={`${format(new Date(schedule.startTime), 'HH:mm')} - ${schedule.doctorInfo?.name || 'Dokter'}`}
                      >
                        {format(new Date(schedule.startTime), 'HH:mm')} {schedule.title || 'Jadwal'}
                      </div>
                    ))}
                    
                    {daySchedules.length > 3 && (
                      <div className="text-xs text-center text-red-600">
                        +{daySchedules.length - 3} lainnya
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-12"></div>
                )}
              </div>
            );
          })}
          
          {/* Render empty cells for days after the last day of the month */}
          {Array.from({ length: 6 - lastDayCurrentMonth.getDay() }).map((_, i) => (
            <div key={`empty-end-${i}`} className="h-24 bg-gray-50 rounded-md"></div>
          ))}
        </div>
      </div>
      
      {error && (
        <div className="p-4 border-t border-red-100">
          <div className="bg-red-50 text-red-600 p-3 rounded text-sm">
            Error memuat jadwal. Silakan coba refresh halaman.
          </div>
        </div>
      )}
      
      <div className="p-4 border-t border-red-100 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-red-500 to-orange-400"></div>
            <span className="text-xs text-gray-600">Jadwal</span>
          </div>
          
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-50 border border-red-300"></div>
            <span className="text-xs text-gray-600">Hari Ini</span>
          </div>
        </div>
        
        {doctorId && (
          <div className="text-xs text-gray-500">
            Menampilkan jadwal untuk dokter tertentu
          </div>
        )}
      </div>
    </div>
  );
};

export default ScheduleCalendar;
