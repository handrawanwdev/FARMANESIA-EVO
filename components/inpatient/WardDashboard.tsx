import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FaBed, FaUsers, FaUserInjured, FaChartLine, FaCalendarAlt, FaFilter, FaEye, FaEdit, FaPlus, FaHospital, FaAmbulance, FaExclamationTriangle } from 'react-icons/fa';
import BedManagement from './BedManagement';
import PatientMonitoring from './PatientMonitoring';
import MedicationAdministration from './MedicationAdministration';
import InpatientReports from './InpatientReports';
import { Room, Bed, InpatientAdmission, WardStatistics, Patient, RoomFilter } from '@/types/inpatient';

interface WardDashboardProps {
  wardId?: string;
}

const WardDashboard: React.FC<WardDashboardProps> = ({ wardId }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [roomFilter, setRoomFilter] = useState<RoomFilter>({});
  const [statistics, setStatistics] = useState<WardStatistics | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [admissions, setAdmissions] = useState<InpatientAdmission[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);

  // Mock data initialization
  useEffect(() => {
    // Initialize with mock data
    setStatistics({
      totalRooms: 24,
      totalBeds: 96,
      occupiedBeds: 78,
      availableBeds: 18,
      occupancyRate: 81.25,
      averageLengthOfStay: 4.2,
      admissionsToday: 8,
      dischargesToday: 5,
      transfersToday: 2,
      criticalPatients: 3
    });

    setRooms([
      {
        id: 'room_001',
        number: '101',
        name: 'Kamar VIP 101',
        type: 'vip',
        floor: 1,
        wing: 'Timur',
        capacity: 1,
        availableBeds: 0,
        occupiedBeds: 1,
        status: 'full',
        facilities: ['AC', 'TV', 'Kulkas', 'Sofa', 'Kamar Mandi Dalam'],
        tariff: {
          daily: 500000,
          nursing: 100000,
          doctor: 150000,
          facilities: 50000
        },
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'room_002',
        number: '102',
        name: 'Kamar Kelas 1 - 102',
        type: 'kelas_1',
        floor: 1,
        wing: 'Timur',
        capacity: 2,
        availableBeds: 1,
        occupiedBeds: 1,
        status: 'available',
        facilities: ['AC', 'TV', 'Kamar Mandi Dalam'],
        tariff: {
          daily: 300000,
          nursing: 75000,
          doctor: 100000,
          facilities: 25000
        },
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'room_003',
        number: '201',
        name: 'ICU 201',
        type: 'icu',
        floor: 2,
        wing: 'Utara',
        capacity: 1,
        availableBeds: 0,
        occupiedBeds: 1,
        status: 'full',
        facilities: ['Ventilator', 'Monitor Jantung', 'Defibrilator', 'Oksigen'],
        tariff: {
          daily: 1000000,
          nursing: 200000,
          doctor: 300000,
          facilities: 100000
        },
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ]);

    setBeds([
      {
        id: 'bed_001',
        roomId: 'room_001',
        number: '101A',
        position: 'window',
        type: 'electric',
        status: 'occupied',
        patientId: 'patient_001',
        admissionId: 'adm_001',
        equipment: ['Monitor Vital', 'Infus Stand', 'Oksigen'],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'bed_002',
        roomId: 'room_002',
        number: '102A',
        position: 'window',
        type: 'standard',
        status: 'occupied',
        patientId: 'patient_002',
        admissionId: 'adm_002',
        equipment: ['Infus Stand'],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'bed_003',
        roomId: 'room_002',
        number: '102B',
        position: 'door',
        type: 'standard',
        status: 'available',
        equipment: ['Infus Stand'],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ]);

    setPatients([
      {
        id: 'patient_001',
        mrNumber: 'MR-2024-001',
        name: 'Ahmad Suryadi',
        age: 45,
        gender: 'male',
        dateOfBirth: '1979-03-15',
        phone: '081234567890',
        address: 'Jl. Merdeka No. 123, Jakarta',
        emergencyContact: {
          name: 'Siti Suryadi',
          relationship: 'Istri',
          phone: '081234567891'
        },
        insurance: {
          type: 'bpjs',
          number: '0001234567890'
        },
        allergies: ['Penisilin'],
        bloodType: 'O+'
      },
      {
        id: 'patient_002',
        mrNumber: 'MR-2024-002',
        name: 'Sari Dewi',
        age: 32,
        gender: 'female',
        dateOfBirth: '1992-07-20',
        phone: '081234567892',
        address: 'Jl. Sudirman No. 456, Jakarta',
        emergencyContact: {
          name: 'Budi Dewi',
          relationship: 'Suami',
          phone: '081234567893'
        },
        insurance: {
          type: 'private',
          number: 'PRV-001234'
        },
        bloodType: 'A+'
      }
    ]);

    setAdmissions([
      {
        id: 'adm_001',
        patientId: 'patient_001',
        roomId: 'room_001',
        bedId: 'bed_001',
        admissionNumber: 'ADM-2024-001',
        admissionDate: '2024-02-15T08:00:00Z',
        status: 'active',
        admissionType: 'emergency',
        diagnosis: {
          primary: 'Infark Miokard Akut',
          secondary: ['Hipertensi', 'Diabetes Mellitus'],
          icdCode: 'I21.9'
        },
        attendingDoctor: {
          id: 'doc_001',
          name: 'dr. Anisa Wijaya, Sp.JP',
          specialization: 'Kardiologi'
        },
        nursingTeam: {
          headNurse: 'Ns. Maria Sari',
          assignedNurses: ['Ns. Dewi', 'Ns. Rina']
        },
        insurance: {
          type: 'bpjs',
          number: '0001234567890',
          coverage: 100
        },
        billing: {
          totalCost: 15000000,
          paidAmount: 0,
          outstandingAmount: 15000000,
          dailyRate: 800000
        },
        vitalSigns: [],
        medications: [],
        procedures: [],
        notes: [],
        createdAt: '2024-02-15T08:00:00Z',
        updatedAt: '2024-02-15T08:00:00Z'
      }
    ]);
  }, []);

  const getRoomStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500';
      case 'full': return 'bg-red-500';
      case 'maintenance': return 'bg-yellow-500';
      case 'closed': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getBedStatusColor = (status: string) => {
    switch (status) {
      case 'occupied': return 'bg-red-100 border-red-300 text-red-800';
      case 'available': return 'bg-green-100 border-green-300 text-green-800';
      case 'maintenance': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'cleaning': return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'reserved': return 'bg-purple-100 border-purple-300 text-purple-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getRoomTypeLabel = (type: string) => {
    const labels = {
      'vip': 'VIP',
      'kelas_1': 'Kelas 1',
      'kelas_2': 'Kelas 2',
      'kelas_3': 'Kelas 3',
      'icu': 'ICU',
      'nicu': 'NICU',
      'isolasi': 'Isolasi'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getPatientByBed = (bedId: string) => {
    const bed = beds.find(b => b.id === bedId);
    if (!bed || !bed.patientId) return null;
    return patients.find(p => p.id === bed.patientId);
  };

  const getAdmissionByBed = (bedId: string) => {
    const bed = beds.find(b => b.id === bedId);
    if (!bed || !bed.admissionId) return null;
    return admissions.find(a => a.id === bed.admissionId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rawat Inap</h1>
          <p className="text-gray-600 mt-1">Manajemen kamar dan pasien rawat inap</p>
        </div>
        <div className="flex gap-3">
          <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
            <FaUserInjured className="mr-2" size={14} />
            Admisi Baru
          </Button>
          <Button variant="outline">
            <FaChartLine className="mr-2" size={14} />
            Laporan
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-red-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Kamar</p>
                  <p className="text-3xl font-bold text-gray-900">{statistics.totalRooms}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-full">
                  <FaHospital className="text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-blue-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Okupansi</p>
                  <p className="text-3xl font-bold text-gray-900">{statistics.occupancyRate}%</p>
                  <p className="text-sm text-gray-500">{statistics.occupiedBeds}/{statistics.totalBeds} bed</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <FaBed className="text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Admisi Hari Ini</p>
                  <p className="text-3xl font-bold text-gray-900">{statistics.admissionsToday}</p>
                  <p className="text-sm text-gray-500">Pulang: {statistics.dischargesToday}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <FaAmbulance className="text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pasien Kritis</p>
                  <p className="text-3xl font-bold text-gray-900">{statistics.criticalPatients}</p>
                  <p className="text-sm text-gray-500">Perlu perhatian khusus</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-full">
                  <FaExclamationTriangle className="text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rooms">Kamar & Bed</TabsTrigger>
          <TabsTrigger value="patients">Pasien</TabsTrigger>
          <TabsTrigger value="reports">Laporan</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Room Status Overview */}
            <Card className="border-red-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FaHospital className="text-red-600" />
                  Status Kamar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {rooms.slice(0, 5).map(room => (
                    <div key={room.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${getRoomStatusColor(room.status)}`}></div>
                        <div>
                          <p className="font-medium">{room.name}</p>
                          <p className="text-sm text-gray-500">
                            {getRoomTypeLabel(room.type)} • Lantai {room.floor}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {room.occupiedBeds}/{room.capacity}
                        </p>
                        <p className="text-xs text-gray-500">Terisi</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Admissions */}
            <Card className="border-blue-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FaUsers className="text-blue-600" />
                  Admisi Terbaru
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {admissions.slice(0, 5).map(admission => {
                    const patient = patients.find(p => p.id === admission.patientId);
                    const room = rooms.find(r => r.id === admission.roomId);
                    
                    return (
                      <div key={admission.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{patient?.name}</p>
                          <p className="text-sm text-gray-500">
                            {room?.name} • {admission.diagnosis.primary}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge className="bg-green-100 text-green-800">
                            {admission.status}
                          </Badge>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(admission.admissionDate).toLocaleDateString('id-ID')}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Rooms & Beds Tab */}
        <TabsContent value="rooms" className="space-y-6">
          {/* Filters */}
          <Card className="border-gray-100">
            <CardContent className="p-4">
              <div className="flex gap-4 items-center">
                <Select value={roomFilter.type} onValueChange={(value) => setRoomFilter({...roomFilter, type: value})}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Tipe Kamar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Tipe</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                    <SelectItem value="kelas_1">Kelas 1</SelectItem>
                    <SelectItem value="kelas_2">Kelas 2</SelectItem>
                    <SelectItem value="kelas_3">Kelas 3</SelectItem>
                    <SelectItem value="icu">ICU</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={roomFilter.status} onValueChange={(value) => setRoomFilter({...roomFilter, status: value})}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="available">Tersedia</SelectItem>
                    <SelectItem value="full">Penuh</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Rooms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map(room => {
              const roomBeds = beds.filter(bed => bed.roomId === room.id);
              
              return (
                <Card key={room.id} className="border-red-100">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{room.name}</CardTitle>
                        <CardDescription>
                          {getRoomTypeLabel(room.type)} • Lantai {room.floor} • {room.wing}
                        </CardDescription>
                      </div>
                      <Badge className={`${getRoomStatusColor(room.status)} text-white`}>
                        {room.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Room Info */}
                      <div className="flex justify-between text-sm">
                        <span>Kapasitas:</span>
                        <span className="font-medium">{room.capacity} bed</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Terisi:</span>
                        <span className="font-medium">{room.occupiedBeds}/{room.capacity}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Tarif Harian:</span>
                        <span className="font-medium">Rp {room.tariff.daily.toLocaleString('id-ID')}</span>
                      </div>

                      {/* Beds */}
                      <div>
                        <p className="text-sm font-medium mb-2">Bed:</p>
                        <div className="grid grid-cols-2 gap-2">
                          {roomBeds.map(bed => {
                            const patient = getPatientByBed(bed.id);
                            const admission = getAdmissionByBed(bed.id);
                            
                            return (
                              <div key={bed.id} className={`p-2 rounded border-2 ${getBedStatusColor(bed.status)}`}>
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs font-medium">{bed.number}</span>
                                  <FaBed size={12} />
                                </div>
                                {patient && (
                                  <div className="text-xs">
                                    <p className="font-medium truncate">{patient.name}</p>
                                    <p className="text-gray-600">{patient.mrNumber}</p>
                                  </div>
                                )}
                                {!patient && (
                                  <p className="text-xs capitalize">{bed.status}</p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Facilities */}
                      <div>
                        <p className="text-sm font-medium mb-2">Fasilitas:</p>
                        <div className="flex flex-wrap gap-1">
                          {room.facilities.slice(0, 3).map(facility => (
                            <Badge key={facility} variant="outline" className="text-xs">
                              {facility}
                            </Badge>
                          ))}
                          {room.facilities.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{room.facilities.length - 3} lainnya
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button size="sm" variant="outline" className="flex-1">
                          <FaEye className="mr-1" size={12} />
                          Detail
                        </Button>
                        {room.availableBeds > 0 && (
                          <Button size="sm" className="flex-1 bg-gradient-to-r from-red-600 to-orange-500">
                            <FaUserInjured className="mr-1" size={12} />
                            Admisi
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Patients Tab */}
        <TabsContent value="patients" className="space-y-6">
          <BedManagement 
            roomId={rooms[0]?.id || ''}
            beds={beds}
            patients={patients}
            admissions={admissions}
          />
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          <InpatientReports />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WardDashboard;
