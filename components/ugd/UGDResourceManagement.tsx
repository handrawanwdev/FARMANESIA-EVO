import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  FaBed, FaUserMd, FaAmbulance, FaSyringe, FaXRay, FaHeartbeat,
  FaStethoscope, FaThermometerHalf, FaEye, FaEdit, FaPlus,
  FaExclamationTriangle, FaCheckCircle, FaClock, FaUsers,
  FaSearch, FaFilter, FaSync, FaBell, FaMapMarkerAlt,
  FaGasPump, FaTools, FaCalendarAlt, FaChartBar
} from 'react-icons/fa';

interface BedResource {
  id: string;
  name: string;
  status: string;
  patient: string | null;
  condition: string | null;
  time: string | null;
}

interface StaffResource {
  id: string;
  name: string;
  role: string;
  status: string;
  shift: string;
  patients: number;
}

interface EquipmentResource {
  id: string;
  name: string;
  status: string;
  location: string;
  lastCheck: string;
  condition: string;
}

interface AmbulanceResource {
  id: string;
  name: string;
  status: string;
  driver: string | null;
  location: string;
  fuel: string;
  lastService: string;
  gpsCoordinates?: string;
  mileage?: number;
  equipment?: string[];
}

interface ResourceAlert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: string;
  resourceId: string;
  resolved: boolean;
}

interface ResourceStats {
  totalBeds: number;
  availableBeds: number;
  occupancyRate: number;
  staffOnDuty: number;
  equipmentFunctional: number;
  ambulancesReady: number;
  criticalAlerts: number;
}

const UGDResourceManagement: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('beds');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedResource, setSelectedResource] = useState<any>(null);
  const [alerts, setAlerts] = useState<ResourceAlert[]>([]);
  const [stats, setStats] = useState<ResourceStats | null>(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Real-time updates simulation
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        setLastUpdate(new Date());
        // Simulate real-time data updates
        updateResourceStats();
        checkResourceAlerts();
      }, 30000); // Update every 30 seconds
      
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const updateResourceStats = () => {
    const bedData = resources.beds.items;
    const staffData = resources.staff.items;
    const equipmentData = resources.equipment.items;
    const ambulanceData = resources.ambulance.items;

    setStats({
      totalBeds: bedData.length,
      availableBeds: bedData.filter(bed => bed.status === 'available').length,
      occupancyRate: Math.round((bedData.filter(bed => bed.status === 'occupied').length / bedData.length) * 100),
      staffOnDuty: staffData.filter(staff => staff.status === 'on_duty').length,
      equipmentFunctional: equipmentData.filter(eq => eq.status === 'available' || eq.status === 'in_use').length,
      ambulancesReady: ambulanceData.filter(amb => amb.status === 'available').length,
      criticalAlerts: alerts.filter(alert => alert.type === 'critical' && !alert.resolved).length
    });
  };

  const checkResourceAlerts = () => {
    const newAlerts: ResourceAlert[] = [];
    
    // Check for critical resource shortages
    const availableBeds = resources.beds.items.filter(bed => bed.status === 'available').length;
    if (availableBeds <= 1) {
      newAlerts.push({
        id: 'bed-shortage',
        type: 'critical',
        message: `Hanya ${availableBeds} tempat tidur tersedia`,
        timestamp: new Date().toISOString(),
        resourceId: 'beds',
        resolved: false
      });
    }

    // Check equipment maintenance
    resources.equipment.items.forEach(equipment => {
      if (equipment.status === 'maintenance') {
        newAlerts.push({
          id: `eq-maintenance-${equipment.id}`,
          type: 'warning',
          message: `${equipment.name} sedang dalam maintenance`,
          timestamp: new Date().toISOString(),
          resourceId: equipment.id,
          resolved: false
        });
      }
    });

    setAlerts(prev => [...prev.filter(alert => alert.resolved), ...newAlerts]);
  };

  useEffect(() => {
    updateResourceStats();
    checkResourceAlerts();
  }, []);

  const renderBedDetails = (bed: BedResource) => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
      <div>
        <span className="text-gray-500">Pasien:</span>
        <p className="font-medium">{bed.patient || 'Kosong'}</p>
      </div>
      <div>
        <span className="text-gray-500">Kondisi:</span>
        <p className="font-medium">{bed.condition || '-'}</p>
      </div>
      <div>
        <span className="text-gray-500">Durasi:</span>
        <p className="font-medium">{bed.time || '-'}</p>
      </div>
      <div>
        <span className="text-gray-500">Aksi:</span>
        <div className="flex gap-1">
          {bed.status === 'available' && (
            <Button 
              size="sm" 
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => handleResourceAction('assign', bed)}
            >
              Assign
            </Button>
          )}
          {bed.status === 'occupied' && (
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => handleResourceAction('discharge', bed)}
            >
              Discharge
            </Button>
          )}
        </div>
      </div>
    </div>
  );

  const renderStaffDetails = (staff: StaffResource) => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
      <div>
        <span className="text-gray-500">Role:</span>
        <p className="font-medium">{staff.role}</p>
      </div>
      <div>
        <span className="text-gray-500">Shift:</span>
        <p className="font-medium">{staff.shift}</p>
      </div>
      <div>
        <span className="text-gray-500">Pasien:</span>
        <p className="font-medium">{staff.patients} pasien</p>
      </div>
      <div>
        <span className="text-gray-500">Aksi:</span>
        <div className="flex gap-1">
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => handleResourceAction('assign', staff)}
          >
            Assign
          </Button>
        </div>
      </div>
    </div>
  );

  const renderEquipmentDetails = (equipment: EquipmentResource) => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
      <div>
        <span className="text-gray-500">Lokasi:</span>
        <p className="font-medium">{equipment.location}</p>
      </div>
      <div>
        <span className="text-gray-500">Kondisi:</span>
        <p className="font-medium">{equipment.condition}</p>
      </div>
      <div>
        <span className="text-gray-500">Cek Terakhir:</span>
        <p className="font-medium">{equipment.lastCheck}</p>
      </div>
      <div>
        <span className="text-gray-500">Aksi:</span>
        <div className="flex gap-1">
          {equipment.status === 'available' && (
            <Button 
              size="sm" 
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={() => handleResourceAction('use', equipment)}
            >
              Use
            </Button>
          )}
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => handleResourceAction('check', equipment)}
          >
            Check
          </Button>
        </div>
      </div>
    </div>
  );

  const renderAmbulanceDetails = (ambulance: AmbulanceResource) => (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
      <div>
        <span className="text-gray-500">Driver:</span>
        <p className="font-medium">{ambulance.driver || 'Tidak ada'}</p>
      </div>
      <div>
        <span className="text-gray-500">Lokasi:</span>
        <p className="font-medium">{ambulance.location}</p>
      </div>
      <div>
        <span className="text-gray-500">Bahan Bakar:</span>
        <p className="font-medium">{ambulance.fuel}</p>
      </div>
      <div>
        <span className="text-gray-500">Service Terakhir:</span>
        <p className="font-medium">{ambulance.lastService}</p>
      </div>
      <div>
        <span className="text-gray-500">Aksi:</span>
        <div className="flex gap-1">
          {ambulance.status === 'available' && (
            <Button 
              size="sm" 
              className="bg-purple-600 hover:bg-purple-700 text-white"
              onClick={() => handleResourceAction('dispatch', ambulance)}
            >
              Dispatch
            </Button>
          )}
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => handleResourceAction('track', ambulance)}
          >
            <FaMapMarkerAlt className="mr-1 h-3 w-3" />
            Track
          </Button>
        </div>
      </div>
    </div>
  );

  // Filter resources based on search and status
  const filterResources = (items: any[]) => {
    return items.filter(item => {
      const matchesSearch = searchTerm === '' || 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  };

  const handleResourceAction = (action: string, resource: any) => {
    switch (action) {
      case 'assign':
        // Handle bed assignment or staff assignment
        console.log('Assigning resource:', resource);
        break;
      case 'discharge':
        // Handle patient discharge
        console.log('Discharging patient from:', resource);
        break;
      case 'dispatch':
        // Handle ambulance dispatch
        console.log('Dispatching ambulance:', resource);
        break;
      case 'maintenance':
        // Handle equipment maintenance
        console.log('Setting maintenance for:', resource);
        break;
      case 'edit':
        setSelectedResource(resource);
        setShowEditDialog(true);
        break;
    }
  };

  const resources = {
    beds: {
      title: 'Manajemen Tempat Tidur',
      icon: FaBed,
      items: [
        { id: 'BED-01', name: 'Bed Resusitasi 1', status: 'occupied', patient: 'Ahmad Santoso', condition: 'Critical', time: '2 jam' } as BedResource,
        { id: 'BED-02', name: 'Bed Resusitasi 2', status: 'available', patient: null, condition: null, time: null } as BedResource,
        { id: 'BED-03', name: 'Bed Observasi 1', status: 'occupied', patient: 'Siti Rahayu', condition: 'Stable', time: '45 menit' } as BedResource,
        { id: 'BED-04', name: 'Bed Observasi 2', status: 'maintenance', patient: null, condition: null, time: null } as BedResource,
        { id: 'BED-05', name: 'Bed Tindakan 1', status: 'available', patient: null, condition: null, time: null } as BedResource,
        { id: 'BED-06', name: 'Bed Tindakan 2', status: 'occupied', patient: 'Budi Hartono', condition: 'Stable', time: '1 jam' } as BedResource
      ]
    },
    staff: {
      title: 'Manajemen SDM',
      icon: FaUserMd,
      items: [
        { id: 'DOC-01', name: 'Dr. Budi Setiawan, Sp.JP', role: 'Dokter Spesialis', status: 'on_duty', shift: 'Pagi', patients: 3 } as StaffResource,
        { id: 'DOC-02', name: 'Dr. Maya Sari, Sp.B', role: 'Dokter Spesialis', status: 'on_duty', shift: 'Pagi', patients: 2 } as StaffResource,
        { id: 'NUR-01', name: 'Ns. Sari Dewi', role: 'Perawat', status: 'on_duty', shift: 'Pagi', patients: 4 } as StaffResource,
        { id: 'NUR-02', name: 'Ns. Maya Putri', role: 'Perawat', status: 'break', shift: 'Pagi', patients: 3 } as StaffResource,
        { id: 'PAR-01', name: 'Ahmad Paramedis', role: 'Paramedis', status: 'on_duty', shift: 'Pagi', patients: 0 } as StaffResource
      ]
    },
    equipment: {
      title: 'Peralatan Medis',
      icon: FaStethoscope,
      items: [
        { id: 'EQ-01', name: 'Defibrilator 1', status: 'available', location: 'Ruang Resusitasi', lastCheck: '2024-01-15', condition: 'Good' } as EquipmentResource,
        { id: 'EQ-02', name: 'Ventilator 1', status: 'in_use', location: 'Bed-01', lastCheck: '2024-01-15', condition: 'Good' } as EquipmentResource,
        { id: 'EQ-03', name: 'Monitor Pasien 1', status: 'in_use', location: 'Bed-01', lastCheck: '2024-01-14', condition: 'Good' } as EquipmentResource,
        { id: 'EQ-04', name: 'Suction Unit 1', status: 'available', location: 'Mobile', lastCheck: '2024-01-15', condition: 'Good' } as EquipmentResource,
        { id: 'EQ-05', name: 'X-Ray Mobile', status: 'maintenance', location: 'Workshop', lastCheck: '2024-01-10', condition: 'Repair' } as EquipmentResource
      ]
    },
    ambulance: {
      title: 'Ambulans',
      icon: FaAmbulance,
      items: [
        { id: 'AMB-01', name: 'Ambulans 1', status: 'available', driver: 'Pak Joko', location: 'Standby', fuel: '85%', lastService: '2024-01-10', gpsCoordinates: '-6.2088, 106.8456', mileage: 45000, equipment: ['Defibrilator', 'Oksigen', 'Stretcher'] } as AmbulanceResource,
        { id: 'AMB-02', name: 'Ambulans 2', status: 'on_mission', driver: 'Pak Budi', location: 'RS Rujukan', fuel: '60%', lastService: '2024-01-08', gpsCoordinates: '-6.1751, 106.8650', mileage: 52000, equipment: ['Defibrilator', 'Oksigen', 'Stretcher', 'Ventilator'] } as AmbulanceResource,
        { id: 'AMB-03', name: 'Ambulans 3', status: 'maintenance', driver: null, location: 'Workshop', fuel: '40%', lastService: '2024-01-05', gpsCoordinates: '-6.2088, 106.8456', mileage: 38000, equipment: ['Defibrilator', 'Oksigen'] } as AmbulanceResource
      ]
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'occupied': case 'in_use': case 'on_duty': return 'bg-blue-100 text-blue-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'on_mission': return 'bg-purple-100 text-purple-800';
      case 'break': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available': return 'Tersedia';
      case 'occupied': return 'Terisi';
      case 'in_use': return 'Digunakan';
      case 'on_duty': return 'Bertugas';
      case 'maintenance': return 'Maintenance';
      case 'on_mission': return 'Dalam Misi';
      case 'break': return 'Istirahat';
      default: return status;
    }
  };

  const categories = [
    { key: 'beds', label: 'Tempat Tidur', icon: FaBed },
    { key: 'staff', label: 'SDM', icon: FaUserMd },
    { key: 'equipment', label: 'Peralatan', icon: FaStethoscope },
    { key: 'ambulance', label: 'Ambulans', icon: FaAmbulance }
  ];

  return (
    <div className="space-y-6">
      {/* Real-time Alerts */}
      {alerts.filter(alert => !alert.resolved && alert.type === 'critical').length > 0 && (
        <Card className="border-red-300 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center">
              <FaExclamationTriangle className="text-red-600 mr-3 text-lg" />
              <div>
                <h4 className="font-medium text-red-800">Peringatan Kritis</h4>
                <div className="space-y-1">
                  {alerts.filter(alert => !alert.resolved && alert.type === 'critical').map(alert => (
                    <p key={alert.id} className="text-sm text-red-700">{alert.message}</p>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-red-700">
            <div className="flex items-center">
              <FaBed className="mr-2" />
              Manajemen Sumber Daya UGD
              <Badge className="ml-3 bg-green-100 text-green-800">
                <FaSync className="mr-1 h-3 w-3" />
                Live
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={autoRefresh ? "border-green-300 text-green-700" : "border-gray-300"}
              >
                <FaSync className={`mr-1 h-3 w-3 ${autoRefresh ? 'animate-spin' : ''}`} />
                Auto Refresh
              </Button>
              <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600">
                    <FaPlus className="mr-2 h-4 w-4" />
                    Tambah Resource
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Tambah Resource Baru</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="resourceType">Tipe Resource</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih tipe resource" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bed">Tempat Tidur</SelectItem>
                          <SelectItem value="staff">Staff</SelectItem>
                          <SelectItem value="equipment">Peralatan</SelectItem>
                          <SelectItem value="ambulance">Ambulans</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="resourceName">Nama Resource</Label>
                      <Input id="resourceName" placeholder="Masukkan nama resource" />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setShowAddDialog(false)}>Batal</Button>
                      <Button className="bg-red-600 hover:bg-red-700">Simpan</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Real-time Statistics */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6 p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{stats.availableBeds}</div>
                <div className="text-xs text-gray-600">Bed Tersedia</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.occupancyRate}%</div>
                <div className="text-xs text-gray-600">Okupansi</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{stats.staffOnDuty}</div>
                <div className="text-xs text-gray-600">Staff Bertugas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{stats.equipmentFunctional}</div>
                <div className="text-xs text-gray-600">Alat Siap</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600">{stats.ambulancesReady}</div>
                <div className="text-xs text-gray-600">Ambulans Siap</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{stats.criticalAlerts}</div>
                <div className="text-xs text-gray-600">Alert Kritis</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-500">
                  Update: {lastUpdate.toLocaleTimeString('id-ID')}
                </div>
              </div>
            </div>
          )}

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Cari resource..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <FaFilter className="mr-2 h-4 w-4" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="available">Tersedia</SelectItem>
                  <SelectItem value="occupied">Terisi</SelectItem>
                  <SelectItem value="in_use">Digunakan</SelectItem>
                  <SelectItem value="on_duty">Bertugas</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="on_mission">Dalam Misi</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Resource Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {categories.map((category) => {
              const categoryData = resources[category.key as keyof typeof resources];
              const Icon = category.icon;
              const filteredItems = filterResources(categoryData.items);
              const availableCount = filteredItems.filter(item => item.status === 'available').length;
              const totalCount = filteredItems.length;
              
              return (
                <div key={category.key} className="bg-gray-50 p-4 rounded-lg border border-gray-200 hover:border-red-200 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <Icon className="text-red-600 text-xl" />
                    <Badge variant="outline">
                      {availableCount}/{totalCount}
                    </Badge>
                  </div>
                  <h4 className="font-medium text-gray-900">{category.label}</h4>
                  <p className="text-sm text-gray-600">
                    {availableCount} tersedia dari {totalCount}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Category Selection */}
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Button
                  key={category.key}
                  variant={selectedCategory === category.key ? "default" : "outline"}
                  onClick={() => setSelectedCategory(category.key)}
                  className={selectedCategory === category.key 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                    : "border-red-200 hover:bg-red-50"
                  }
                >
                  <Icon className="mr-2 h-4 w-4" />
                  {category.label}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Resource Details */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center text-red-700">
            {React.createElement(resources[selectedCategory as keyof typeof resources].icon, { className: "mr-2" })}
            {resources[selectedCategory as keyof typeof resources].title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {filterResources(resources[selectedCategory as keyof typeof resources].items).map((item) => (
              <div key={item.id} className="p-4 border border-gray-200 rounded-lg hover:border-red-200 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                    <p className="text-sm text-gray-600">{item.id}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(item.status)}>
                      {getStatusLabel(item.status)}
                    </Badge>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleResourceAction('edit', item)}
                    >
                      <FaEdit className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Resource-specific details */}
                {selectedCategory === 'beds' && renderBedDetails(item as BedResource)}
                {selectedCategory === 'staff' && renderStaffDetails(item as StaffResource)}
                {selectedCategory === 'equipment' && renderEquipmentDetails(item as EquipmentResource)}
                {selectedCategory === 'ambulance' && renderAmbulanceDetails(item as AmbulanceResource)}
              </div>
            ))}
            
            {filterResources(resources[selectedCategory as keyof typeof resources].items).length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <FaExclamationTriangle className="mx-auto mb-2 text-2xl" />
                <p>Tidak ada resource yang sesuai dengan filter</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Resource Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Resource: {selectedResource?.name}</DialogTitle>
          </DialogHeader>
          {selectedResource && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="editName">Nama</Label>
                <Input id="editName" defaultValue={selectedResource.name} />
              </div>
              <div>
                <Label htmlFor="editStatus">Status</Label>
                <Select defaultValue={selectedResource.status}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Tersedia</SelectItem>
                    <SelectItem value="occupied">Terisi</SelectItem>
                    <SelectItem value="in_use">Digunakan</SelectItem>
                    <SelectItem value="on_duty">Bertugas</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="on_mission">Dalam Misi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {selectedCategory === 'ambulance' && selectedResource.gpsCoordinates && (
                <div>
                  <Label>GPS Coordinates</Label>
                  <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                    <FaMapMarkerAlt className="text-red-600" />
                    <span className="text-sm">{selectedResource.gpsCoordinates}</span>
                    <Button size="sm" variant="outline">
                      Track Live
                    </Button>
                  </div>
                </div>
              )}
              <div>
                <Label htmlFor="editNotes">Catatan</Label>
                <Textarea id="editNotes" placeholder="Tambahkan catatan..." />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowEditDialog(false)}>Batal</Button>
                <Button className="bg-red-600 hover:bg-red-700">Simpan Perubahan</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UGDResourceManagement;
