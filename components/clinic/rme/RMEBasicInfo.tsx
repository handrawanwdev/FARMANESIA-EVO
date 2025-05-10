import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FaUser, FaCalendarAlt, FaUserMd } from 'react-icons/fa';

interface RMEBasicInfoProps {
  patient: {
    id: string;
    name: string;
    age: number;
    gender: string;
    mrNumber: string;
    dob: string;
    address: string;
    phone: string;
    insurance: string;
    insuranceNumber: string;
  };
  visit: {
    id: string;
    date: string;
    time: string;
    doctor: string;
    status: 'draft' | 'final' | 'amended';
  };
}

const RMEBasicInfo: React.FC<RMEBasicInfoProps> = ({ patient, visit }) => {
  // Get status badge
  const getStatusBadge = () => {
    switch(visit.status) {
      case 'final':
        return <Badge className="bg-green-500">Final</Badge>;
      case 'amended':
        return <Badge className="bg-blue-500">Diubah</Badge>;
      default:
        return <Badge className="bg-amber-500">Draft</Badge>;
    }
  };

  return (
    <Card className="border-red-100">
      <CardContent className="p-0">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          <div className="p-4 flex items-start space-x-4">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
              {patient.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-gray-800">{patient.name}</h2>
                {getStatusBadge()}
              </div>
              <p className="text-sm text-gray-500">
                {patient.age} tahun, {patient.gender}
              </p>
              <div className="flex items-center mt-1 text-sm text-gray-700">
                <FaUser className="mr-1 text-gray-400" size={14} />
                No. RM: {patient.mrNumber}
              </div>
            </div>
          </div>
          
          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Informasi Kunjungan</h3>
            <div className="space-y-1 text-sm">
              <div className="flex">
                <span className="text-gray-500 w-28">Tanggal</span>
                <span>{visit.date}</span>
              </div>
              <div className="flex">
                <span className="text-gray-500 w-28">Jam</span>
                <span>{visit.time}</span>
              </div>
              <div className="flex">
                <span className="text-gray-500 w-28">Dokter</span>
                <span>{visit.doctor}</span>
              </div>
            </div>
          </div>
          
          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Asuransi</h3>
            <div className="space-y-1 text-sm">
              <div className="flex">
                <span className="text-gray-500 w-28">Jenis</span>
                <span>{patient.insurance}</span>
              </div>
              <div className="flex">
                <span className="text-gray-500 w-28">Nomor</span>
                <span>{patient.insuranceNumber}</span>
              </div>
              <div className="flex">
                <span className="text-gray-500 w-28">Status Rekam Medis</span>
                <div>{getStatusBadge()}</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RMEBasicInfo;
