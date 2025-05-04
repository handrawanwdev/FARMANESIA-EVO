import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { 
  FaExchangeAlt, 
  FaCheckCircle, 
  FaTimesCircle, 
  FaClipboardList, 
  FaCalendarPlus,
  FaUserClock,
  FaHistory,
  FaSpinner
} from 'react-icons/fa';
import { useScheduleExchanges, ScheduleExchange } from '@/hooks/useScheduleExchanges';
import { useToast } from '@/components/ui/use-toast';
import axios from 'axios';

// Definisi tipe data
interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  imageUrl?: string;
}

interface Shift {
  id: string;
  employeeId: string;
  date: Date;
  startTime: string;
  endTime: string;
  department: string;
  location: string;
}

interface ExchangeRequest {
  id: string;
  requesterId: string;
  requesterShiftId: string;
  targetEmployeeId: string;
  targetShiftId: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reason: string;
  requestDate: Date;
  responseDate?: Date;
  responseNote?: string;
}

// Data dummy
const dummyEmployees: Employee[] = [
  { id: '1', name: 'Budi Santoso', role: 'Apoteker', department: 'Farmasi' },
  { id: '2', name: 'Sinta Dewi', role: 'Asisten Apoteker', department: 'Farmasi' },
  { id: '3', name: 'Rudi Hermawan', role: 'Kasir', department: 'Penjualan' },
  { id: '4', name: 'Anita Wijaya', role: 'Admin', department: 'Administrasi' },
  { id: '5', name: 'Denny Pratama', role: 'Kurir', department: 'Pengiriman' },
];

const dummyShifts: Shift[] = [
  { 
    id: 's1', 
    employeeId: '1', 
    date: new Date(2025, 4, 5), 
    startTime: '08:00', 
    endTime: '16:00', 
    department: 'Farmasi',
    location: 'Apotek Utama'
  },
  { 
    id: 's2', 
    employeeId: '1', 
    date: new Date(2025, 4, 7), 
    startTime: '12:00', 
    endTime: '20:00', 
    department: 'Farmasi',
    location: 'Apotek Utama'
  },
  { 
    id: 's3', 
    employeeId: '2', 
    date: new Date(2025, 4, 6), 
    startTime: '08:00', 
    endTime: '16:00', 
    department: 'Farmasi',
    location: 'Apotek Cabang'
  },
  { 
    id: 's4', 
    employeeId: '2', 
    date: new Date(2025, 4, 8), 
    startTime: '12:00', 
    endTime: '20:00', 
    department: 'Farmasi',
    location: 'Apotek Utama'
  },
  { 
    id: 's5', 
    employeeId: '3', 
    date: new Date(2025, 4, 5), 
    startTime: '08:00', 
    endTime: '16:00', 
    department: 'Penjualan',
    location: 'Kasir 1'
  },
  { 
    id: 's6', 
    employeeId: '3', 
    date: new Date(2025, 4, 8), 
    startTime: '12:00', 
    endTime: '20:00', 
    department: 'Penjualan',
    location: 'Kasir 2'
  },
  { 
    id: 's7', 
    employeeId: '4', 
    date: new Date(2025, 4, 6), 
    startTime: '08:00', 
    endTime: '16:00', 
    department: 'Administrasi',
    location: 'Kantor'
  },
  { 
    id: 's8', 
    employeeId: '5', 
    date: new Date(2025, 4, 7), 
    startTime: '09:00', 
    endTime: '17:00', 
    department: 'Pengiriman',
    location: 'Area Jakarta'
  },
];

const dummyExchangeRequests: ExchangeRequest[] = [
  {
    id: 'er1',
    requesterId: '1',
    requesterShiftId: 's1',
    targetEmployeeId: '2',
    targetShiftId: 's3',
    status: 'pending',
    reason: 'Ada keperluan keluarga mendadak',
    requestDate: new Date(2025, 4, 3)
  },
  {
    id: 'er2',
    requesterId: '3',
    requesterShiftId: 's5',
    targetEmployeeId: '4',
    targetShiftId: 's7',
    status: 'approved',
    reason: 'Menggantikan jadwal untuk keperluan kuliah',
    requestDate: new Date(2025, 4, 2),
    responseDate: new Date(2025, 4, 3),
    responseNote: 'Disetujui, saya bisa menggantikan'
  },
  {
    id: 'er3',
    requesterId: '2',
    requesterShiftId: 's4',
    targetEmployeeId: '1',
    targetShiftId: 's2',
    status: 'rejected',
    reason: 'Jadwal dokter',
    requestDate: new Date(2025, 4, 1),
    responseDate: new Date(2025, 4, 2),
    responseNote: 'Maaf, saya tidak bisa pada hari tersebut'
  },
  {
    id: 'er4',
    requesterId: '5',
    requesterShiftId: 's8',
    targetEmployeeId: '3',
    targetShiftId: 's6',
    status: 'cancelled',
    reason: 'Perlu mengantar orang tua ke rumah sakit',
    requestDate: new Date(2025, 4, 2),
    responseDate: new Date(2025, 4, 3)
  }
];

// Adapter untuk memetakan ScheduleExchange dari API ke format ExchangeRequest untuk UI
const mapExchangeToUI = (exchange: ScheduleExchange): ExchangeRequest => {
  return {
    id: exchange.id,
    requesterId: exchange.requesterId,
    requesterShiftId: exchange.originalScheduleId,
    targetEmployeeId: exchange.requesteeId,
    targetShiftId: exchange.proposedScheduleId || '',
    status: exchange.status.toLowerCase() as 'pending' | 'approved' | 'rejected' | 'cancelled',
    reason: exchange.reason || '',
    requestDate: exchange.createdAt,
    responseDate: exchange.updatedAt,
    responseNote: exchange.notes || exchange.rejectionReason
  };
};

const ScheduleExchangeView: React.FC = () => {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [currentTab, setCurrentTab] = useState<string>('requested');
  const [isNewRequestOpen, setIsNewRequestOpen] = useState(false);
  const [selectedExchangeRequest, setSelectedExchangeRequest] = useState<ExchangeRequest | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [employees, setEmployees] = useState<any[]>([]);
  const [userSchedules, setUserSchedules] = useState<any[]>([]);
  const [targetEmployeeSchedules, setTargetEmployeeSchedules] = useState<any[]>([]);
  
  // API integration
  const { 
    exchanges, 
    loading, 
    error,
    fetchUserRequests,
    fetchUserResponses,
    fetchExchanges,
    createExchange,
    updateExchangeStatus,
    deleteExchange
  } = useScheduleExchanges({ fetchOnMount: false });
  
  // New Request Form State
  const [formData, setFormData] = useState({
    shiftId: '',
    targetEmployeeId: '',
    targetShiftId: '',
    reason: ''
  });
  
  // Load data berdasarkan tab yang aktif
  useEffect(() => {
    if (session?.user?.id) {
      if (currentTab === 'requested') {
        fetchUserRequests();
      } else if (currentTab === 'received') {
        fetchUserResponses();
      } else {
        fetchExchanges();
      }
    }
  }, [currentTab, session, fetchUserRequests, fetchUserResponses, fetchExchanges]);
  
  // Mengambil daftar karyawan saat komponen dimount
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        // Try to make the API call with credentials, but don't throw if no session
        const response = await axios.get('/api/users', {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
          }
        });
        setEmployees(response.data);
      } catch (error) {
        console.error('Error fetching employees:', error);
        toast({
          title: 'Gagal mengambil data karyawan',
          description: "Menggunakan data dummy untuk sementara",
          variant: "destructive",
        });
        // Always fallback to dummy data on any error
        setEmployees(dummyEmployees);
      }
    };
    
    fetchEmployees();
  }, [toast, session]);
  
  // Mengambil jadwal user saat dialog new request dibuka
  useEffect(() => {
    const fetchUserSchedules = async () => {
      if (!isNewRequestOpen || !session?.user?.id) return;
      
      try {
        const response = await axios.get(`/api/schedule/user/${session.user.id}`);
        setUserSchedules(response.data.schedules);
      } catch (error) {
        console.error('Error fetching user schedules:', error);
        toast({
          title: 'Gagal mengambil jadwal',
          description: "Menggunakan data dummy untuk sementara",
          variant: "destructive",
        });
      }
    };
    
    fetchUserSchedules();
  }, [isNewRequestOpen, session, toast]);
  
  // Mengambil jadwal target employee saat dipilih
  useEffect(() => {
    const fetchTargetSchedules = async () => {
      if (!formData.targetEmployeeId) {
        setTargetEmployeeSchedules([]);
        return;
      }
      
      try {
        const response = await axios.get(`/api/schedule/user/${formData.targetEmployeeId}`);
        setTargetEmployeeSchedules(response.data.schedules);
      } catch (error) {
        console.error('Error fetching target schedules:', error);
        // Fallback ke data dummy secara otomatis
      }
    };
    
    fetchTargetSchedules();
  }, [formData.targetEmployeeId]);
  
  // Helper untuk mendapatkan data karyawan berdasarkan ID
  const getEmployee = (employeeId: string) => {
    // Cek data dari API terlebih dahulu
    const apiEmployee = employees.find(emp => emp.id === employeeId);
    if (apiEmployee) {
      return {
        id: apiEmployee.id,
        name: apiEmployee.name,
        role: apiEmployee.role || 'Staf',
        department: apiEmployee.department || 'Umum',
        imageUrl: apiEmployee.image
      };
    }
    
    // Fallback ke data dummy jika API belum berhasil
    return dummyEmployees.find(emp => emp.id === employeeId) || { 
      id: '', 
      name: 'Unknown', 
      role: '', 
      department: '' 
    };
  };
  
  // Helper untuk mendapatkan data shift berdasarkan ID
  const getShift = (shiftId: string) => {
    // Coba ambil dari jadwal user
    const userSchedule = userSchedules.find(s => s.id === shiftId);
    if (userSchedule) {
      return {
        id: userSchedule.id,
        employeeId: userSchedule.userId,
        date: new Date(userSchedule.startTime),
        startTime: format(new Date(userSchedule.startTime), 'HH:mm'),
        endTime: format(new Date(userSchedule.endTime), 'HH:mm'),
        department: userSchedule.department || 'Umum',
        location: userSchedule.location || 'Kantor Utama'
      };
    }
    
    // Coba ambil dari jadwal target
    const targetSchedule = targetEmployeeSchedules.find(s => s.id === shiftId);
    if (targetSchedule) {
      return {
        id: targetSchedule.id,
        employeeId: targetSchedule.userId,
        date: new Date(targetSchedule.startTime),
        startTime: format(new Date(targetSchedule.startTime), 'HH:mm'),
        endTime: format(new Date(targetSchedule.endTime), 'HH:mm'),
        department: targetSchedule.department || 'Umum',
        location: targetSchedule.location || 'Kantor Utama'
      };
    }
    
    return dummyShifts.find(shift => shift.id === shiftId);
  };
  
  // Filter requests berdasarkan tab
  const getFilteredRequests = (): ExchangeRequest[] => {
    // Jika data dari API tersedia, gunakan data tersebut
    if (exchanges && exchanges.length > 0) {
      return exchanges.map(mapExchangeToUI);
    }
    
    // Fallback ke data dummy
    const currentUserId = session?.user?.id || '1'; // Default to '1' for dummy data
    
    switch(currentTab) {
      case 'requested':
        return dummyExchangeRequests.filter(req => req.requesterId === currentUserId);
      case 'received':
        return dummyExchangeRequests.filter(req => req.targetEmployeeId === currentUserId);
      case 'all':
        return dummyExchangeRequests;
      default:
        return dummyExchangeRequests;
    }
  };
  
  // Handle klik detail
  const handleViewDetails = (request: ExchangeRequest) => {
    setSelectedExchangeRequest(request);
    setIsDetailsOpen(true);
  };
  
  // Render status badge
  const renderStatusBadge = (status: string) => {
    switch(status?.toLowerCase()) {
      case 'pending':
        return <Badge className="bg-blue-100 text-blue-700">Menunggu</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-700">Disetujui</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-700">Ditolak</Badge>;
      case 'cancelled':
        return <Badge className="bg-gray-100 text-gray-700">Dibatalkan</Badge>;
      default:
        return null;
    }
  };
  
  // Handle approve/reject
  const handleResponseRequest = async (requestId: string, response: 'approve' | 'reject', rejectionReason?: string) => {
    try {
      const status = response === 'approve' ? 'APPROVED' : 'REJECTED';
      await updateExchangeStatus(requestId, status, rejectionReason);
      
      toast({
        title: response === 'approve' ? 'Permintaan disetujui' : 'Permintaan ditolak',
        description: "Status pertukaran jadwal telah diperbarui",
        variant: "default",
      });
      
      setIsDetailsOpen(false);
      
      // Perbarui data
      if (currentTab === 'requested') {
        fetchUserRequests();
      } else if (currentTab === 'received') {
        fetchUserResponses();
      } else {
        fetchExchanges();
      }
    } catch (err) {
      console.error('Error responding to request:', err);
      toast({
        title: 'Gagal memperbarui status',
        description: "Terjadi kesalahan saat memperbarui status permintaan",
        variant: "destructive",
      });
    }
  };
  
  // Handle new request submit
  const handleSubmitNewRequest = async () => {
    if (!session?.user?.id) {
      toast({
        title: 'Tidak dapat membuat permintaan',
        description: "Anda harus login untuk membuat permintaan baru",
        variant: "destructive",
      });
      return;
    }
    
    try {
      await createExchange({
        originalScheduleId: formData.shiftId,
        proposedScheduleId: formData.targetShiftId || undefined,
        requesterId: session.user.id,
        requesteeId: formData.targetEmployeeId,
        reason: formData.reason
      });
      
      toast({
        title: 'Permintaan berhasil dibuat',
        description: "Permintaan pertukaran jadwal telah dibuat",
        variant: "default",
      });
      
      setIsNewRequestOpen(false);
      
      // Reset form
      setFormData({
        shiftId: '',
        targetEmployeeId: '',
        targetShiftId: '',
        reason: ''
      });
      
      // Refresh data
      fetchUserRequests();
    } catch (err) {
      console.error('Error creating exchange request:', err);
      toast({
        title: 'Gagal membuat permintaan',
        description: "Terjadi kesalahan saat membuat permintaan pertukaran jadwal",
        variant: "destructive",
      });
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center mb-4">
        <div className="flex items-center">
          <FaExchangeAlt className="mr-2 text-red-500 text-xl" />
          <div>
            <h2 className="text-xl font-bold text-gray-800">Pertukaran Jadwal</h2>
            <p className="text-gray-600">Kelola permintaan dan persetujuan pertukaran jadwal antar karyawan</p>
          </div>
        </div>
        
        <Button
          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
          onClick={() => setIsNewRequestOpen(true)}
        >
          <FaCalendarPlus className="mr-2" />
          Buat Permintaan Baru
        </Button>
      </div>
      
      <Card className="border border-red-100">
        <CardHeader>
          <Tabs defaultValue={currentTab} onValueChange={setCurrentTab}>
            <TabsList className="grid grid-cols-3 mb-2">
              <TabsTrigger
                value="requested"
                className={`${
                  currentTab === "requested" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                <FaUserClock className="mr-2" />
                Permintaan Saya
              </TabsTrigger>
              <TabsTrigger
                value="received"
                className={`${
                  currentTab === "received" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                <FaClipboardList className="mr-2" />
                Permintaan Masuk
              </TabsTrigger>
              <TabsTrigger
                value="all"
                className={`${
                  currentTab === "all" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                <FaHistory className="mr-2" />
                Semua Pertukaran
              </TabsTrigger>
            </TabsList>
            
            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center p-4">
                <FaSpinner className="animate-spin text-red-500 mr-2" />
                <span>Memuat data...</span>
              </div>
            )}
            
            {/* Error State */}
            {error && (
              <div className="bg-red-50 text-red-700 p-4 rounded-md">
                <p>Terjadi kesalahan saat memuat data. Silakan coba lagi nanti.</p>
              </div>
            )}
            
            <Table>
              <TableHeader>
                <TableRow className="bg-red-50">
                  <TableHead className="w-[250px]">Karyawan</TableHead>
                  <TableHead>Shift Asal</TableHead>
                  <TableHead>Shift Tujuan</TableHead>
                  <TableHead>Tanggal Permintaan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {getFilteredRequests().length > 0 ? (
                  getFilteredRequests().map(request => {
                    const requester = getEmployee(request.requesterId);
                    const targetEmployee = getEmployee(request.targetEmployeeId);
                    const requesterShift = getShift(request.requesterShiftId);
                    const targetShift = getShift(request.targetShiftId);
                    
                    return (
                      <TableRow key={request.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center">
                            <Avatar className="h-8 w-8 mr-2">
                              <AvatarImage src={requester.imageUrl} alt={requester.name} />
                              <AvatarFallback className="bg-gradient-to-r from-red-500 to-orange-400 text-white">
                                {requester.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div>{requester.name}</div>
                              <div className="text-xs text-gray-500">{requester.role}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {requesterShift && (
                            <div>
                              <div className="font-medium">
                                {format(requesterShift.date, 'EEE, d MMM yyyy', { locale: id })}
                              </div>
                              <div className="text-xs text-gray-500">
                                {requesterShift.startTime} - {requesterShift.endTime}
                              </div>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          {targetShift && (
                            <div>
                              <div className="font-medium">
                                {format(targetShift.date, 'EEE, d MMM yyyy', { locale: id })}
                              </div>
                              <div className="text-xs text-gray-500">
                                {targetShift.startTime} - {targetShift.endTime}
                              </div>
                              <div className="text-xs text-gray-500">
                                {targetEmployee.name}
                              </div>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          {format(request.requestDate, 'd MMM yyyy', { locale: id })}
                        </TableCell>
                        <TableCell>
                          {renderStatusBadge(request.status)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="border-red-100 hover:bg-red-50 hover:text-red-600"
                            onClick={() => handleViewDetails(request)}
                          >
                            Detail
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4 text-gray-500">
                      Tidak ada permintaan pertukaran jadwal ditemukan
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Tabs>
        </CardHeader>
        <CardContent>
        </CardContent>
      </Card>
      
      {/* Detail Request Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Detail Permintaan Pertukaran</DialogTitle>
          </DialogHeader>
          
          {selectedExchangeRequest && (
            <>
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-1">Status</h4>
                  <div className="text-lg">
                    {renderStatusBadge(selectedExchangeRequest.status)}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium mb-1">Karyawan Peminta</h4>
                    <div className="flex items-center">
                      <Avatar className="h-8 w-8 mr-2">
                        <AvatarImage src={getEmployee(selectedExchangeRequest.requesterId).imageUrl} alt={getEmployee(selectedExchangeRequest.requesterId).name} />
                        <AvatarFallback className="bg-gradient-to-r from-red-500 to-orange-400 text-white">
                          {getEmployee(selectedExchangeRequest.requesterId).name.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div>{getEmployee(selectedExchangeRequest.requesterId).name}</div>
                        <div className="text-xs text-gray-500">{getEmployee(selectedExchangeRequest.requesterId).role}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium mb-1">Karyawan Tujuan</h4>
                    <div className="flex items-center">
                      <Avatar className="h-8 w-8 mr-2">
                        <AvatarImage src={getEmployee(selectedExchangeRequest.targetEmployeeId).imageUrl} alt={getEmployee(selectedExchangeRequest.targetEmployeeId).name} />
                        <AvatarFallback className="bg-gradient-to-r from-red-500 to-orange-400 text-white">
                          {getEmployee(selectedExchangeRequest.targetEmployeeId).name.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div>{getEmployee(selectedExchangeRequest.targetEmployeeId).name}</div>
                        <div className="text-xs text-gray-500">{getEmployee(selectedExchangeRequest.targetEmployeeId).role}</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-md">
                  <div>
                    <h4 className="text-sm font-medium mb-1">Shift Asal</h4>
                    {getShift(selectedExchangeRequest.requesterShiftId) && (
                      <div>
                        <div className="font-medium">
                          {format(getShift(selectedExchangeRequest.requesterShiftId)!.date, 'EEEE, d MMM yyyy', { locale: id })}
                        </div>
                        <div className="text-sm">
                          {getShift(selectedExchangeRequest.requesterShiftId)!.startTime} - {getShift(selectedExchangeRequest.requesterShiftId)!.endTime}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {getShift(selectedExchangeRequest.requesterShiftId)!.location}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium mb-1">Shift Tujuan</h4>
                    {getShift(selectedExchangeRequest.targetShiftId) && (
                      <div>
                        <div className="font-medium">
                          {format(getShift(selectedExchangeRequest.targetShiftId)!.date, 'EEEE, d MMM yyyy', { locale: id })}
                        </div>
                        <div className="text-sm">
                          {getShift(selectedExchangeRequest.targetShiftId)!.startTime} - {getShift(selectedExchangeRequest.targetShiftId)!.endTime}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {getShift(selectedExchangeRequest.targetShiftId)!.location}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-1">Alasan Permintaan</h4>
                  <p className="bg-red-50 p-3 rounded-md text-gray-700">{selectedExchangeRequest.reason}</p>
                </div>
                
                {selectedExchangeRequest.responseNote && (
                  <div>
                    <h4 className="text-sm font-medium mb-1">Catatan Tanggapan</h4>
                    <p className="bg-blue-50 p-3 rounded-md text-gray-700">{selectedExchangeRequest.responseNote}</p>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                  <div>
                    <span className="font-medium">Tanggal Permintaan:</span>{' '}
                    {format(selectedExchangeRequest.requestDate, 'dd MMM yyyy HH:mm', { locale: id })}
                  </div>
                  
                  {selectedExchangeRequest.responseDate && (
                    <div>
                      <span className="font-medium">Tanggal Tanggapan:</span>{' '}
                      {format(selectedExchangeRequest.responseDate, 'dd MMM yyyy HH:mm', { locale: id })}
                    </div>
                  )}
                </div>
              </div>
              
              {selectedExchangeRequest.status === 'pending' && 
               session?.user?.id === selectedExchangeRequest.targetEmployeeId && (
                <DialogFooter className="flex space-x-2 mt-4">
                  <div className="flex flex-col gap-2 w-full mr-2">
                    <label className="text-sm font-medium">Alasan Penolakan (opsional)</label>
                    <Textarea 
                      className="border-red-100 resize-none h-20"
                      placeholder="Berikan alasan jika Anda menolak permintaan ini"
                      onChange={(e) => setRejectionReason(e.target.value)}
                      value={rejectionReason}
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    className="border-red-200 hover:bg-red-50"
                    onClick={() => handleResponseRequest(selectedExchangeRequest.id, 'reject', rejectionReason)}
                  >
                    <FaTimesCircle className="mr-2 text-red-500" />
                    Tolak
                  </Button>
                  <Button 
                    className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                    onClick={() => handleResponseRequest(selectedExchangeRequest.id, 'approve')}
                  >
                    <FaCheckCircle className="mr-2" />
                    Setujui
                  </Button>
                </DialogFooter>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
      
      {/* New Request Form Dialog */}
      <Dialog open={isNewRequestOpen} onOpenChange={setIsNewRequestOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Buat Permintaan Pertukaran Jadwal</DialogTitle>
            <DialogDescription>
              Isi formulir di bawah untuk meminta pertukaran jadwal dengan karyawan lain
            </DialogDescription>
          </DialogHeader>
          
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center p-4">
              <FaSpinner className="animate-spin text-red-500 mr-2" />
              <span>Memuat data...</span>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Shift Anda</label>
              <Select 
                value={formData.shiftId} 
                onValueChange={(value) => setFormData({...formData, shiftId: value})}
              >
                <SelectTrigger className="border-red-100 mt-1">
                  <SelectValue placeholder="Pilih shift Anda" />
                </SelectTrigger>
                <SelectContent>
                  {userSchedules
                    .map(schedule => (
                      <SelectItem key={schedule.id} value={schedule.id}>
                        {format(new Date(schedule.startTime), 'EEE, d MMM', { locale: id })} ({format(new Date(schedule.startTime), 'HH:mm')} - {format(new Date(schedule.endTime), 'HH:mm')})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Karyawan Tujuan</label>
              <Select 
                value={formData.targetEmployeeId} 
                onValueChange={(value) => setFormData({...formData, targetEmployeeId: value})}
              >
                <SelectTrigger className="border-red-100 mt-1">
                  <SelectValue placeholder="Pilih karyawan tujuan" />
                </SelectTrigger>
                <SelectContent>
                  {employees
                    .filter(employee => employee.id !== session?.user?.id)
                    .map(employee => (
                      <SelectItem key={employee.id} value={employee.id}>
                        {employee.name} ({employee.role})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Shift Tujuan</label>
              <Select 
                value={formData.targetShiftId} 
                onValueChange={(value) => setFormData({...formData, targetShiftId: value})}
                disabled={!formData.targetEmployeeId}
              >
                <SelectTrigger className="border-red-100 mt-1">
                  <SelectValue placeholder="Pilih shift tujuan" />
                </SelectTrigger>
                <SelectContent>
                  {targetEmployeeSchedules
                    .map(schedule => (
                      <SelectItem key={schedule.id} value={schedule.id}>
                        {format(new Date(schedule.startTime), 'EEE, d MMM', { locale: id })} ({format(new Date(schedule.startTime), 'HH:mm')} - {format(new Date(schedule.endTime), 'HH:mm')})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Alasan Permintaan</label>
              <Textarea 
                className="border-red-100 mt-1 resize-none"
                placeholder="Jelaskan alasan permintaan pertukaran jadwal"
                value={formData.reason}
                onChange={(e) => setFormData({...formData, reason: e.target.value})}
              />
            </div>
          </div>
          
          <DialogFooter className="mt-4">
            <Button 
              variant="outline" 
              className="border-red-200 hover:bg-red-50"
              onClick={() => setIsNewRequestOpen(false)}
            >
              Batal
            </Button>
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              onClick={handleSubmitNewRequest}
              disabled={!formData.shiftId || !formData.targetEmployeeId || !formData.reason || loading}
            >
              Kirim Permintaan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
    </div>
  );
};

export default ScheduleExchangeView;
