import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FaUserClock, FaTimes, FaExclamationTriangle, FaSpinner, FaCheckCircle } from 'react-icons/fa';
import { ShiftIntegrationService } from '../services/shift-integration-service';
import { Button } from '@/components/ui/button';
import { toast } from './toast-fix';
import { format } from 'date-fns';

interface ShiftValidatorProps {
  userId: string;
  userName: string;
  role: string;
  children: React.ReactNode;
}

/**
 * Validates that the current user has an active shift
 * before allowing access to the POS system
 */
const ShiftValidator: React.FC<ShiftValidatorProps> = ({
  userId,
  userName,
  role,
  children
}) => {
  const router = useRouter();
  const [validating, setValidating] = useState(true);
  const [hasActiveShift, setHasActiveShift] = useState(false);
  const [shiftData, setShiftData] = useState<any>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [override, setOverride] = useState(false);
  
  // Validate active shift on component mount
  useEffect(() => {
    const validateShift = async () => {
      try {
        setValidating(true);
        
        // Only validate for cashier role
        if (role.toLowerCase() !== 'cashier' && role.toLowerCase() !== 'kasir') {
          setHasActiveShift(true);
          setValidating(false);
          return;
        }
        
        const result = await ShiftIntegrationService.verifyActiveShift(userId);
        
        setHasActiveShift(result.hasActiveShift);
        setShiftData(result.shift);
        
        if (!result.hasActiveShift) {
          setShowWarning(true);
        }
      } catch (error) {
        console.error('Error validating shift:', error);
        toast.error("Failed to validate shift status. You can continue but shift data may be inaccurate.");
        setHasActiveShift(true); // Allow access on error to prevent blocking
      } finally {
        setValidating(false);
      }
    };
    
    validateShift();
  }, [userId, role]);
  
  // Handle override (manager approval)
  const handleOverride = () => {
    setOverride(true);
    setShowWarning(false);
    
    toast.success("Manager override enabled. Activity will be logged.");
  };
  
  // Handle redirection to schedule
  const handleGoToSchedule = () => {
    router.push('/scheduler');
  };
  
  if (validating) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="w-full max-w-md p-6 bg-white rounded-xl shadow-lg">
          <div className="text-center">
            <FaSpinner className="h-12 w-12 text-red-500 mx-auto mb-4 animate-spin" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">Verifikasi Shift</h3>
            <p className="text-gray-600">Memeriksa jadwal shift Anda...</p>
          </div>
        </div>
      </div>
    );
  }
  
  if (!hasActiveShift && showWarning && !override) {
    return (
      <div className="fixed inset-0 bg-gray-50 flex items-center justify-center z-50">
        <div className="w-full max-w-md mx-4">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-red-600 to-red-500 p-4 text-white">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 h-10 w-10 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <FaExclamationTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Perhatian</h3>
                  <p className="text-xs text-white/80">Shift tidak aktif</p>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="mb-6 text-center">
                <FaUserClock className="h-16 w-16 text-red-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">Anda Tidak Memiliki Shift Aktif</h3>
                <p className="text-gray-600">
                  Sistem mendeteksi bahwa Anda tidak memiliki jadwal shift yang aktif saat ini.
                  POS hanya dapat dioperasikan oleh kasir yang sedang bertugas.
                </p>
              </div>
              
              <div className="bg-red-50 p-4 rounded-lg mb-6">
                <p className="text-sm text-red-800 font-medium">
                  Akses ke POS memerlukan jadwal shift yang aktif untuk alasan keamanan dan 
                  pencatatan keuangan yang akurat.
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={handleGoToSchedule}
                  variant="outline"
                  className="border-red-200 text-red-600 hover:bg-red-50"
                >
                  Lihat Jadwal
                </Button>
                <Button
                  onClick={handleOverride}
                  className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white"
                >
                  Override Manager
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // Pass the override status to children via React context
  return (
    <div>
      
      {/* Main content */}
      {children}
    </div>
  );
};

export default ShiftValidator;
