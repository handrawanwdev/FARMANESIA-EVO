import React, { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import './modal-styles.css';
import { FaCheckCircle, FaTimes, FaMoneyBillWave, FaUserClock, FaArrowRight, FaUser, FaUserTie, FaSpinner, FaPowerOff } from 'react-icons/fa';
import { format, parseISO } from 'date-fns';
import { ShiftIntegrationService, ShiftAPI } from '../services/shift-integration-service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// RadioGroup component (in case the UI component is not available)
const RadioGroup = ({ value, onValueChange, children }: { value: string, onValueChange: (value: any) => void, children: React.ReactNode }) => (
  <div className="space-y-4">{children}</div>
);

const RadioGroupItem = ({ value, id }: { value: string, id: string }) => (
  <input 
    type="radio" 
    value={value} 
    id={id} 
    checked={value === id} 
    onChange={(e) => e.currentTarget.checked}
    className="w-4 h-4 text-red-500 border-gray-300 focus:ring-red-500"
  />
);


/**
 * Helper function to format currency as Rupiah
 */
const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Helper function to safely format time strings
 */
const safeFormatTime = (timeValue: string | Date | null | undefined): string => {
  if (!timeValue) return '--:--';
  
  try {
    // If it's a Date object, format it to HH:mm
    if (timeValue instanceof Date) {
      return format(timeValue, 'HH:mm');
    }
    
    // If it's an ISO string, parse and format it
    if (typeof timeValue === 'string' && timeValue.includes('T')) {
      return format(new Date(timeValue), 'HH:mm');
    }
    
    // If it's already a time string like '08:00'
    if (typeof timeValue === 'string' && timeValue.length >= 5) {
      return timeValue.substring(0, 5);
    }
    
    return String(timeValue);
  } catch (error) {
    console.error('Error formatting time:', error);
    return '--:--';
  }
};

/**
 * Enhanced Shift Close Modal with integration to employee scheduling
 */
const EnhancedShiftCloseModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  // Financial data state
  const [shiftData, setShiftData] = useState({
    id: '',
    startTime: '',
    endTime: '',
    totalSales: 0,
    totalTransactions: 0,
    cashPayments: 0,
    cardPayments: 0,
    startingCash: 0,
    endingCash: 0
  });
  
  // Employee data state
  const [currentEmployee, setCurrentEmployee] = useState<any>(null);
  const [nextShiftEmployee, setNextShiftEmployee] = useState<any>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  
  // UI state
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [actualCash, setActualCash] = useState<string>('');
  const [cashDifference, setCashDifference] = useState<number>(0);
  const [handoverMethod, setHandoverMethod] = useState<'employee' | 'manager'>('employee');
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [managerName, setManagerName] = useState<string>('');
  const [customNote, setCustomNote] = useState<string>('');
  const [showConfirmation, setShowConfirmation] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  
  // Load shift and employee data
  useEffect(() => {
    if (isOpen) {
      const loadShiftData = async () => {
        try {
          setLoading(true);
          
          // Get active shift employee
          const activeShiftData = await ShiftIntegrationService.getActiveShiftEmployee();
          if (activeShiftData) {
            setCurrentEmployee(activeShiftData.employee);
            
            // Get shift financial data - using direct API call or mock data
            const financialData = await ShiftAPI.getShiftFinancials(activeShiftData.shift.id);
            setShiftData({
              id: activeShiftData.shift.id,
              startTime: activeShiftData.shift.startTime,
              endTime: activeShiftData.shift.endTime,
              totalSales: financialData.totalSales,
              totalTransactions: financialData.totalTransactions,
              cashPayments: financialData.cashPayments,
              cardPayments: financialData.cardPayments,
              startingCash: financialData.startingCash,
              endingCash: financialData.endingCash
            });
            
            // Initialize actual cash with the expected ending cash
            setActualCash(formatRupiah(financialData.endingCash));
          }
          
          // Get next shift employee (for handover)
          const nextEmployee = await ShiftIntegrationService.getNextShiftEmployee();
          if (nextEmployee) {
            setNextShiftEmployee(nextEmployee.employee);
            setSelectedEmployee(nextEmployee.employee.id);
          }
          
          // Get all employees for selection
          const allEmployees = await ShiftIntegrationService.getAllShiftEmployees();
          setEmployees(allEmployees);
        } catch (error) {
          console.error('Error loading shift data:', error);
          const { toast } = useToast();
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to load shift data"
          });
        } finally {
          setLoading(false);
        }
      };
      
      loadShiftData();
    } else {
      // Reset state when modal closes
      setStep(1);
      setShowConfirmation(false);
      setActualCash('');
      setCashDifference(0);
      setHandoverMethod('employee');
      setSelectedEmployee('');
      setManagerName('');
      setCustomNote('');
    }
  }, [isOpen]);
  
  // Calculate cash difference when actual cash changes
  useEffect(() => {
    const actualAmount = parseInt(actualCash.replace(/\D/g, '') || '0');
    setCashDifference(actualAmount - shiftData.endingCash);
  }, [actualCash, shiftData.endingCash]);
  
  // Handle manual input of cash with rupiah formatting
  const handleCashChange = (value: string) => {
    // Remove non-numeric characters
    const numericValue = value.replace(/\D/g, '');
    if (numericValue === '') {
      setActualCash('');
      return;
    }
    
    // Format as rupiah for display
    const formattedValue = formatRupiah(parseInt(numericValue));
    setActualCash(formattedValue);
  };
  
  // Handle next step
  const handleNextStep = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      // Show confirmation message before closing
      setShowConfirmation(true);
    }
  };
  
  // Handle previous step
  const handlePrevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };
  
  // Handle final confirmation
  const handleFinish = async () => {
    try {
      setSubmitting(true);
      
      const success = await ShiftIntegrationService.closeShift({
        shiftId: shiftData.id,
        actualCash: parseInt(actualCash.replace(/\D/g, '') || '0'),
        expectedCash: shiftData.endingCash,
        difference: cashDifference,
        handoverId: handoverMethod === 'employee' ? selectedEmployee : undefined,
        managerName: handoverMethod === 'manager' ? managerName : undefined,
        notes: customNote
      });
      
      if (success) {
        setSubmitting(false);
        setStep(1);
        setShowConfirmation(false);
        onClose();
        
        const { toast } = useToast();
        toast({
          title: "Success",
          description: "Shift closed successfully"
        });
      }
    } catch (error) {
      console.error('Error closing shift:', error);
      setSubmitting(false);
      
      const { toast } = useToast();
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to close shift"
      });
    }
  };
  
  if (!isOpen) return null;
  
  // Loading state
  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 animate-fadeIn p-4 sm:p-6">
        <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 text-center animate-scaleIn">
          <FaSpinner className="h-12 w-12 text-red-500 mx-auto mb-4 animate-spin" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">Memuat Data</h3>
          <p className="text-gray-600">Sedang memuat data shift...</p>
        </div>
      </div>
    );
  }
  
  // If showing final confirmation message
  if (showConfirmation) {
    return (
      <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 animate-fadeIn p-4 sm:p-6">
        <div className="bg-white rounded-xl shadow-lg w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden animate-scaleIn">
          <div className="bg-gradient-to-r from-red-600 to-red-500 p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 h-10 w-10 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <FaCheckCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Berhasil</h3>
                  <p className="text-xs text-white/80">Shift telah ditutup</p>
                </div>
              </div>
              <button onClick={() => setShowConfirmation(false)} className="text-white/80 hover:text-white">
                <FaTimes className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          <div className="p-6 text-center overflow-y-auto custom-scrollbar">
            <div className="mb-6">
              <FaCheckCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">Tutup Shift Berhasil</h3>
              <p className="text-gray-600">Uang kas telah diserahkan dan diverifikasi.</p>
            </div>
            
            <div className="bg-red-50 rounded-lg p-4 mb-6 text-left">
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-500">Total Penjualan:</span>
                <span className="text-sm font-medium">{formatRupiah(shiftData.totalSales)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-500">Kas Akhir:</span>
                <span className="text-sm font-medium">{actualCash}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200">
                <span className="text-sm text-gray-800 font-medium">Diterima oleh:</span>
                <span className="text-sm font-medium">
                  {handoverMethod === 'employee' 
                    ? employees.find(e => e.id === selectedEmployee)?.name || selectedEmployee
                    : managerName}
                </span>
              </div>
            </div>
            
            <Button 
              onClick={handleFinish}
              disabled={submitting}
              className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white mt-4"
            >
              {submitting ? (
                <>
                  <FaSpinner className="mr-2 h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                'Kembali ke Dashboard'
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 animate-fadeIn p-4 sm:p-6">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden animate-scaleIn">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-red-500 p-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 h-10 w-10 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <FaUserClock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Tutup Shift</h3>
                <p className="text-xs text-white/80">
                  {currentEmployee?.name || 'Kasir'} • {format(new Date(), 'dd MMM yyyy')}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white">
              <FaTimes className="h-5 w-5" />
            </button>
          </div>
        </div>
        
        {/* Progress indicator */}
        <div className="flex items-center p-4 bg-gray-50 border-b border-gray-200">
          <div className={`flex items-center justify-center h-8 w-8 rounded-full ${step >= 1 ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
            1
          </div>
          <div className={`flex-1 h-1 mx-2 ${step >= 2 ? 'bg-red-500' : 'bg-gray-200'}`}></div>
          <div className={`flex items-center justify-center h-8 w-8 rounded-full ${step >= 2 ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
            2
          </div>
          <div className={`flex-1 h-1 mx-2 ${step >= 3 ? 'bg-red-500' : 'bg-gray-200'}`}></div>
          <div className={`flex items-center justify-center h-8 w-8 rounded-full ${step >= 3 ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
            3
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {/* Step 1: Cash verification */}
          {step === 1 && (
            <div className="space-y-6">
              <h4 className="text-xl font-semibold text-gray-800">Verifikasi Kas</h4>
              <p className="text-gray-600">Masukkan jumlah kas yang ada di laci pada akhir shift.</p>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-500">Kas Awal</p>
                    <p className="text-lg font-medium">{formatRupiah(shiftData.startingCash)}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-500">Penjualan Tunai</p>
                    <p className="text-lg font-medium">{formatRupiah(shiftData.cashPayments)}</p>
                  </div>
                </div>
                
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <Label htmlFor="expectedCash" className="text-sm font-medium">Kas Akhir (Sistem)</Label>
                    <span className="text-lg font-semibold text-gray-900">
                      {formatRupiah(shiftData.endingCash)}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="actualCash" className="text-sm font-medium">Kas Akhir (Aktual)</Label>
                    <Input
                      id="actualCash"
                      value={actualCash}
                      onChange={(e) => handleCashChange(e.target.value)}
                      placeholder="Masukkan jumlah kas aktual"
                      className="border-red-200 focus:border-red-500 focus:ring-red-500"
                    />
                  </div>
                  
                  {actualCash && (
                    <div className={`mt-4 p-3 rounded-lg ${cashDifference === 0 ? 'bg-green-50 text-green-800' : cashDifference > 0 ? 'bg-blue-50 text-blue-800' : 'bg-red-50 text-red-800'}`}>
                      <p className="text-sm font-medium">
                        {cashDifference === 0
                          ? 'Kas sesuai ✓'
                          : cashDifference > 0
                            ? `Kelebihan kas: ${formatRupiah(cashDifference)}`
                            : `Kekurangan kas: ${formatRupiah(Math.abs(cashDifference))}`}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Step 2: Handover selection */}
          {step === 2 && (
            <div className="space-y-6">
              <h4 className="text-xl font-semibold text-gray-800">Serah Terima</h4>
              <p className="text-gray-600">Pilih kepada siapa kas akan diserahkan.</p>
              
              <RadioGroup value={handoverMethod} onValueChange={(value) => setHandoverMethod(value as 'employee' | 'manager')}>
                <div className="flex items-center space-x-2 mb-4">
                  <RadioGroupItem value="employee" id="employee" />
                  <Label htmlFor="employee" className="flex items-center">
                    <FaUser className="mr-2 text-red-500" />
                    Kasir Berikutnya
                  </Label>
                </div>
                
                {handoverMethod === 'employee' && (
                  <div className="pl-6 mb-4">
                    <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                      <SelectTrigger className="w-full border-red-200 focus:border-red-500 focus:ring-red-500">
                        <SelectValue placeholder="Pilih kasir" />
                      </SelectTrigger>
                      <SelectContent>
                        {nextShiftEmployee && (
                          <SelectItem value={nextShiftEmployee.id} className="font-medium text-red-600">
                            {nextShiftEmployee.name} (Shift Berikutnya)
                          </SelectItem>
                        )}
                        {employees
                          .filter(emp => emp.role === 'Kasir' || emp.role.toLowerCase() === 'cashier')
                          .filter(emp => !nextShiftEmployee || emp.id !== nextShiftEmployee.id)
                          .map(emp => (
                            <SelectItem key={emp.id} value={emp.id}>
                              {emp.name} ({emp.role})
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="manager" id="manager" />
                  <Label htmlFor="manager" className="flex items-center">
                    <FaUserTie className="mr-2 text-red-500" />
                    Manager / Supervisor
                  </Label>
                </div>
                
                {handoverMethod === 'manager' && (
                  <div className="pl-6 mt-4">
                    <Label htmlFor="managerName" className="text-sm">Nama Manager</Label>
                    <Input
                      id="managerName"
                      value={managerName}
                      onChange={(e) => setManagerName(e.target.value)}
                      placeholder="Masukkan nama manager"
                      className="mt-1 border-red-200 focus:border-red-500 focus:ring-red-500"
                    />
                  </div>
                )}
              </RadioGroup>
            </div>
          )}
          
          {/* Step 3: Notes */}
          {step === 3 && (
            <div className="space-y-6">
              <h4 className="text-xl font-semibold text-gray-800">Catatan</h4>
              <p className="text-gray-600">Tambahkan catatan atau keterangan (opsional).</p>
              
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h5 className="font-medium text-gray-800 mb-2">Ringkasan Shift</h5>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-500">Kasir</p>
                      <p className="font-medium">{currentEmployee?.name || 'Kasir'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Waktu</p>
                      <p className="font-medium">{safeFormatTime(shiftData.startTime)} - {safeFormatTime(shiftData.endTime)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Total Transaksi</p>
                      <p className="font-medium">{shiftData.totalTransactions}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Total Penjualan</p>
                      <p className="font-medium">{formatRupiah(shiftData.totalSales)}</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="notes" className="text-sm">Catatan Tambahan</Label>
                  <Textarea
                    id="notes"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="Masukkan catatan atau keterangan tambahan"
                    className="mt-1 h-24 border-red-200 focus:border-red-500 focus:ring-red-500"
                  />
                </div>
              </div>
            </div>
          )}
          
          {/* Navigation buttons */}
          <div className="flex justify-between mt-8">
            {step > 1 ? (
              <Button
                variant="outline"
                onClick={handlePrevStep}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                Kembali
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={onClose}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                Batal
              </Button>
            )}
            
            <Button
              onClick={handleNextStep}
              disabled={step === 1 && !actualCash || step === 2 && handoverMethod === 'employee' && !selectedEmployee || step === 2 && handoverMethod === 'manager' && !managerName}
              className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white"
            >
              {step === 3 ? 'Selesai' : 'Lanjut'}
              <FaArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedShiftCloseModal;
