import React from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FaUserClock, FaPrint, FaBell, FaSearch } from 'react-icons/fa';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

export interface PatientQueueItem {
  id: string;
  queueNumber: string;
  patientName: string;
  medicalRecordNumber: string;
  polyclinic: string;
  doctor: string;
  registrationTime: Date;
  estimatedTime: Date;
  status: 'WAITING' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
}

interface PatientQueueListProps {
  queues: PatientQueueItem[];
  isLoading: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onCallPatient: (id: string) => void;
  onPrintTicket: (id: string) => void;
}

const statusColors = {
  WAITING: 'bg-blue-50 text-blue-600 border-blue-200',
  PROCESSING: 'bg-yellow-50 text-yellow-600 border-yellow-200',
  COMPLETED: 'bg-green-50 text-green-600 border-green-200',
  CANCELLED: 'bg-red-50 text-red-600 border-red-200'
};

const statusLabels = {
  WAITING: 'Menunggu',
  PROCESSING: 'Sedang Diperiksa',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan'
};

const PatientQueueList: React.FC<PatientQueueListProps> = ({
  queues,
  isLoading,
  searchTerm,
  onSearchChange,
  onCallPatient,
  onPrintTicket
}) => {
  const filteredQueues = queues.filter(queue => 
    queue.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    queue.medicalRecordNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    queue.queueNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (time: Date) => {
    return new Date(time).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="border-red-100 shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <CardTitle className="flex items-center text-gray-800">
            <FaUserClock className="mr-2 text-red-500" />
            Daftar Antrian Pasien
          </CardTitle>
          <div className="mt-2 md:mt-0 relative">
            <Input
              className="pl-9 border-red-100 focus:border-red-300 bg-white"
              placeholder="Cari pasien"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, index) => (
              <Skeleton key={index} className="h-20 w-full bg-gray-100" />
            ))}
          </div>
        ) : filteredQueues.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {filteredQueues.map((queue) => (
              <div key={queue.id} className="py-4 px-2 hover:bg-gray-50 transition-colors rounded-lg">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2">
                  <div className="flex items-center">
                    <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold rounded-lg h-10 w-10 flex items-center justify-center mr-3">
                      {queue.queueNumber}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-800">{queue.patientName}</h3>
                      <p className="text-sm text-gray-500">No. RM: {queue.medicalRecordNumber}</p>
                    </div>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`mt-2 sm:mt-0 ${statusColors[queue.status]}`}
                  >
                    {statusLabels[queue.status]}
                  </Badge>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 justify-between items-start sm:items-center">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm">
                    <span className="bg-gray-100 px-2 py-1 rounded">{queue.polyclinic}</span>
                    <span className="text-gray-500">Dokter: {queue.doctor}</span>
                    <span className="text-gray-500">
                      {formatTime(queue.registrationTime)} • Estimasi: {formatTime(queue.estimatedTime)}
                    </span>
                  </div>
                  <div className="flex gap-2 mt-2 sm:mt-0">
                    {queue.status === 'WAITING' && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-orange-600 border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                        onClick={() => onCallPatient(queue.id)}
                      >
                        <FaBell className="mr-1 h-3 w-3" /> Panggil
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                      onClick={() => onPrintTicket(queue.id)}
                    >
                      <FaPrint className="mr-1 h-3 w-3" /> Cetak
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="bg-red-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaUserClock className="h-8 w-8 text-red-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-1">Tidak ada antrian</h3>
            <p className="text-gray-500">
              {searchTerm ? 'Tidak ada pasien yang cocok dengan pencarian' : 'Belum ada pasien dalam antrian saat ini'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PatientQueueList;
