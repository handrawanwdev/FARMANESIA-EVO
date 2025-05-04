import React, { useState } from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { 
  useAttendanceLogs, 
  useAttendanceSummary, 
  useUserAttendanceLogs,
  AttendanceLog,
  AttendanceSummary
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  FaUser, 
  FaCalendarCheck, 
  FaCalendarTimes, 
  FaClock, 
  FaInfo, 
  FaSearch,
  FaExclamationTriangle,
  FaCheck
} from 'react-icons/fa';

interface DateRange {
  from: Date;
  to: Date;
}

interface AttendanceReportViewProps {
  dateRange: DateRange;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const AttendanceReportView: React.FC<AttendanceReportViewProps> = ({
  dateRange,
  isLoading: externalIsLoading,
  setIsLoading: setExternalIsLoading
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [selectedLog, setSelectedLog] = useState<AttendanceLog | null>(null);
  const [detailsTab, setDetailsTab] = useState<'summary' | 'logs'>('summary');

  // Fetch data
  const { summaryData, isLoading: summaryLoading, error: summaryError } = useAttendanceSummary(dateRange);
  const { attendanceLogs, isLoading: logsLoading, error: logsError } = useAttendanceLogs(dateRange);
  const { userLogs, isLoading: userLogsLoading } = useUserAttendanceLogs(selectedUser || '', dateRange);

  // Update external loading state
  React.useEffect(() => {
    setExternalIsLoading(summaryLoading || logsLoading || userLogsLoading);
  }, [summaryLoading, logsLoading, userLogsLoading, setExternalIsLoading]);

  // Filter data berdasarkan pencarian
  const filteredSummary = React.useMemo(() => {
    if (!summaryData) return [];
    
    return summaryData.filter(item => 
      item.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [summaryData, searchQuery]);

  const filteredLogs = React.useMemo(() => {
    if (!attendanceLogs) return [];
    
    return attendanceLogs.filter(log => 
      log.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.schedule?.title && log.schedule.title.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [attendanceLogs, searchQuery]);

  // Status badge renderer
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'PRESENT':
        return <Badge className="bg-green-500 hover:bg-green-600">Hadir</Badge>;
      case 'ABSENT':
        return <Badge className="bg-red-500 hover:bg-red-600">Tidak Hadir</Badge>;
      case 'LATE':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Terlambat</Badge>;
      case 'EARLY_LEAVE':
        return <Badge className="bg-orange-500 hover:bg-orange-600">Pulang Awal</Badge>;
      case 'LEAVE':
        return <Badge className="bg-blue-500 hover:bg-blue-600">Cuti</Badge>;
      default:
        return <Badge className="bg-gray-500 hover:bg-gray-600">{status}</Badge>;
    }
  };

  // Render user details dialog
  const UserDetailsDialog = () => {
    if (!selectedUser) return null;

    const userSummary = summaryData?.find(item => item.user.id === selectedUser);
    const userName = userSummary?.user.name || 'Karyawan';

    return (
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FaUser />
              <span>Detail Kehadiran: {userName}</span>
            </DialogTitle>
            <DialogDescription>
              Periode: {format(dateRange.from, 'd MMMM yyyy', { locale: id })} - {format(dateRange.to, 'd MMMM yyyy', { locale: id })}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="summary" value={detailsTab} onValueChange={(value) => setDetailsTab(value as 'summary' | 'logs')}>
            <TabsList className="mb-4">
              <TabsTrigger value="summary">Ringkasan</TabsTrigger>
              <TabsTrigger value="logs">Detail Log</TabsTrigger>
            </TabsList>

            <TabsContent value="summary">
              {userSummary ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="border rounded-md p-4 flex flex-col">
                    <div className="text-sm text-gray-500 mb-1">Total Hari</div>
                    <div className="text-2xl font-bold flex items-center gap-2">
                      <FaCalendarCheck className="text-blue-500" />
                      {userSummary.totalDays} Hari
                    </div>
                  </div>

                  <div className="border rounded-md p-4 flex flex-col">
                    <div className="text-sm text-gray-500 mb-1">Hadir</div>
                    <div className="text-2xl font-bold flex items-center gap-2">
                      <FaCheck className="text-green-500" />
                      {userSummary.present} Hari
                    </div>
                    <div className="text-sm text-gray-500 mt-2">
                      {((userSummary.present / userSummary.totalDays) * 100).toFixed(1)}% dari total hari
                    </div>
                  </div>

                  <div className="border rounded-md p-4 flex flex-col">
                    <div className="text-sm text-gray-500 mb-1">Terlambat</div>
                    <div className="text-2xl font-bold flex items-center gap-2">
                      <FaClock className="text-yellow-500" />
                      {userSummary.late} Kali
                    </div>
                    <div className="text-sm text-gray-500 mt-2">
                      Total: {Math.floor(userSummary.totalLateMinutes / 60)} jam {userSummary.totalLateMinutes % 60} menit
                    </div>
                  </div>

                  <div className="border rounded-md p-4 flex flex-col">
                    <div className="text-sm text-gray-500 mb-1">Pulang Awal</div>
                    <div className="text-2xl font-bold flex items-center gap-2">
                      <FaClock className="text-orange-500" />
                      {userSummary.earlyLeave} Kali
                    </div>
                    <div className="text-sm text-gray-500 mt-2">
                      Total: {Math.floor(userSummary.totalEarlyLeaveMinutes / 60)} jam {userSummary.totalEarlyLeaveMinutes % 60} menit
                    </div>
                  </div>

                  <div className="border rounded-md p-4 flex flex-col">
                    <div className="text-sm text-gray-500 mb-1">Tidak Hadir</div>
                    <div className="text-2xl font-bold flex items-center gap-2">
                      <FaCalendarTimes className="text-red-500" />
                      {userSummary.absent} Hari
                    </div>
                    <div className="text-sm text-gray-500 mt-2">
                      {((userSummary.absent / userSummary.totalDays) * 100).toFixed(1)}% dari total hari
                    </div>
                  </div>

                  <div className="border rounded-md p-4 flex flex-col">
                    <div className="text-sm text-gray-500 mb-1">Cuti</div>
                    <div className="text-2xl font-bold flex items-center gap-2">
                      <FaCalendarCheck className="text-blue-500" />
                      {userSummary.leave} Hari
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex justify-center items-center h-40">
                  <Skeleton className="h-10 w-full max-w-md" />
                </div>
              )}
            </TabsContent>

            <TabsContent value="logs">
              {userLogsLoading ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : userLogs && userLogs.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Jadwal</TableHead>
                      <TableHead>Check In</TableHead>
                      <TableHead>Check Out</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Keterlambatan</TableHead>
                      <TableHead>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>{format(new Date(log.date), 'dd MMM yyyy', { locale: id })}</TableCell>
                        <TableCell>
                          {log.schedule ? (
                            <div>
                              <div className="font-medium">{log.schedule.title}</div>
                              <div className="text-xs text-gray-500">
                                {format(new Date(log.scheduledStartTime!), 'HH:mm', { locale: id })} - {format(new Date(log.scheduledEndTime!), 'HH:mm', { locale: id })}
                              </div>
                            </div>
                          ) : 'Tidak ada jadwal'}
                        </TableCell>
                        <TableCell>
                          {log.checkInTime ? (
                            format(new Date(log.checkInTime), 'HH:mm', { locale: id })
                          ) : '-'}
                        </TableCell>
                        <TableCell>
                          {log.checkOutTime ? (
                            format(new Date(log.checkOutTime), 'HH:mm', { locale: id })
                          ) : '-'}
                        </TableCell>
                        <TableCell>{renderStatusBadge(log.status)}</TableCell>
                        <TableCell>
                          {log.status === 'LATE' ? (
                            <span className="text-yellow-600">
                              {Math.floor(log.lateMinutes / 60)}j {log.lateMinutes % 60}m
                            </span>
                          ) : log.status === 'EARLY_LEAVE' ? (
                            <span className="text-orange-600">
                              {Math.floor(log.earlyLeaveMinutes / 60)}j {log.earlyLeaveMinutes % 60}m
                            </span>
                          ) : '-'}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedLog(log)}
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
                  Tidak ada data kehadiran untuk periode ini.
                </div>
              )}
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button onClick={() => setSelectedUser(null)}>Tutup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  // Log details dialog
  const LogDetailsDialog = () => {
    if (!selectedLog) return null;

    return (
      <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Detail Kehadiran</DialogTitle>
            <DialogDescription>
              {format(new Date(selectedLog.date), 'dd MMMM yyyy', { locale: id })}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-500">Karyawan</h4>
              <p className="font-medium">{selectedLog.user.name}</p>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-500">Status</h4>
              <div>{renderStatusBadge(selectedLog.status)}</div>
            </div>

            {selectedLog.schedule && (
              <div>
                <h4 className="text-sm font-medium text-gray-500">Jadwal</h4>
                <p className="font-medium">{selectedLog.schedule.title}</p>
                <p className="text-sm text-gray-500">{selectedLog.schedule.location}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Jadwal Masuk</h4>
                <p>
                  {selectedLog.scheduledStartTime
                    ? format(new Date(selectedLog.scheduledStartTime), 'HH:mm', { locale: id })
                    : '-'}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">Jadwal Keluar</h4>
                <p>
                  {selectedLog.scheduledEndTime
                    ? format(new Date(selectedLog.scheduledEndTime), 'HH:mm', { locale: id })
                    : '-'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Check In</h4>
                <p>
                  {selectedLog.checkInTime
                    ? format(new Date(selectedLog.checkInTime), 'HH:mm', { locale: id })
                    : '-'}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">Check Out</h4>
                <p>
                  {selectedLog.checkOutTime
                    ? format(new Date(selectedLog.checkOutTime), 'HH:mm', { locale: id })
                    : '-'}
                </p>
              </div>
            </div>

            {(selectedLog.status === 'LATE' && selectedLog.lateMinutes > 0) && (
              <div>
                <h4 className="text-sm font-medium text-gray-500">Keterlambatan</h4>
                <p className="text-yellow-600">
                  {Math.floor(selectedLog.lateMinutes / 60)} jam {selectedLog.lateMinutes % 60} menit
                </p>
              </div>
            )}

            {(selectedLog.status === 'EARLY_LEAVE' && selectedLog.earlyLeaveMinutes > 0) && (
              <div>
                <h4 className="text-sm font-medium text-gray-500">Pulang Awal</h4>
                <p className="text-orange-600">
                  {Math.floor(selectedLog.earlyLeaveMinutes / 60)} jam {selectedLog.earlyLeaveMinutes % 60} menit
                </p>
              </div>
            )}

            {selectedLog.notes && (
              <div>
                <h4 className="text-sm font-medium text-gray-500">Catatan</h4>
                <p className="text-gray-700">{selectedLog.notes}</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button onClick={() => setSelectedLog(null)}>Tutup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  if (summaryError || logsError) {
    return (
      <div className="border border-red-200 bg-red-50 rounded-md p-4 flex items-center gap-3">
        <FaExclamationTriangle className="text-red-500 text-xl" />
        <div>
          <h3 className="font-medium text-red-800">Terjadi kesalahan</h3>
          <p className="text-red-600">{summaryError || logsError}</p>
          <p className="text-sm text-red-600 mt-1">Silahkan refresh halaman untuk mencoba lagi.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Search dan filter */}
      <div className="mb-4 relative">
        <FaSearch className="absolute left-3 top-3 text-gray-400" />
        <Input
          type="text"
          placeholder="Cari berdasarkan nama, email, atau judul jadwal..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Content berdasarkan tab */}
      <Tabs defaultValue="summary">
        <TabsList className="mb-4">
          <TabsTrigger value="summary">Ringkasan</TabsTrigger>
          <TabsTrigger value="logs">Detail Log</TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          {summaryLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredSummary.length > 0 ? (
            <Table>
              <TableCaption>Ringkasan Kehadiran: {format(dateRange.from, 'd MMMM yyyy', { locale: id })} - {format(dateRange.to, 'd MMMM yyyy', { locale: id })}</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Karyawan</TableHead>
                  <TableHead>Total Hari</TableHead>
                  <TableHead>Hadir</TableHead>
                  <TableHead>Terlambat</TableHead>
                  <TableHead>Pulang Awal</TableHead>
                  <TableHead>Tidak Hadir</TableHead>
                  <TableHead>Cuti</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSummary.map((item: AttendanceSummary) => (
                  <TableRow key={item.user.id}>
                    <TableCell>
                      <div className="font-medium">{item.user.name}</div>
                      <div className="text-sm text-gray-500">{item.user.email}</div>
                    </TableCell>
                    <TableCell>{item.totalDays}</TableCell>
                    <TableCell>
                      <div className="font-medium text-green-600">{item.present}</div>
                      <div className="text-xs text-gray-500">
                        {((item.present / item.totalDays) * 100).toFixed(1)}%
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-yellow-600">{item.late}</div>
                      {item.totalLateMinutes > 0 && (
                        <div className="text-xs text-gray-500">
                          {Math.floor(item.totalLateMinutes / 60)}j {item.totalLateMinutes % 60}m
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-orange-600">{item.earlyLeave}</div>
                      {item.totalEarlyLeaveMinutes > 0 && (
                        <div className="text-xs text-gray-500">
                          {Math.floor(item.totalEarlyLeaveMinutes / 60)}j {item.totalEarlyLeaveMinutes % 60}m
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-red-600">{item.absent}</div>
                      <div className="text-xs text-gray-500">
                        {((item.absent / item.totalDays) * 100).toFixed(1)}%
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-blue-600">{item.leave}</div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedUser(item.user.id)}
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
              Tidak ada data yang sesuai dengan filter.
            </div>
          )}
        </TabsContent>

        <TabsContent value="logs">
          {logsLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredLogs.length > 0 ? (
            <Table>
              <TableCaption>Log Kehadiran: {format(dateRange.from, 'd MMMM yyyy', { locale: id })} - {format(dateRange.to, 'd MMMM yyyy', { locale: id })}</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Karyawan</TableHead>
                  <TableHead>Jadwal</TableHead>
                  <TableHead>Check In</TableHead>
                  <TableHead>Check Out</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{format(new Date(log.date), 'dd MMM yyyy', { locale: id })}</TableCell>
                    <TableCell>
                      <div className="font-medium">{log.user.name}</div>
                      <div className="text-xs text-gray-500">{log.user.email}</div>
                    </TableCell>
                    <TableCell>
                      {log.schedule ? (
                        <div>
                          <div className="font-medium">{log.schedule.title}</div>
                          <div className="text-xs text-gray-500">
                            {format(new Date(log.scheduledStartTime!), 'HH:mm', { locale: id })} - {format(new Date(log.scheduledEndTime!), 'HH:mm', { locale: id })}
                          </div>
                        </div>
                      ) : 'Tidak ada jadwal'}
                    </TableCell>
                    <TableCell>
                      {log.checkInTime ? (
                        format(new Date(log.checkInTime), 'HH:mm', { locale: id })
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      {log.checkOutTime ? (
                        format(new Date(log.checkOutTime), 'HH:mm', { locale: id })
                      ) : '-'}
                    </TableCell>
                    <TableCell>{renderStatusBadge(log.status)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedLog(log)}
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
              Tidak ada data yang sesuai dengan filter.
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <UserDetailsDialog />
      <LogDetailsDialog />
    </div>
  );
};

export default AttendanceReportView;
