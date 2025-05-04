import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

// Types for shift exchange data
interface ShiftExchange {
  id: string;
  employeeName: string;
  requestDate: string;
  originalShift: {
    date: string;
    time: string;
  };
  requestedShift: {
    date: string;
    time: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  isLate: boolean;
}

// Types for employee statistics
interface EmployeeStats {
  id: string;
  name: string;
  position: string;
  absenceCount: number;
  lateCount: number;
  shiftExchangeCount: number;
}

const ScheduleReportsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState('shift-exchanges');
  const [shiftExchanges, setShiftExchanges] = useState<ShiftExchange[]>([]);
  const [employeeStats, setEmployeeStats] = useState<EmployeeStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Mock data - in a real implementation, this would be an API call
    const mockShiftExchanges: ShiftExchange[] = [
      {
        id: '1',
        employeeName: 'Budi Santoso',
        requestDate: '2025-05-01T14:30:00Z',
        originalShift: {
          date: '2025-05-03',
          time: '08:00 - 16:00',
        },
        requestedShift: {
          date: '2025-05-04',
          time: '16:00 - 00:00',
        },
        status: 'approved',
        isLate: false,
      },
      {
        id: '2',
        employeeName: 'Dewi Pertiwi',
        requestDate: '2025-05-02T09:15:00Z',
        originalShift: {
          date: '2025-05-05',
          time: '16:00 - 00:00',
        },
        requestedShift: {
          date: '2025-05-06',
          time: '08:00 - 16:00',
        },
        status: 'pending',
        isLate: true,
      },
      {
        id: '3',
        employeeName: 'Ahmad Rizal',
        requestDate: '2025-05-02T11:45:00Z',
        originalShift: {
          date: '2025-05-04',
          time: '00:00 - 08:00',
        },
        requestedShift: {
          date: '2025-05-07',
          time: '16:00 - 00:00',
        },
        status: 'rejected',
        isLate: false,
      },
      {
        id: '4',
        employeeName: 'Siti Nurhaliza',
        requestDate: '2025-05-03T08:20:00Z',
        originalShift: {
          date: '2025-05-06',
          time: '08:00 - 16:00',
        },
        requestedShift: {
          date: '2025-05-08',
          time: '08:00 - 16:00',
        },
        status: 'approved',
        isLate: true,
      },
      {
        id: '5',
        employeeName: 'Rudi Hartono',
        requestDate: '2025-05-03T16:10:00Z',
        originalShift: {
          date: '2025-05-07',
          time: '16:00 - 00:00',
        },
        requestedShift: {
          date: '2025-05-09',
          time: '00:00 - 08:00',
        },
        status: 'pending',
        isLate: false,
      },
    ];

    const mockEmployeeStats: EmployeeStats[] = [
      {
        id: '1',
        name: 'Budi Santoso',
        position: 'Apoteker',
        absenceCount: 2,
        lateCount: 3,
        shiftExchangeCount: 4,
      },
      {
        id: '2',
        name: 'Dewi Pertiwi',
        position: 'Asisten Apoteker',
        absenceCount: 4,
        lateCount: 6,
        shiftExchangeCount: 5,
      },
      {
        id: '3',
        name: 'Ahmad Rizal',
        position: 'Kasir',
        absenceCount: 1,
        lateCount: 2,
        shiftExchangeCount: 3,
      },
      {
        id: '4',
        name: 'Siti Nurhaliza',
        position: 'Admin',
        absenceCount: 0,
        lateCount: 7,
        shiftExchangeCount: 2,
      },
      {
        id: '5',
        name: 'Rudi Hartono',
        position: 'Asisten Apoteker',
        absenceCount: 3,
        lateCount: 4,
        shiftExchangeCount: 6,
      },
      {
        id: '6',
        name: 'Nina Zahira',
        position: 'Admin',
        absenceCount: 5,
        lateCount: 1,
        shiftExchangeCount: 1,
      },
    ];

    // Simulate API call
    setTimeout(() => {
      setShiftExchanges(mockShiftExchanges);
      setEmployeeStats(mockEmployeeStats);
      setIsLoading(false);
    }, 500);
  }, []);

  // Prepare chart data for employee statistics
  const chartData = {
    labels: employeeStats.map(employee => employee.name),
    datasets: [
      {
        label: 'Jumlah Izin',
        data: employeeStats.map(employee => employee.absenceCount),
        backgroundColor: 'rgba(220, 38, 38, 0.7)', // red-600 with transparency
      },
      {
        label: 'Jumlah Terlambat',
        data: employeeStats.map(employee => employee.lateCount),
        backgroundColor: 'rgba(234, 88, 12, 0.7)', // orange-500 with transparency
      },
      {
        label: 'Jumlah Request Tukar Shift',
        data: employeeStats.map(employee => employee.shiftExchangeCount),
        backgroundColor: 'rgba(249, 115, 22, 0.7)', // orange-500 with transparency
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Statistik Karyawan',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0, // Only show whole numbers
        },
      },
    },
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved':
        return 'Disetujui';
      case 'pending':
        return 'Menunggu';
      case 'rejected':
        return 'Ditolak';
      default:
        return status;
    }
  };

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="border border-red-100 rounded-md p-8 bg-white flex justify-center items-center">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-red-500 border-r-transparent"></div>
            <p className="mt-2 text-gray-600">Memuat data laporan...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Laporan Jadwal & Kehadiran</h2>
      
      <Card className="border border-red-100 rounded-md p-4 bg-white mb-4">
        <Tabs
          defaultValue={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="grid grid-cols-2 mb-4">
            <TabsTrigger 
              value="shift-exchanges"
              className={`${
                activeTab === "shift-exchanges" 
                  ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                  : "bg-white hover:bg-red-50 hover:text-red-600"
              }`}
            >
              Pertukaran Shift
            </TabsTrigger>
            <TabsTrigger 
              value="employee-stats"
              className={`${
                activeTab === "employee-stats" 
                  ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                  : "bg-white hover:bg-red-50 hover:text-red-600"
              }`}
            >
              Statistik Karyawan
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="shift-exchanges">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-bold">Nama Karyawan</TableHead>
                    <TableHead className="font-bold">Tanggal Request</TableHead>
                    <TableHead className="font-bold">Shift Asal</TableHead>
                    <TableHead className="font-bold">Shift Tujuan</TableHead>
                    <TableHead className="font-bold">Status</TableHead>
                    <TableHead className="font-bold">Ketepatan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shiftExchanges.map((exchange) => (
                    <TableRow key={exchange.id}>
                      <TableCell className="font-medium">{exchange.employeeName}</TableCell>
                      <TableCell>
                        {format(parseISO(exchange.requestDate), 'dd MMM yyyy, HH:mm', { locale: id })}
                      </TableCell>
                      <TableCell>
                        {format(parseISO(exchange.originalShift.date), 'dd MMM yyyy', { locale: id })}
                        <br />
                        <span className="text-sm text-gray-500">{exchange.originalShift.time}</span>
                      </TableCell>
                      <TableCell>
                        {format(parseISO(exchange.requestedShift.date), 'dd MMM yyyy', { locale: id })}
                        <br />
                        <span className="text-sm text-gray-500">{exchange.requestedShift.time}</span>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(exchange.status)}`}>
                          {getStatusText(exchange.status)}
                        </span>
                      </TableCell>
                      <TableCell>
                        {exchange.isLate ? (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                            Terlambat
                          </span>
                        ) : (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                            Tepat Waktu
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          <TabsContent value="employee-stats">
            <div className="mb-6">
              <div className="h-80">
                <Bar options={chartOptions} data={chartData} />
              </div>
            </div>
            
            <div className="rounded-md border mt-8">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-bold">Nama Karyawan</TableHead>
                    <TableHead className="font-bold">Posisi</TableHead>
                    <TableHead className="font-bold">Jumlah Izin</TableHead>
                    <TableHead className="font-bold">Jumlah Terlambat</TableHead>
                    <TableHead className="font-bold">Jumlah Request Tukar Shift</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employeeStats
                    .sort((a, b) => 
                      (b.absenceCount + b.lateCount + b.shiftExchangeCount) - 
                      (a.absenceCount + a.lateCount + a.shiftExchangeCount)
                    )
                    .map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell className="font-medium">{employee.name}</TableCell>
                      <TableCell>{employee.position}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 inline-block w-8 text-center rounded-full text-xs font-medium ${employee.absenceCount > 3 ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                          {employee.absenceCount}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 inline-block w-8 text-center rounded-full text-xs font-medium ${employee.lateCount > 5 ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                          {employee.lateCount}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 inline-block w-8 text-center rounded-full text-xs font-medium ${employee.shiftExchangeCount > 4 ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                          {employee.shiftExchangeCount}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
      
      <Card className="border border-red-100 rounded-md p-4 bg-white">
        <h3 className="text-lg font-semibold mb-2">Ringkasan</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-lg p-4 border border-red-200">
            <h4 className="text-red-700 font-medium mb-2">Total Permintaan Tukar Shift</h4>
            <p className="text-2xl font-bold text-red-800">{shiftExchanges.length}</p>
            <div className="mt-2 text-sm">
              <span className="text-green-700 font-medium">
                {shiftExchanges.filter(e => e.status === 'approved').length} Disetujui
              </span>
              {' • '}
              <span className="text-yellow-700 font-medium">
                {shiftExchanges.filter(e => e.status === 'pending').length} Menunggu
              </span>
              {' • '}
              <span className="text-red-700 font-medium">
                {shiftExchanges.filter(e => e.status === 'rejected').length} Ditolak
              </span>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
            <h4 className="text-orange-700 font-medium mb-2">Keterlambatan Request</h4>
            <p className="text-2xl font-bold text-orange-800">
              {shiftExchanges.filter(e => e.isLate).length} / {shiftExchanges.length}
            </p>
            <div className="mt-2 text-sm text-orange-700">
              {Math.round((shiftExchanges.filter(e => e.isLate).length / shiftExchanges.length) * 100)}% permintaan diajukan terlambat
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-lg p-4 border border-yellow-200">
            <h4 className="text-yellow-700 font-medium mb-2">Karyawan Dengan Masalah Terbanyak</h4>
            {employeeStats.length > 0 && (
              <>
                <p className="text-lg font-bold text-yellow-800">
                  {employeeStats.sort((a, b) => 
                    (b.absenceCount + b.lateCount + b.shiftExchangeCount) - 
                    (a.absenceCount + a.lateCount + a.shiftExchangeCount)
                  )[0].name}
                </p>
                <div className="mt-2 text-sm">
                  <span className="text-red-700 font-medium">
                    {employeeStats.sort((a, b) => 
                      (b.absenceCount + b.lateCount + b.shiftExchangeCount) - 
                      (a.absenceCount + a.lateCount + a.shiftExchangeCount)
                    )[0].absenceCount} Izin
                  </span>
                  {' • '}
                  <span className="text-orange-700 font-medium">
                    {employeeStats.sort((a, b) => 
                      (b.absenceCount + b.lateCount + b.shiftExchangeCount) - 
                      (a.absenceCount + a.lateCount + a.shiftExchangeCount)
                    )[0].lateCount} Terlambat
                  </span>
                  {' • '}
                  <span className="text-yellow-700 font-medium">
                    {employeeStats.sort((a, b) => 
                      (b.absenceCount + b.lateCount + b.shiftExchangeCount) - 
                      (a.absenceCount + a.lateCount + a.shiftExchangeCount)
                    )[0].shiftExchangeCount} Tukar
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ScheduleReportsView;
