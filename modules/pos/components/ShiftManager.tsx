import React, { useState, useEffect } from 'react';
import { FaUserClock, FaLock, FaUnlock, FaMoneyBillWave, FaReceipt } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from './toast-fix';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface ShiftManagerProps {
  userId: string;
  userName: string;
}

interface ShiftData {
  id: string;
  userId: string;
  startTime: Date;
  endTime: Date | null;
  startCash: number;
  endCash: number | null;
  status: 'active' | 'closed';
}

const formatIDR = (value: number): string => {
  if (value === undefined || value === null || isNaN(value)) {
    return 'Rp 0';
  }
  return `Rp ${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
};

const ShiftManager: React.FC<ShiftManagerProps> = ({ userId, userName }) => {
  const [currentShift, setCurrentShift] = useState<ShiftData | null>(null);
  const [isOpenShiftDialogOpen, setIsOpenShiftDialogOpen] = useState(false);
  const [isCloseShiftDialogOpen, setIsCloseShiftDialogOpen] = useState(false);
  const [initialCash, setInitialCash] = useState<string>('');
  const [finalCash, setFinalCash] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [notes, setNotes] = useState('');
  
  // Mock function for shift data - in a real app, this would be an API call
  useEffect(() => {
    const checkCurrentShift = async () => {
      try {
        // In a real app, fetch from API. For now, we'll check local storage
        const storedShift = localStorage.getItem('currentShift');
        if (storedShift) {
          const parsedShift = JSON.parse(storedShift);
          
          // Parse date strings back to Date objects
          if (parsedShift.startTime) {
            parsedShift.startTime = new Date(parsedShift.startTime);
          }
          if (parsedShift.endTime) {
            parsedShift.endTime = parsedShift.endTime ? new Date(parsedShift.endTime) : null;
          }
          
          setCurrentShift(parsedShift);
        }
      } catch (error) {
        console.error('Error checking shift:', error);
      }
    };
    
    checkCurrentShift();
  }, [userId]);
  
  const openShift = async () => {
    try {
      setIsLoading(true);
      
      // Validate input
      if (!initialCash || isNaN(parseFloat(initialCash))) {
        toast.error('Masukkan jumlah kas awal yang valid');
        return;
      }
      
      // Create new shift data
      const newShift: ShiftData = {
        id: `shift_${Date.now()}`,
        userId,
        startTime: new Date(),
        endTime: null,
        startCash: parseFloat(initialCash),
        endCash: null,
        status: 'active'
      };
      
      // In a real app, save to API
      // For now, save to localStorage
      localStorage.setItem('currentShift', JSON.stringify(newShift));
      
      setCurrentShift(newShift);
      setIsOpenShiftDialogOpen(false);
      
      toast.success('Shift berhasil dibuka');
    } catch (error) {
      console.error('Error opening shift:', error);
      toast.error('Gagal membuka shift');
    } finally {
      setIsLoading(false);
    }
  };
  
  const closeShift = async () => {
    try {
      setIsLoading(true);
      
      if (!currentShift) {
        toast.error('Tidak ada shift aktif untuk ditutup');
        return;
      }
      
      // Validate input
      if (!finalCash || isNaN(parseFloat(finalCash))) {
        toast.error('Masukkan jumlah kas akhir yang valid');
        return;
      }
      
      // Update shift data
      const updatedShift: ShiftData = {
        ...currentShift,
        endTime: new Date(),
        endCash: parseFloat(finalCash),
        status: 'closed'
      };
      
      // In a real app, save to API
      // For now, save to localStorage with ID "closedShift_ID"
      localStorage.setItem('currentShift', JSON.stringify(updatedShift));
      localStorage.setItem(`closedShift_${updatedShift.id}`, JSON.stringify({
        ...updatedShift,
        notes,
        closedAt: new Date()
      }));
      
      // Remove current shift
      setCurrentShift(null);
      setIsCloseShiftDialogOpen(false);
      
      toast.success('Shift berhasil ditutup');
    } catch (error) {
      console.error('Error closing shift:', error);
      toast.error('Gagal menutup shift');
    } finally {
      setIsLoading(false);
    }
  };
  
  const formatShiftTime = (date: Date | null): string => {
    if (!date) return '-';
    return format(date, 'HH:mm:ss, dd MMM yyyy', { locale: id });
  };
  
  const calculateDuration = (): string => {
    if (!currentShift || !currentShift.startTime) return '0 jam';
    
    const endTime = currentShift.endTime || new Date();
    const durationMs = endTime.getTime() - currentShift.startTime.getTime();
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours} jam ${minutes} menit`;
  };
  
  return (
    <div className="p-4 bg-white rounded-xl shadow-md">
      <h3 className="flex items-center gap-2 font-bold text-gray-800 mb-3">
        <FaUserClock className="text-red-500" />
        <span>Manajemen Shift</span>
      </h3>
      
      {currentShift ? (
        <div className="space-y-3">
          <div className="p-3 bg-red-50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-600">Status Shift</p>
              <span className="bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                Aktif
              </span>
            </div>
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">Dibuka oleh:</span>
                <span className="font-medium">{userName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Waktu mulai:</span>
                <span className="font-medium">{formatShiftTime(currentShift.startTime)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Durasi:</span>
                <span className="font-medium">{calculateDuration()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Kas awal:</span>
                <span className="font-medium">{formatIDR(currentShift.startCash)}</span>
              </div>
            </div>
          </div>
          
          <Button 
            variant="destructive"
            className="w-full gap-2"
            onClick={() => setIsCloseShiftDialogOpen(true)}
          >
            <FaLock size={16} />
            <span>Tutup Shift</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <FaUserClock className="mx-auto text-gray-400 mb-2" size={24} />
            <p className="text-gray-600 text-sm">Tidak ada shift aktif saat ini</p>
          </div>
          
          <Button 
            variant="default"
            className="w-full gap-2 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
            onClick={() => setIsOpenShiftDialogOpen(true)}
          >
            <FaUnlock size={16} />
            <span>Buka Shift Baru</span>
          </Button>
        </div>
      )}
      
      {/* Open Shift Dialog */}
      <Dialog open={isOpenShiftDialogOpen} onOpenChange={setIsOpenShiftDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FaUnlock className="text-red-500" />
              <span>Buka Shift Baru</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="initialCash">Kas Awal (IDR)</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <FaMoneyBillWave className="text-gray-400" />
                </div>
                <Input
                  id="initialCash"
                  type="number"
                  placeholder="100000"
                  className="pl-10"
                  value={initialCash}
                  onChange={(e) => setInitialCash(e.target.value)}
                />
              </div>
              <p className="text-sm text-gray-500">Masukkan jumlah uang kas di awal shift</p>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsOpenShiftDialogOpen(false)}
              disabled={isLoading}
            >
              Batal
            </Button>
            <Button 
              onClick={openShift}
              disabled={isLoading || !initialCash}
              className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
            >
              {isLoading ? (
                <>
                  <span className="animate-spin mr-2">◌</span>
                  Memproses...
                </>
              ) : (
                'Konfirmasi & Buka Shift'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Close Shift Dialog */}
      <Dialog open={isCloseShiftDialogOpen} onOpenChange={setIsCloseShiftDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FaLock className="text-red-500" />
              <span>Tutup Shift</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="p-3 bg-gray-50 rounded-lg space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Kas awal:</span>
                <span className="font-medium">{currentShift ? formatIDR(currentShift.startCash) : '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Durasi shift:</span>
                <span className="font-medium">{calculateDuration()}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="finalCash">Kas Akhir (IDR)</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <FaMoneyBillWave className="text-gray-400" />
                </div>
                <Input
                  id="finalCash"
                  type="number"
                  placeholder="150000"
                  className="pl-10"
                  value={finalCash}
                  onChange={(e) => setFinalCash(e.target.value)}
                />
              </div>
              <p className="text-sm text-gray-500">Masukkan jumlah uang kas di akhir shift</p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="notes">Catatan (opsional)</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <FaReceipt className="text-gray-400" />
                </div>
                <Input
                  id="notes"
                  placeholder="Catatan untuk shift ini..."
                  className="pl-10"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsCloseShiftDialogOpen(false)}
              disabled={isLoading}
            >
              Batal
            </Button>
            <Button 
              variant="destructive"
              onClick={closeShift}
              disabled={isLoading || !finalCash}
            >
              {isLoading ? (
                <>
                  <span className="animate-spin mr-2">◌</span>
                  Memproses...
                </>
              ) : (
                'Konfirmasi & Tutup Shift'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ShiftManager;
