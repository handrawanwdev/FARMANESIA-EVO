import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FaUserClock, FaCalendarAlt, FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { format, startOfWeek, addDays, addWeeks, subWeeks, isSameDay } from 'date-fns';
import { id } from 'date-fns/locale';
import EmployeeShiftForm from './EmployeeShiftForm';
import ScheduleFormDialog from './ScheduleFormDialog';

// Interface untuk data dummy
interface EmployeeShift {
  id: string;
  employeeId: string;
  employeeName: string;
  date: Date;
  startTime: string;
  endTime: string;
  role: string;
  notes?: string;
}

interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
}

// Data dummy untuk contoh
const dummyEmployees: Employee[] = [
  { id: '1', name: 'Dr. Andi Wijaya', role: 'Dokter', department: 'Umum' },
  { id: '2', name: 'Sinta Permata', role: 'Apoteker', department: 'Farmasi' },
  { id: '3', name: 'Budi Santoso', role: 'Asisten Apoteker', department: 'Farmasi' },
  { id: '4', name: 'Maya Indah', role: 'Kasir', department: 'Penjualan' },
  { id: '5', name: 'Rudi Hartono', role: 'Admin', department: 'Administrasi' },
];

// Fungsi untuk menghasilkan shift dummy untuk minggu tertentu
const generateShiftsForWeek = (weekStart: Date): EmployeeShift[] => {
  const shifts: EmployeeShift[] = [];
  const shiftTypes = ['Pagi', 'Siang', 'Malam'];
  const shiftTimes = {
    'Pagi': { start: '08:00', end: '14:00' },
    'Siang': { start: '14:00', end: '20:00' },
    'Malam': { start: '20:00', end: '08:00' },
  };

  dummyEmployees.forEach(employee => {
    // Buat 3-5 shift acak untuk setiap karyawan dalam seminggu
    const shiftsCount = Math.floor(Math.random() * 3) + 3;
    const assignedDays = new Set<number>();

    for (let i = 0; i < shiftsCount; i++) {
      // Pilih hari yang belum ditugaskan untuk karyawan ini
      let dayIndex;
      do {
        dayIndex = Math.floor(Math.random() * 7);
      } while (assignedDays.has(dayIndex));
      assignedDays.add(dayIndex);

      // Pilih jenis shift
      const shiftType = shiftTypes[Math.floor(Math.random() * shiftTypes.length)];
      const shiftTime = shiftTimes[shiftType];

      shifts.push({
        id: `shift-${employee.id}-${dayIndex}`,
        employeeId: employee.id,
        employeeName: employee.name,
        date: addDays(weekStart, dayIndex),
        startTime: shiftTime.start,
        endTime: shiftTime.end,
        role: employee.role,
        notes: Math.random() > 0.7 ? 'Catatan penting untuk shift ini' : undefined,
      });
    }
  });

  return shifts;
};

const EmployeeScheduleView: React.FC = () => {
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [shifts, setShifts] = useState<EmployeeShift[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [useAdvancedForm, setUseAdvancedForm] = useState(true); // Default menggunakan form lanjutan
  const [currentEditShift, setCurrentEditShift] = useState<EmployeeShift | null>(null);
  
  useEffect(() => {
    // Simulasi mengambil data dari API
    const fetchShifts = async () => {
      // Dalam implementasi nyata, ini adalah panggilan API
      // const response = await fetch(`/api/schedule/employee?weekStart=${currentWeekStart.toISOString()}`);
      // const data = await response.json();
      // setShifts(data.shifts);
      
      // Untuk contoh, gunakan data dummy
      const dummyShifts = generateShiftsForWeek(currentWeekStart);
      setShifts(dummyShifts);
    };
    
    fetchShifts();
  }, [currentWeekStart]);

  // Filter shifts berdasarkan departemen
  const filteredShifts = selectedDepartment === 'all' 
    ? shifts 
    : shifts.filter(shift => {
        const employee = dummyEmployees.find(emp => emp.id === shift.employeeId);
        return employee?.department === selectedDepartment;
      });

  // Kelompokkan shift berdasarkan tanggal
  const shiftsByDay = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(currentWeekStart, i);
    return {
      date: day,
      shifts: filteredShifts.filter(shift => 
        format(new Date(shift.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
      )
    };
  });

  // Navigasi minggu
  const goToPreviousWeek = () => setCurrentWeekStart(subWeeks(currentWeekStart, 1));
  const goToNextWeek = () => setCurrentWeekStart(addWeeks(currentWeekStart, 1));
  const goToCurrentWeek = () => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));

  // Handlers for shift actions
  const handleAddShift = () => {
    setCurrentEditShift(null);
    setIsFormOpen(true);
  };

  const handleEditShift = (shift: EmployeeShift) => {
    setCurrentEditShift(shift);
    setIsFormOpen(true);
    // Untuk edit, gunakan form sederhana
    setUseAdvancedForm(false);
  };

  const handleDeleteShift = (shiftId: string) => {
    // Dalam implementasi nyata, ini akan memanggil API
    // await fetch(`/api/schedule/employee/${shiftId}`, { method: 'DELETE' });
    
    // Untuk contoh, hapus dari state lokal
    setShifts(shifts.filter(shift => shift.id !== shiftId));
  };

  const handleSaveShift = (shiftData: any) => {
    // Dalam implementasi nyata, ini akan memanggil API
    // const method = shiftData.id ? 'PUT' : 'POST';
    // const url = shiftData.id ? `/api/schedule/employee/${shiftData.id}` : '/api/schedule/employee';
    // const response = await fetch(url, {
    //   method,
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(shiftData)
    // });
    // const savedShift = await response.json();
    
    if (useAdvancedForm && shiftData.dateRange && !shiftData.id) {
      // Untuk form lanjutan dengan rentang tanggal
      const { from, to } = shiftData.dateRange;
      const offDays = shiftData.offDays || [];
      
      // Buat satu shift untuk setiap hari dalam rentang (kecuali hari libur)
      let currentDate = new Date(from);
      const newShifts: EmployeeShift[] = [];
      
      while (currentDate <= to) {
        // Jika hari ini bukan off day, buat shift
        if (!offDays.includes(currentDate.getDay())) {
          const newShift: EmployeeShift = {
            id: `shift-${Date.now()}-${newShifts.length}`,
            employeeId: shiftData.participants[0] || '', // Ambil peserta pertama
            employeeName: dummyEmployees.find(emp => emp.id === shiftData.participants[0])?.name || '',
            date: new Date(currentDate),
            startTime: shiftData.startTime,
            endTime: shiftData.endTime,
            role: dummyEmployees.find(emp => emp.id === shiftData.participants[0])?.role || '',
            notes: shiftData.notes || shiftData.description
          };
          newShifts.push(newShift);
        }
        
        // Pindah ke hari berikutnya
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      // Tambahkan semua shift baru ke state
      setShifts(prev => [...prev, ...newShifts]);
    } else {
      // Untuk form sederhana atau edit
      if (shiftData.id) {
        // Update existing shift
        setShifts(shifts.map(shift => 
          shift.id === shiftData.id 
            ? { ...shift, ...shiftData } 
            : shift
        ));
      } else {
        // Add new shift (single date)
        const newShift: EmployeeShift = {
          id: `shift-${Date.now()}`,
          employeeId: shiftData.employeeId,
          employeeName: dummyEmployees.find(emp => emp.id === shiftData.employeeId)?.name || '',
          date: shiftData.date || shiftData.dateRange?.from,
          startTime: shiftData.startTime,
          endTime: shiftData.endTime,
          role: dummyEmployees.find(emp => emp.id === shiftData.employeeId)?.role || '',
          notes: shiftData.notes
        };
        setShifts([...shifts, newShift]);
      }
    }

    // Close the form
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header dan Filter */}
      <div className="flex flex-wrap justify-between items-center gap-4 bg-white p-4 rounded-lg border border-red-100 shadow-sm">
        <div>
          <h3 className="text-2xl font-bold text-gray-800 flex items-center">
            <FaUserClock className="mr-2 text-red-500" /> Jadwal Karyawan
          </h3>
          <p className="text-gray-600">Kelola jadwal dan shift karyawan</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select
            value={selectedDepartment}
            onValueChange={setSelectedDepartment}
          >
            <SelectTrigger className="w-[180px] border-red-100">
              <SelectValue placeholder="Pilih Departemen" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Departemen</SelectItem>
              <SelectItem value="Umum">Umum</SelectItem>
              <SelectItem value="Farmasi">Farmasi</SelectItem>
              <SelectItem value="Penjualan">Penjualan</SelectItem>
              <SelectItem value="Administrasi">Administrasi</SelectItem>
            </SelectContent>
          </Select>
          
          <Button 
            className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
            onClick={handleAddShift}
          >
            <FaPlus className="mr-2" /> Tambah Shift
          </Button>
        </div>
      </div>
      
      {/* Navigasi Minggu */}
      <Card className="border border-red-100">
        <CardHeader className="pb-2 bg-gradient-to-r from-red-50 to-orange-50">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg flex items-center">
              <FaCalendarAlt className="mr-2 text-red-500" />
              Jadwal Mingguan
            </CardTitle>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={goToPreviousWeek}
                className="border-red-100 hover:bg-red-50"
              >
                Minggu Sebelumnya
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={goToCurrentWeek}
                className="border-red-100 hover:bg-red-50"
              >
                Minggu Ini
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={goToNextWeek}
                className="border-red-100 hover:bg-red-50"
              >
                Minggu Berikutnya
              </Button>
            </div>
          </div>
          
          <p className="text-sm text-gray-500 mt-1">
            {format(currentWeekStart, "d MMMM", { locale: id })} - {format(addDays(currentWeekStart, 6), "d MMMM yyyy", { locale: id })}
          </p>
        </CardHeader>
        
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-red-100 to-orange-100">
                  <TableHead className="font-bold">Karyawan</TableHead>
                  {shiftsByDay.map(day => (
                    <TableHead key={day.date.toString()} className="text-center min-w-[120px]">
                      <div className="font-bold">{format(day.date, "EEEE", { locale: id })}</div>
                      <div className="text-xs">{format(day.date, "d MMM", { locale: id })}</div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              
              <TableBody>
                {dummyEmployees
                  .filter(employee => selectedDepartment === 'all' || employee.department === selectedDepartment)
                  .map(employee => (
                    <TableRow key={employee.id} className="hover:bg-red-50">
                      <TableCell className="font-medium bg-gradient-to-r from-red-50 to-orange-50 shadow-sm">
                        <div className="font-semibold">{employee.name}</div>
                        <div className="text-xs text-gray-600">{employee.role}</div>
                      </TableCell>
                      
                      {shiftsByDay.map(day => {
                        const employeeShifts = day.shifts.filter(shift => shift.employeeId === employee.id);
                        return (
                          <TableCell key={day.date.toString()} className="text-center p-1">
                            {employeeShifts.length > 0 ? (
                              <div className="bg-white border border-red-100 rounded-md p-2 text-sm shadow-sm">
                                {employeeShifts.map(shift => (
                                  <div key={shift.id} className="mb-1 last:mb-0">
                                    <div className="font-semibold text-red-700">
                                      {shift.startTime} - {shift.endTime}
                                    </div>
                                    {shift.notes && (
                                      <div className="text-xs text-gray-600 mt-1 italic">{shift.notes}</div>
                                    )}
                                    <div className="flex justify-center space-x-2 mt-1">
                                      <button 
                                        className="text-red-500 hover:text-red-700 bg-red-50 p-1 rounded-full"
                                        onClick={() => handleEditShift(shift)}
                                      >
                                        <FaEdit size={12} />
                                      </button>
                                      <button 
                                        className="text-red-500 hover:text-red-700 bg-red-50 p-1 rounded-full"
                                        onClick={() => handleDeleteShift(shift.id)}
                                      >
                                        <FaTrash size={12} />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="h-10 flex items-center justify-center">
                                <span className="text-gray-400 text-sm">-</span>
                              </div>
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Ringkasan */}
      <Card className="border border-red-100">
        <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
          <CardTitle className="text-lg flex items-center">
            <FaUserClock className="mr-2 text-red-500" /> Ringkasan Minggu Ini
          </CardTitle>
        </CardHeader>
        <CardContent className="bg-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-r from-red-50 to-orange-50 p-4 rounded-lg border border-red-100 shadow-sm">
              <div className="font-semibold text-lg text-gray-800">Total Karyawan</div>
              <div className="text-3xl font-bold text-red-600">{dummyEmployees.length}</div>
            </div>
            
            <div className="bg-gradient-to-r from-red-50 to-orange-50 p-4 rounded-lg border border-red-100 shadow-sm">
              <div className="font-semibold text-lg text-gray-800">Total Shift</div>
              <div className="text-3xl font-bold text-red-600">{shifts.length}</div>
            </div>
            
            <div className="bg-gradient-to-r from-red-50 to-orange-50 p-4 rounded-lg border border-red-100 shadow-sm">
              <div className="font-semibold text-lg text-gray-800">Shift Minggu Ini</div>
              <div className="text-3xl font-bold text-red-600">
                {shifts.filter(shift => {
                  const shiftDate = new Date(shift.date);
                  const endOfWeek = addDays(currentWeekStart, 6);
                  return shiftDate >= currentWeekStart && shiftDate <= endOfWeek;
                }).length}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Form Dialog */}
      {isFormOpen && useAdvancedForm && (
        <ScheduleFormDialog
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveShift}
          editData={currentEditShift}
          locations={[
            { id: 'loc-1', name: 'Apotek Utama' },
            { id: 'loc-2', name: 'Gudang' },
            { id: 'loc-3', name: 'Kasir' },
            { id: 'loc-4', name: 'Ruang Periksa' }
          ]}
          employees={dummyEmployees}
        />
      )}
      
      {/* Legacy Form */}
      {isFormOpen && !useAdvancedForm && (
        <EmployeeShiftForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveShift}
          editData={currentEditShift}
          employees={dummyEmployees}
        />
      )}
    </div>
  );
};

export default EmployeeScheduleView;
