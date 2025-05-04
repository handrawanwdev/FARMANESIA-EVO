import React, { useState } from 'react';
import { FaMoneyBillWave, FaExclamationCircle, FaCheckCircle, FaTimes, FaUserClock, FaUserTie } from 'react-icons/fa';
import toast from 'react-hot-toast';

// Define work hours for shift validation
const WORK_HOURS = {
  start: 8, // 8 AM
  end: 16, // 4 PM
};

// Staff members for handover dropdown
const STAFF_MEMBERS = [
  { id: 1, name: 'Budi Santoso', role: 'Kasir (Shift Berikutnya)' },
  { id: 2, name: 'Dewi Anggraini', role: 'Kasir (Shift Berikutnya)' },
  { id: 3, name: 'Agus Wijaya', role: 'Supervisor' },
  { id: 4, name: 'Ratna Sari', role: 'Manager' },
];

interface ShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: ShiftData) => void;
  type: 'open' | 'close';
}

export interface ShiftData {
  cashAmount: number;
  reasonForEarlyClose?: string;
  handoverTo?: { id: number; name: string; role: string };
  handoverConfirmed?: boolean;
}

const ShiftModal: React.FC<ShiftModalProps> = ({ isOpen, onClose, onConfirm, type }) => {
  const [cashAmount, setCashAmount] = useState<string>('');
  const [reasonForEarlyClose, setReasonForEarlyClose] = useState<string>('');
  const [showEarlyCloseWarning, setShowEarlyCloseWarning] = useState<boolean>(false);
  const [selectedStaffId, setSelectedStaffId] = useState<number | null>(null);
  const [handoverConfirmed, setHandoverConfirmed] = useState<boolean>(false);
  
  // Check if shift is being closed early
  const isEarlyClose = (): boolean => {
    if (type !== 'close') return false;
    
    const currentHour = new Date().getHours();
    return currentHour < WORK_HOURS.end;
  }
  
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate cash amount
    if (!cashAmount || isNaN(parseFloat(cashAmount))) {
      toast.error('Jumlah uang kas harus diisi dengan angka yang valid');
      return;
    }
    
    // For closing shift, validate handover
    if (type === 'close') {
      // Require staff selection
      if (!selectedStaffId) {
        toast.error('Pilih karyawan penerima uang kas');
        return;
      }
      
      // Require handover confirmation
      if (!handoverConfirmed) {
        toast.error('Konfirmasi penyerahan uang kas diperlukan');
        return;
      }

      // Check if shift is being closed early and reason is required
      if (isEarlyClose() && !reasonForEarlyClose.trim()) {
        setShowEarlyCloseWarning(true);
        toast.error('Alasan penutupan shift lebih awal diperlukan');
        return;
      }
    }
    
    // Get selected staff member
    const handoverTo = selectedStaffId 
      ? STAFF_MEMBERS.find(staff => staff.id === selectedStaffId) 
      : undefined;
    
    // Submit the data
    onConfirm({
      cashAmount: parseFloat(cashAmount),
      reasonForEarlyClose: reasonForEarlyClose.trim() || undefined,
      handoverTo,
      handoverConfirmed: type === 'close' ? handoverConfirmed : undefined
    });
    
    // Reset form
    setCashAmount('');
    setReasonForEarlyClose('');
    setShowEarlyCloseWarning(false);
    setSelectedStaffId(null);
    setHandoverConfirmed(false);
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-6 py-4 flex justify-between items-center">
          <h3 className="text-lg font-bold">
            {type === 'open' ? 'Buka Shift' : 'Tutup Shift'}
          </h3>
          <button 
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
          >
            <FaTimes />
          </button>
        </div>
        
        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Cash amount input */}
          <div className="mb-4">
            <label htmlFor="cashAmount" className="block text-sm font-medium text-gray-700 mb-1">
              {type === 'open' ? 'Jumlah Uang Kas Awal' : 'Jumlah Uang Kas Akhir'}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">Rp</span>
              <input
                id="cashAmount"
                type="text"
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-300 focus:border-orange-400 outline-none"
                placeholder="0"
                value={cashAmount}
                onChange={(e) => setCashAmount(e.target.value)}
              />
              <FaMoneyBillWave className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>
          </div>
          
          {/* Cash handover section - only for closing shift */}
          {type === 'close' && (
            <div className="mb-4">
              <label htmlFor="handoverTo" className="block text-sm font-medium text-gray-700 mb-1">
                Serahkan Uang Kas Kepada
              </label>
              <div className="relative">
                <select
                  id="handoverTo"
                  className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-300 focus:border-orange-400 outline-none appearance-none bg-white"
                  value={selectedStaffId || ''}
                  onChange={(e) => setSelectedStaffId(e.target.value ? parseInt(e.target.value) : null)}
                >
                  <option value="">-- Pilih Penerima --</option>
                  {STAFF_MEMBERS.map(staff => (
                    <option key={staff.id} value={staff.id}>
                      {staff.name} ({staff.role})
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  {selectedStaffId && STAFF_MEMBERS.find(s => s.id === selectedStaffId)?.role.includes('Shift') 
                    ? <FaUserClock />
                    : <FaUserTie />
                  }
                </div>
              </div>
              
              {/* Handover confirmation */}
              <div className="flex items-start mt-3">
                <div className="flex items-center h-5">
                  <input
                    id="handoverConfirmed"
                    type="checkbox"
                    className="h-4 w-4 text-orange-500 border border-gray-300 rounded focus:ring-2 focus:ring-orange-300"
                    checked={handoverConfirmed}
                    onChange={(e) => setHandoverConfirmed(e.target.checked)}
                  />
                </div>
                <label htmlFor="handoverConfirmed" className="ml-2 text-sm text-gray-700">
                  Saya konfirmasi bahwa uang telah diserahterimakan kepada {selectedStaffId 
                    ? STAFF_MEMBERS.find(s => s.id === selectedStaffId)?.name 
                    : '[pilih karyawan]'
                  }
                </label>
              </div>
            </div>
          )}
          
          {/* Early close warning and reason */}
          {(showEarlyCloseWarning || (type === 'close' && isEarlyClose())) && (
            <div className="mb-4">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3 flex items-start">
                <FaExclamationCircle className="text-amber-500 mt-0.5 mr-2 flex-shrink-0" />
                <p className="text-sm text-amber-700">
                  Anda menutup shift sebelum jam kerja selesai (16:00). Harap berikan alasan.
                </p>
              </div>
              
              <label htmlFor="reasonForEarlyClose" className="block text-sm font-medium text-gray-700 mb-1">
                Alasan Tutup Shift Lebih Awal
              </label>
              <textarea
                id="reasonForEarlyClose"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-300 focus:border-orange-400 outline-none resize-none"
                rows={3}
                placeholder="Contoh: Pergantian shift dengan rekan kerja"
                value={reasonForEarlyClose}
                onChange={(e) => setReasonForEarlyClose(e.target.value)}
              />
            </div>
          )}
          
          {/* Info for shift open */}
          {type === 'open' && (
            <div className="mb-4 bg-blue-50 border border-blue-100 rounded-lg p-3 flex items-start">
              <FaCheckCircle className="text-blue-500 mt-0.5 mr-2 flex-shrink-0" />
              <p className="text-sm text-blue-700">
                Pastikan jumlah uang kas awal sesuai dengan uang yang ada di mesin kasir saat ini.
              </p>
            </div>
          )}
          
          {/* Actions */}
          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg hover:from-red-700 hover:to-orange-600 transition-colors shadow-sm"
            >
              Konfirmasi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShiftModal;
