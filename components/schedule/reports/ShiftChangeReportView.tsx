import React, { useState } from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { 
  useShiftChanges,
  ShiftChange
} from '@/hooks/useAttendanceReports';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  FaUser, 
  FaCalendarAlt, 
  FaExchangeAlt, 
  FaInfo, 
  FaSearch,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaHourglassHalf
} from 'react-icons/fa';

interface DateRange {
  from: Date;
  to: Date;
}

interface ShiftChangeReportViewProps {
  dateRange: DateRange;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const ShiftChangeReportView: React.FC<ShiftChangeReportViewProps> = ({
  dateRange,
  isLoading: externalIsLoading,
  setIsLoading: setExternalIsLoading
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShiftChange, setSelectedShiftChange] = useState<ShiftChange | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  // Fetch data
  const { 
    shiftChanges, 
    isLoading: shiftChangesLoading, 
    error: shiftChangesError 
  } = useShiftChanges(dateRange);

  // Update external loading state
  React.useEffect(() => {
    setExternalIsLoading(shiftChangesLoading);
  }, [shiftChangesLoading, setExternalIsLoading]);

  // Filter data berdasarkan pencarian dan status
  const filteredShiftChanges = React.useMemo(() => {
    if (!shiftChanges) return [];
    
    return shiftChanges.filter(item => {
      const matchesSearch = (
        item.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.originalSchedule.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.newSchedule?.title && item.newSchedule.title.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      
      // Filter berdasarkan status jika ada
      const matchesStatus = !statusFilter || item.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [shiftChanges, searchQuery, statusFilter]);

  // Status badge renderer
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge className="bg-yellow-500 hover:bg-yellow-600 flex items-center gap-1">
            <FaHourglassHalf size={12} />
            <span>Menunggu</span>
          </Badge>
        );
      case 'APPROVED':
        return (
          <Badge className="bg-green-500 hover:bg-green-600 flex items-center gap-1">
            <FaCheckCircle size={12} />
            <span>Disetujui</span>
          </Badge>
        );
      case 'REJECTED':
        return (
          <Badge className="bg-red-500 hover:bg-red-600 flex items-center gap-1">
            <FaTimesCircle size={12} />
            <span>Ditolak</span>
          </Badge>
        );
      default:
        return <Badge className="bg-gray-500 hover:bg-gray-600">{status}</Badge>;
    }
  };

  // Render shift change details dialog
  const ShiftChangeDetailsDialog = () => {
    if (!selectedShiftChange) return null;

    return (
      <Dialog open={!!selectedShiftChange} onOpenChange={() => setSelectedShiftChange(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FaExchangeAlt />
              <span>Detail Pergantian Shift</span>
            </DialogTitle>
            <DialogDescription>
              {format(new Date(selectedShiftChange.requestDate), 'dd MMMM yyyy HH:mm', { locale: id })}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-500">Status</h4>
              <div className="mt-1">{renderStatusBadge(selectedShiftChange.status)}</div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-500">Karyawan</h4>
              <p className="font-medium">{selectedShiftChange.user.name}</p>
              <p className="text-sm text-gray-500">{selectedShiftChange.user.email}</p>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-500">Jadwal Asli</h4>
              <p className="font-medium">{selectedShiftChange.originalSchedule.title}</p>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <FaCalendarAlt size={12} />
                <span>
                  {format(new Date(selectedShiftChange.originalSchedule.startTime), 'dd MMM yyyy HH:mm', { locale: id })} - {format(new Date(selectedShiftChange.originalSchedule.endTime), 'HH:mm', { locale: id })}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">{selectedShiftChange.originalSchedule.location}</p>
            </div>

            {selectedShiftChange.newSchedule && (
              <div>
                <h4 className="text-sm font-medium text-gray-500">Jadwal Baru</h4>
                <p className="font-medium">{selectedShiftChange.newSchedule.title}</p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <FaCalendarAlt size={12} />
                  <span>
                    {format(new Date(selectedShiftChange.newSchedule.startTime), 'dd MMM yyyy HH:mm', { locale: id })} - {format(new Date(selectedShiftChange.newSchedule.endTime), 'HH:mm', { locale: id })}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{selectedShiftChange.newSchedule.location}</p>
              </div>
            )}

            {selectedShiftChange.reason && (
              <div>
                <h4 className="text-sm font-medium text-gray-500">Alasan</h4>
                <p className="text-gray-700">{selectedShiftChange.reason}</p>
              </div>
            )}

            {selectedShiftChange.status !== 'PENDING' && (
              <div>
                <h4 className="text-sm font-medium text-gray-500">Disetujui/Ditolak Oleh</h4>
                {selectedShiftChange.approver ? (
                  <div>
                    <p className="font-medium">{selectedShiftChange.approver.name}</p>
                    <p className="text-sm text-gray-500">{selectedShiftChange.approver.email}</p>
                    {selectedShiftChange.approvalDate && (
                      <p className="text-sm text-gray-500">
                        {format(new Date(selectedShiftChange.approvalDate), 'dd MMM yyyy HH:mm', { locale: id })}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500">-</p>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button onClick={() => setSelectedShiftChange(null)}>Tutup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  if (shiftChangesError) {
    return (
      <div className="border border-red-200 bg-red-50 rounded-md p-4 flex items-center gap-3">
        <FaExclamationTriangle className="text-red-500 text-xl" />
        <div>
          <h3 className="font-medium text-red-800">Terjadi kesalahan</h3>
          <p className="text-red-600">{shiftChangesError}</p>
          <p className="text-sm text-red-600 mt-1">Silahkan refresh halaman untuk mencoba lagi.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Search dan filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        <div className="flex-1 relative">
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
          <Input
            type="text"
            placeholder="Cari berdasarkan nama, email, atau judul jadwal..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={statusFilter === null ? "default" : "outline"}
            onClick={() => setStatusFilter(null)}
            className="min-w-[100px]"
          >
            Semua
          </Button>
          <Button
            variant={statusFilter === 'PENDING' ? "default" : "outline"}
            onClick={() => setStatusFilter('PENDING')}
            className="min-w-[100px]"
          >
            Menunggu
          </Button>
          <Button
            variant={statusFilter === 'APPROVED' ? "default" : "outline"}
            onClick={() => setStatusFilter('APPROVED')}
            className="min-w-[100px]"
          >
            Disetujui
          </Button>
          <Button
            variant={statusFilter === 'REJECTED' ? "default" : "outline"}
            onClick={() => setStatusFilter('REJECTED')}
            className="min-w-[100px]"
          >
            Ditolak
          </Button>
        </div>
      </div>

      {/* Tabel pergantian shift */}
      {shiftChangesLoading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : filteredShiftChanges.length > 0 ? (
        <Table>
          <TableCaption>
            Pergantian Shift: {format(dateRange.from, 'd MMMM yyyy', { locale: id })} - {format(dateRange.to, 'd MMMM yyyy', { locale: id })}
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal Request</TableHead>
              <TableHead>Karyawan</TableHead>
              <TableHead>Jadwal Asli</TableHead>
              <TableHead>Jadwal Baru</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Disetujui/Ditolak Oleh</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredShiftChanges.map((shiftChange) => (
              <TableRow key={shiftChange.id}>
                <TableCell>
                  {format(new Date(shiftChange.requestDate), 'dd MMM yyyy', { locale: id })}
                </TableCell>
                <TableCell>
                  <div className="font-medium">{shiftChange.user.name}</div>
                  <div className="text-xs text-gray-500">{shiftChange.user.email}</div>
                </TableCell>
                <TableCell>
                  <div className="font-medium">{shiftChange.originalSchedule.title}</div>
                  <div className="text-xs text-gray-500">
                    {format(new Date(shiftChange.originalSchedule.startTime), 'dd MMM HH:mm', { locale: id })} - {format(new Date(shiftChange.originalSchedule.endTime), 'HH:mm', { locale: id })}
                  </div>
                </TableCell>
                <TableCell>
                  {shiftChange.newSchedule ? (
                    <div>
                      <div className="font-medium">{shiftChange.newSchedule.title}</div>
                      <div className="text-xs text-gray-500">
                        {format(new Date(shiftChange.newSchedule.startTime), 'dd MMM HH:mm', { locale: id })} - {format(new Date(shiftChange.newSchedule.endTime), 'HH:mm', { locale: id })}
                      </div>
                    </div>
                  ) : (
                    <span className="text-gray-500">-</span>
                  )}
                </TableCell>
                <TableCell>{renderStatusBadge(shiftChange.status)}</TableCell>
                <TableCell>
                  {shiftChange.status !== 'PENDING' && shiftChange.approver ? (
                    <div>
                      <div className="font-medium">{shiftChange.approver.name}</div>
                      {shiftChange.approvalDate && (
                        <div className="text-xs text-gray-500">
                          {format(new Date(shiftChange.approvalDate), 'dd MMM yyyy', { locale: id })}
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-gray-500">-</span>
                  )}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedShiftChange(shiftChange)}
                  >
                    <FaInfo />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <div className="text-center p-8 text-gray-500">
          Tidak ada data pergantian shift yang sesuai dengan filter.
        </div>
      )}

      {/* Dialogs */}
      <ShiftChangeDetailsDialog />
    </div>
  );
};

export default ShiftChangeReportView;
