import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Bed, 
  Users, 
  UserCheck, 
  AlertCircle, 
  Clock,
  Stethoscope,
  Thermometer,
  Heart,
  Activity
} from 'lucide-react';

interface Patient {
  id: number;
  name: string;
  age: number;
  gender: string;
  diagnosis: string;
  admissionDate: string;
  bedNumber: string;
  condition: 'stable' | 'critical' | 'monitoring';
  doctor: string;
  nurse: string;
}

interface Ward {
  id: number;
  name: string;
  totalBeds: number;
  occupiedBeds: number;
  patients: Patient[];
  nurseInCharge: string;
  type: string;
}

const WardManagement = () => {
  const [selectedWard, setSelectedWard] = useState<number>(1);

  const wards: Ward[] = [
    {
      id: 1,
      name: 'Bangsal Penyakit Dalam',
      totalBeds: 30,
      occupiedBeds: 22,
      type: 'general',
      nurseInCharge: 'Ns. Sari Dewi, S.Kep',
      patients: [
        {
          id: 1,
          name: 'Ahmad Santoso',
          age: 45,
          gender: 'L',
          diagnosis: 'Pneumonia',
          admissionDate: '2025-01-12',
          bedNumber: 'A-15',
          condition: 'stable',
          doctor: 'Dr. Budi Hartono, Sp.PD',
          nurse: 'Ns. Maya'
        },
        {
          id: 2,
          name: 'Siti Nurhaliza',
          age: 38,
          gender: 'P',
          diagnosis: 'Diabetes Mellitus',
          admissionDate: '2025-01-11',
          bedNumber: 'A-12',
          condition: 'monitoring',
          doctor: 'Dr. Ani Susanti, Sp.PD',
          nurse: 'Ns. Rina'
        }
      ]
    },
    {
      id: 2,
      name: 'Bangsal Bedah',
      totalBeds: 25,
      occupiedBeds: 18,
      type: 'surgical',
      nurseInCharge: 'Ns. Budi Santoso, S.Kep',
      patients: [
        {
          id: 3,
          name: 'Budi Prasetyo',
          age: 32,
          gender: 'L',
          diagnosis: 'Post Op Appendectomy',
          admissionDate: '2025-01-13',
          bedNumber: 'B-8',
          condition: 'stable',
          doctor: 'Dr. Dedi Kurnia, Sp.B',
          nurse: 'Ns. Dian'
        }
      ]
    },
    {
      id: 3,
      name: 'ICU',
      totalBeds: 12,
      occupiedBeds: 11,
      type: 'critical',
      nurseInCharge: 'Ns. Ahmad Fauzi, S.Kep',
      patients: [
        {
          id: 4,
          name: 'Dewi Sartika',
          age: 28,
          gender: 'P',
          diagnosis: 'Respiratory Failure',
          admissionDate: '2025-01-13',
          bedNumber: 'ICU-3',
          condition: 'critical',
          doctor: 'Dr. Eko Prasetyo, Sp.An',
          nurse: 'Ns. Fitri'
        }
      ]
    }
  ];

  const currentWard = wards.find(w => w.id === selectedWard) || wards[0];

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'monitoring': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'stable': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getConditionIcon = (condition: string) => {
    switch (condition) {
      case 'critical': return <AlertCircle className="w-4 h-4" />;
      case 'monitoring': return <Clock className="w-4 h-4" />;
      case 'stable': return <UserCheck className="w-4 h-4" />;
      default: return <Users className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Ward Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {wards.map((ward) => (
          <Card 
            key={ward.id} 
            className={`cursor-pointer transition-all ${
              selectedWard === ward.id 
                ? 'ring-2 ring-blue-500 bg-blue-50' 
                : 'hover:shadow-md'
            }`}
            onClick={() => setSelectedWard(ward.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-gray-800">{ward.name}</h3>
                <Bed className="w-5 h-5 text-blue-600" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Okupansi:</span>
                  <span className="font-medium">{ward.occupiedBeds}/{ward.totalBeds}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${(ward.occupiedBeds / ward.totalBeds) * 100}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-2">{ward.nurseInCharge}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Ward Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ward Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bed className="w-5 h-5 mr-2" />
              {currentWard.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-2xl font-bold text-blue-600">{currentWard.totalBeds}</p>
                <p className="text-sm text-gray-600">Total Bed</p>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <p className="text-2xl font-bold text-red-600">{currentWard.occupiedBeds}</p>
                <p className="text-sm text-gray-600">Terisi</p>
              </div>
            </div>
            
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{currentWard.totalBeds - currentWard.occupiedBeds}</p>
              <p className="text-sm text-gray-600">Tersedia</p>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm font-medium text-gray-700">Penanggung Jawab:</p>
              <p className="text-sm text-gray-600">{currentWard.nurseInCharge}</p>
            </div>

            <div className="space-y-2">
              <Button className="w-full" size="sm">
                <UserCheck className="w-4 h-4 mr-2" />
                Admisi Pasien Baru
              </Button>
              <Button variant="outline" className="w-full" size="sm">
                <Activity className="w-4 h-4 mr-2" />
                Monitoring Pasien
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Patient List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Daftar Pasien - {currentWard.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {currentWard.patients.map((patient) => (
                <div key={patient.id} className="p-4 border rounded-lg bg-white">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="bg-blue-100 p-2 rounded-full">
                        <Users className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">{patient.name}</h4>
                        <p className="text-sm text-gray-600">
                          {patient.age} tahun, {patient.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                        </p>
                      </div>
                    </div>
                    <Badge className={getConditionColor(patient.condition)}>
                      {getConditionIcon(patient.condition)}
                      <span className="ml-1 capitalize">{patient.condition}</span>
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Bed: <span className="font-medium">{patient.bedNumber}</span></p>
                      <p className="text-gray-600">Diagnosis: <span className="font-medium">{patient.diagnosis}</span></p>
                    </div>
                    <div>
                      <p className="text-gray-600">Dokter: <span className="font-medium">{patient.doctor}</span></p>
                      <p className="text-gray-600">Perawat: <span className="font-medium">{patient.nurse}</span></p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t">
                    <p className="text-xs text-gray-500">
                      Masuk: {new Date(patient.admissionDate).toLocaleDateString('id-ID')}
                    </p>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        <Stethoscope className="w-3 h-3 mr-1" />
                        Vital Signs
                      </Button>
                      <Button size="sm" variant="outline">
                        <Heart className="w-3 h-3 mr-1" />
                        Monitoring
                      </Button>
                    </div>
                  </div>
                </div>
              ))}

              {currentWard.patients.length === 0 && (
                <div className="text-center py-8">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Tidak ada pasien di bangsal ini</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Button className="h-20 flex flex-col items-center justify-center bg-blue-600 hover:bg-blue-700">
          <UserCheck className="w-6 h-6 mb-1" />
          <span className="text-sm">Admisi Baru</span>
        </Button>
        <Button className="h-20 flex flex-col items-center justify-center bg-green-600 hover:bg-green-700">
          <Activity className="w-6 h-6 mb-1" />
          <span className="text-sm">Monitoring</span>
        </Button>
        <Button className="h-20 flex flex-col items-center justify-center bg-orange-600 hover:bg-orange-700">
          <Thermometer className="w-6 h-6 mb-1" />
          <span className="text-sm">Vital Signs</span>
        </Button>
        <Button className="h-20 flex flex-col items-center justify-center bg-purple-600 hover:bg-purple-700">
          <Heart className="w-6 h-6 mb-1" />
          <span className="text-sm">Emergency</span>
        </Button>
      </div>
    </div>
  );
};

export default WardManagement;
