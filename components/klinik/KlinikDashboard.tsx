import React from 'react';
import ScheduleStatisticsDisplay from './ScheduleStatisticsDisplay';
import ScheduleList from './ScheduleList';

interface KlinikDashboardProps {
  className?: string;
}

const KlinikDashboard: React.FC<KlinikDashboardProps> = ({ className = '' }) => {
  return (
    <div className={`space-y-6 ${className}`}>
      <div className="grid grid-cols-1 gap-6">
        {/* Statistics Display */}
        <ScheduleStatisticsDisplay />
        
        {/* Schedules Display */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ScheduleList />
          </div>
          <div>
            <h2 className="text-lg font-medium text-gray-800 mb-4">Ringkasan Jadwal</h2>
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border border-red-100">
                <h3 className="font-medium text-red-700 mb-3">Jadwal Hari Ini</h3>
                <ScheduleList 
                  compact={true} 
                />
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-sm border border-red-100">
                <h3 className="font-medium text-red-700 mb-3">Jadwal Mendatang</h3>
                <div className="text-sm text-gray-600">
                  <ul className="space-y-3">
                    <li className="flex justify-between items-center">
                      <span>Jadwal Minggu Ini</span>
                      <span className="font-medium text-gray-800">12</span>
                    </li>
                    <li className="flex justify-between items-center">
                      <span>Jadwal Bulan Ini</span>
                      <span className="font-medium text-gray-800">48</span>
                    </li>
                    <li className="flex justify-between items-center border-t border-gray-100 pt-3">
                      <span className="font-medium">Total Jadwal Terencana</span>
                      <span className="font-medium text-red-600">62</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KlinikDashboard;
