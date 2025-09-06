import React, { useState, useEffect } from 'react';
import { FaClock, FaUserClock, FaCalendarAlt, FaSpinner, FaBell, FaCheckCircle } from 'react-icons/fa';
import { format, parseISO, addMinutes, differenceInMinutes } from 'date-fns';
import { id } from 'date-fns/locale';
import { ShiftIntegrationService } from '../services/shift-integration-service';
import { Button } from '@/components/ui/button';
import { toast } from './toast-fix';
import { useRouter } from 'next/router';

interface ShiftStatusProps {
  onOpenShiftClose: () => void;
  isOverride?: boolean;
  overrideBy?: string;
}

/**
 * Displays the current active shift status on the POS dashboard
 * Includes warnings for shift ending soon and next shift information
 */
const ShiftStatus: React.FC<ShiftStatusProps> = ({ onOpenShiftClose, isOverride = false, overrideBy = 'Manager' }) => {
  const [activeShift, setActiveShift] = useState<any>(null);
  const [nextShift, setNextShift] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  
  // Load shift data on component mount
  useEffect(() => {
    const loadShiftData = async () => {
      try {
        setLoading(true);
        const activeShiftData = await ShiftIntegrationService.getActiveShiftEmployee();
        setActiveShift(activeShiftData);
        
        const nextShiftData = await ShiftIntegrationService.getNextShiftEmployee();
        setNextShift(nextShiftData);
      } catch (error) {
        console.error('Error loading shift data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadShiftData();
    
    // Refresh data every 5 minutes
    const intervalId = setInterval(loadShiftData, 5 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);
  
  // Calculate and update time remaining in shift
  useEffect(() => {
    if (!activeShift || !activeShift.shift || !activeShift.shift.endTime) {
      setTimeRemaining(null);
      return;
    }
    
    const updateTimeRemaining = () => {
      const now = new Date();
      const endTime = new Date(`${format(now, 'yyyy-MM-dd')}T${activeShift.shift.endTime}`);
      
      // If end time has passed, set to 0
      if (now > endTime) {
        setTimeRemaining(0);
        return;
      }
      
      const minutes = differenceInMinutes(endTime, now);
      setTimeRemaining(minutes);
      
      // Show notifications when shift is ending soon
      if (minutes === 30) {
        toast.info("Shift Anda akan berakhir dalam 30 menit. Silakan persiapkan serah terima.");
      } else if (minutes === 15) {
        toast.info("Shift Anda akan berakhir dalam 15 menit. Silakan persiapkan serah terima.");
      } else if (minutes === 5) {
        toast.info("Shift Anda akan berakhir dalam 5 menit. Silakan selesaikan transaksi terakhir.");
      }
    };
    
    updateTimeRemaining();
    const intervalId = setInterval(updateTimeRemaining, 60 * 1000); // Update every minute
    return () => clearInterval(intervalId);
  }, [activeShift]);
  
  if (loading) {
    return (
      <div className="rounded-lg border border-red-100 bg-white p-4 shadow-sm animate-pulse">
        <div className="flex items-center space-x-2">
          <FaSpinner className="h-5 w-5 text-red-500 animate-spin" />
          <span className="text-sm text-gray-500">Loading shift data...</span>
        </div>
      </div>
    );
  }
  
  if (!activeShift || !activeShift.shift) {
    return (
      <div className="rounded-lg border border-red-100 bg-red-50 p-4 shadow-sm">
        <div className="flex items-start space-x-3">
          <div className="mt-0.5">
            <FaUserClock className="h-5 w-5 text-red-500" />
          </div>
          <div>
            <h3 className="font-medium text-red-800">Tidak Ada Shift Aktif</h3>
            <p className="text-sm text-red-600 mt-1">
              Tidak ada shift yang terjadwal untuk saat ini. Transaksi akan dicatat sebagai aktivitas di luar shift.
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  // Warning status when shift is ending soon (less than 30 minutes)
  const isEndingSoon = timeRemaining !== null && timeRemaining <= 30;
  
  const router = useRouter();
  
  // Handler to navigate to schedule page when clicked
  const navigateToSchedule = () => {
    router.push('/schedule');
  };
  
  // If override mode is active, show the override status instead of normal shift information
  if (isOverride) {
    return (
      <div className="w-full flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <FaCheckCircle className="h-5 w-5 text-red-500" />
          <span className="text-sm text-red-800">
            <span className="font-medium">Manager Override</span>
          </span>
        </div>
        <span className="bg-red-200 text-red-800 text-xs px-2 py-1 rounded-full">
          Override
        </span>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center space-x-2">
            <FaUserClock className={`h-5 w-5 ${isEndingSoon ? 'text-red-600' : 'text-red-500'}`} />
            <h3 className={`font-medium ${isEndingSoon ? 'text-red-800' : 'text-gray-800'}`}>
              {activeShift?.employee?.name || 'Karyawan Aktif'}
            </h3>
            
            {isEndingSoon && (
              <span className="bg-red-200 text-red-800 text-xs px-2 py-0.5 rounded-full animate-pulse">
                Berakhir Segera
              </span>
            )}
          </div>
          {timeRemaining !== null && (
            <div className="text-sm">
              <span className={`font-medium ${timeRemaining <= 15 ? 'text-red-600' : 'text-gray-600'}`}>
                {timeRemaining > 60 
                  ? `${Math.floor(timeRemaining / 60)} jam ${timeRemaining % 60} menit tersisa` 
                  : `${timeRemaining} menit tersisa`}
              </span>
            </div>
          )}
          
          {nextShift && nextShift.employee && (
            <div className="text-sm text-gray-600 mt-1">
              <span>
                Shift berikutnya: <span className="font-medium">{nextShift.employee.name}</span>
                {nextShift.isTomorrow ? ' (besok)' : ''} • 
                {nextShift.shift.startTime?.substring(0, 5)} - {nextShift.shift.endTime?.substring(0, 5)}
              </span>
            </div>
          )}
        </div>
        
        <div className="flex space-x-4 items-center">
          {/* Stylized date and shift display exactly matching requested design */}
          <div 
            className="text-right relative z-10 cursor-pointer hover:opacity-90 transition-opacity" 
            onClick={navigateToSchedule}
          >
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-orange-500/20 to-amber-400/10 rounded-br-xl"></div>
            <p className="text-sm font-medium text-gray-800">
              {format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })}
            </p>
            <p className="text-xs text-gray-500">
              Shift: {activeShift?.shift?.name || 'Pagi'} ({activeShift?.shift?.startTime?.substring(0, 5) || '08:00'} - {activeShift?.shift?.endTime?.substring(0, 5) || '17:00'})
            </p>
            <div className="absolute -bottom-2 right-0 w-20 h-0.5 bg-gradient-to-r from-amber-400 to-orange-500/50 rounded-full"></div>
          </div>
        
          <Button
            onClick={onOpenShiftClose}
            className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white"
            size="sm"
          >
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-2"></div>
            Aktif Shift
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ShiftStatus;
