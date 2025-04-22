import React, { useState, useEffect } from 'react';
import { FaUserClock, FaLock, FaUnlock, FaMoneyBillWave, FaReceipt, FaCalendarAlt, FaExchangeAlt, FaListAlt } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from './toast-fix';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import useModuleIntegration from '@/hooks/integration/use-module-integration';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ShiftManagerProps {
  userId: string;
  userName: string;
  onShiftUpdate?: (shiftStatus: boolean) => void;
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

const ShiftManager: React.FC<ShiftManagerProps> = ({ userId, userName, onShiftUpdate }) => {
  const [currentShift, setCurrentShift] = useState<ShiftData | null>(null);
  const [isOpenShiftDialogOpen, setIsOpenShiftDialogOpen] = useState(false);
  const [isCloseShiftDialogOpen, setIsCloseShiftDialogOpen] = useState(false);
  const [initialCash, setInitialCash] = useState<string>('');
  const [finalCash, setFinalCash] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [userSchedules, setUserSchedules] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('shift');
  
  // Import hook integrasi yang lengkap
  const { getScheduleData, saveShiftToSchedule, getActiveShift, getShiftHistory, branchId } = useModuleIntegration();
  
  // Load shift data dan jadwal dari modul terkait
  useEffect(() => {
    const loadData = async () => {
      try {
        // Periksa shift aktif dari API
        const activeShift = await getActiveShift(userId);
        if (activeShift) {
          setCurrentShift(activeShift);
        }
        
        // Ambil data jadwal dari modul jadwal
        const schedules = await getScheduleData(userId);
        setUserSchedules(schedules);
      } catch (error) {
        console.error('Error loading shift and schedule data:', error);
      }
    };
    
    loadData();
  }, [userId, getScheduleData, getActiveShift]);
  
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
        userName, // Tambahkan nama user
        startTime: new Date(),
        endTime: null,
        startCash: parseFloat(initialCash),
        endCash: null,
        status: 'active',
        branchId, // Tambahkan ID cabang
        notes: notes || ''
      };
      
      // Simpan ke localStorage dan server
      localStorage.setItem('currentShift', JSON.stringify(newShift));
      
      // Integrasi dengan modul jadwal dan API
      const success = await saveShiftToSchedule(newShift);
      
      if (!success) {
        toast.warning('Shift disimpan secara lokal, tetapi gagal tersinkronisasi dengan server.');
      }
      
      setCurrentShift(newShift);
      setIsOpenShiftDialogOpen(false);
      
      // Trigger callback untuk update status shift di parent component
      if (onShiftUpdate) {
        onShiftUpdate(true);
      }
      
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
        status: 'closed',
        notes: notes || ''
      };
      
      // Hitung metadata
      const shiftMetadata = {
        ...updatedShift,
        duration: getShiftDuration(updatedShift.startTime, updatedShift.endTime as Date),
        cashDifference: updatedShift.endCash - updatedShift.startCash
      };
      
      // Simpan ke localStorage
      localStorage.setItem('currentShift', JSON.stringify(updatedShift));
      localStorage.setItem(`closedShift_${updatedShift.id}`, JSON.stringify(shiftMetadata));
      
      // Integrasi dengan modul jadwal dan API
      const success = await saveShiftToSchedule(updatedShift);
      
      if (!success) {
        toast.warning('Shift disimpan secara lokal, tetapi gagal tersinkronisasi dengan server.');
      }
      
      setCurrentShift(null);
      setIsCloseShiftDialogOpen(false);
      
      // Trigger callback untuk update status shift di parent component
      if (onShiftUpdate) {
        onShiftUpdate(false);
      }
      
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
      <Tabs defaultValue="shift" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full mb-4">
          <TabsTrigger value="shift" className="flex-1">
            <FaUserClock className="mr-2" /> Shift Aktif
          </TabsTrigger>
          <TabsTrigger value="schedule" className="flex-1">
            <FaCalendarAlt className="mr-2" /> Jadwal Shift
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="shift">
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
                onClick={() => setIsCloseShiftDialogOpen(true)} 
                className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 border-none text-white"
              >
                <FaLock className="mr-2" size={14} />
                Tutup Shift
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-4 bg-gray-50 rounded-lg text-center border border-gray-200">
                <div className="flex justify-center mb-2">
                  <FaUserClock className="text-gray-400" size={36} />
                </div>
                <h3 className="text-gray-800 font-medium mb-1">Tidak Ada Shift Aktif</h3>
                <p className="text-gray-500 text-sm mb-3">
                  Buka shift baru untuk mulai mencatat transaksi kasir
                </p>
                <Button 
                  onClick={() => setIsOpenShiftDialogOpen(true)} 
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 border-none text-white"
                  size="sm"
                >
                  <FaUnlock className="mr-2" size={12} />
                  Buka Shift Baru
                </Button>
              </div>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="schedule">
          <h3 className="flex items-center gap-2 font-bold text-gray-800 mb-3">
            <FaCalendarAlt className="text-red-500" />
            <span>Jadwal Shift</span>
          </h3>
          
          <div className="space-y-3">
            {userSchedules.length > 0 ? (
              <div className="grid gap-2">
                {userSchedules.map((schedule, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-gray-800">{schedule.name}</p>
                      <span className="bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                        {schedule.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                      </span>
                    </div>
                    <div className="text-xs space-y-1 text-gray-500">
                      <div className="flex items-center gap-1">
                        <FaUserClock className="text-gray-400" size={10} />
                        <span>{schedule.startTime} - {schedule.endTime}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FaCalendarAlt className="text-gray-400" size={10} />
                        <span>{schedule.days.join(', ')}</span>
                      </div>
                      {schedule.cashAmount && (
                        <div className="flex items-center gap-1">
                          <FaMoneyBillWave className="text-gray-400" size={10} />
                          <span>Kas: {formatIDR(schedule.cashAmount)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-gray-500 text-sm">Tidak ada jadwal shift tersedia</p>
              </div>
            )}
            
            <div className="pt-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full text-gray-600 border-gray-300 hover:bg-gray-100"
                onClick={() => window.open('/schedule', '_blank')}
              >
                <FaListAlt className="mr-2" size={14} />
                Lihat Semua Jadwal Shift
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      
      {/* Open Shift Dialog */}
      <Dialog open={isOpenShiftDialogOpen} onOpenChange={setIsOpenShiftDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FaUnlock className="text-red-500" />
              <span>Buka Shift Baru</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <Label htmlFor="initialCash" className="block text-sm font-medium text-gray-700 mb-1">
              Jumlah Kas Awal
            </Label>
            <div className="relative mt-1 rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">Rp</span>
              </div>
              <Input
                type="text"
                name="initialCash"
                id="initialCash"
                className="pl-10 pr-12 border-gray-300 focus:ring-red-500 focus:border-red-500"
                placeholder="0"
                value={initialCash}
                onChange={(e) => setInitialCash(e.target.value)}
              />
            </div>
            
            <p className="mt-2 text-sm text-gray-500">
              Masukkan jumlah kas awal untuk memulai shift baru
            </p>
          </div>
          
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpenShiftDialogOpen(false)}
              className="border-gray-300 text-gray-700"
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={openShift}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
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
          
          <div className="py-4">
            <div className="mb-4">
              <Label htmlFor="finalCash" className="block text-sm font-medium text-gray-700 mb-1">
                Jumlah Kas Akhir
              </Label>
              <div className="relative mt-1 rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">Rp</span>
                </div>
                <Input
                  type="text"
                  name="finalCash"
                  id="finalCash"
                  className="pl-10 pr-12 border-gray-300 focus:ring-red-500 focus:border-red-500"
                  placeholder="0"
                  value={finalCash}
                  onChange={(e) => setFinalCash(e.target.value)}
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Catatan (Opsional)
              </Label>
              <textarea
                id="notes"
                rows={3}
                className="w-full rounded-md border-gray-300 shadow-sm focus:ring-red-500 focus:border-red-500"
                placeholder="Tambahkan catatan terkait shift ini..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            
            {currentShift && (
              <div className="mt-4 p-3 bg-gray-50 rounded-md text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-gray-500">Kas Awal:</span>
                    <div className="font-medium">{formatIDR(currentShift.startCash)}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Durasi Shift:</span>
                    <div className="font-medium">{calculateDuration()}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCloseShiftDialogOpen(false)}
              className="border-gray-300 text-gray-700"
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={closeShift}
              className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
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
