import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { FaBell, FaClock, FaInfoCircle, FaUserMd } from 'react-icons/fa';

interface QueueItem {
  id: string;
  name: string;
  queueNumber: string;
  status: 'waiting' | 'in-progress' | 'completed' | 'canceled';
  estimatedTime?: string;
  polyclinic: string;
  doctor: string;
  avatarUrl?: string;
  priority?: boolean;
}

interface PatientQueueStatusProps {
  queueData?: QueueItem[];
  loading?: boolean;
  className?: string;
}

const PatientQueueStatus: React.FC<PatientQueueStatusProps> = ({ 
  queueData,
  loading = false,
  className = '' 
}) => {
  // Mock data untuk queue jika tidak disediakan
  const defaultQueueData: QueueItem[] = [
    {
      id: 'Q001',
      name: 'Ahmad Rizky',
      queueNumber: 'A-001',
      status: 'in-progress',
      estimatedTime: '0 menit',
      polyclinic: 'Poli Umum',
      doctor: 'dr. Bambang Sutrisno',
      priority: false
    },
    {
      id: 'Q002',
      name: 'Siti Nurhaliza',
      queueNumber: 'A-002',
      status: 'waiting',
      estimatedTime: '15 menit',
      polyclinic: 'Poli Umum',
      doctor: 'dr. Bambang Sutrisno',
      priority: false
    },
    {
      id: 'Q003',
      name: 'Budi Santoso',
      queueNumber: 'A-003',
      status: 'waiting',
      estimatedTime: '30 menit',
      polyclinic: 'Poli Umum',
      doctor: 'dr. Bambang Sutrisno',
      priority: false
    },
    {
      id: 'Q004',
      name: 'Dewi Anggraini',
      queueNumber: 'B-001',
      status: 'in-progress',
      estimatedTime: '0 menit',
      polyclinic: 'Poli Gigi',
      doctor: 'drg. Ratna Dewi',
      priority: false
    },
    {
      id: 'Q005',
      name: 'Rudi Hermawan',
      queueNumber: 'C-001',
      status: 'waiting',
      estimatedTime: '5 menit',
      polyclinic: 'Poli Spesialis',
      doctor: 'dr. Suharto, Sp.PD',
      priority: true
    }
  ];

  const queue = queueData || defaultQueueData;

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'waiting':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in-progress':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'canceled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch(status) {
      case 'waiting':
        return 'Menunggu';
      case 'in-progress':
        return 'Sedang Diperiksa';
      case 'completed':
        return 'Selesai';
      case 'canceled':
        return 'Dibatalkan';
      default:
        return 'Tidak Diketahui';
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <Card className={`border-red-100 bg-white shadow-sm overflow-hidden ${className}`}>
      <CardHeader className="pb-0">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl font-bold text-gray-800 flex items-center">
              Status Antrian
              <FaInfoCircle className="ml-2 text-gray-400 cursor-help text-sm" title="Menampilkan status antrian pasien di semua poliklinik" />
            </CardTitle>
            <CardDescription className="text-gray-500">
              Antrian aktif saat ini
            </CardDescription>
          </div>
          <FaBell className="text-orange-500 h-5 w-5" />
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        {loading ? (
          <div className="flex flex-col space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-lg"></div>
            ))}
          </div>
        ) : (
          <div className="space-y-4 max-h-[340px] overflow-y-auto custom-scrollbar pr-1">
            {queue.map((item) => (
              <div 
                key={item.id}
                className={`relative p-4 rounded-lg border ${
                  item.status === 'in-progress' ? 'border-green-200 bg-green-50' : 'border-gray-100 bg-gray-50'
                } hover:shadow-sm transition-shadow duration-200`}
              >
                {item.priority && (
                  <div className="absolute -top-1 -right-1">
                    <Badge variant="destructive" className="text-[10px] px-2">Prioritas</Badge>
                  </div>
                )}
                
                <div className="flex items-center">
                  <Avatar className="h-10 w-10 mr-3">
                    {item.avatarUrl ? (
                      <AvatarImage src={item.avatarUrl} alt={item.name} />
                    ) : (
                      <AvatarFallback className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                        {getInitials(item.name)}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-800">{item.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{item.polyclinic}</p>
                      </div>
                      <Badge variant="outline" className={`ml-2 text-xs ${getStatusColor(item.status)}`}>
                        {getStatusText(item.status)}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center mt-2 text-xs text-gray-600">
                      <div className="flex items-center mr-3">
                        <span className="inline-flex items-center justify-center h-5 w-5 mr-1 bg-red-100 text-red-700 rounded-full">
                          {item.queueNumber}
                        </span>
                        <span>No. Antrian</span>
                      </div>
                      
                      <div className="flex items-center mr-3">
                        <FaClock className="mr-1 h-3 w-3 text-orange-500" />
                        <span>Estimasi: {item.estimatedTime}</span>
                      </div>
                      
                      <div className="flex items-center">
                        <FaUserMd className="mr-1 h-3 w-3 text-red-500" />
                        <span>{item.doctor}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PatientQueueStatus;
