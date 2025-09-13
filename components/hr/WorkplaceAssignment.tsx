import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/lib/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  MapPinIcon,
  ClockIcon,
  CalendarIcon,
  UserGroupIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';

interface WorkLocation {
  id: string;
  name: string;
  code: string;
  type: 'CLINIC' | 'PHARMACY' | 'OFFICE' | 'LAB' | 'OTHER';
  address: string;
  capacity: number;
  currentStaff: number;
  manager?: string;
  operatingHours: {
    open: string;
    close: string;
    days: string[];
  };
  facilities: string[];
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
}

interface StaffAssignment {
  id: string;
  employeeId: string;
  employeeName: string;
  position: string;
  workLocationId: string;
  workLocationName: string;
  schedule: {
    monday?: { start: string; end: string; };
    tuesday?: { start: string; end: string; };
    wednesday?: { start: string; end: string; };
    thursday?: { start: string; end: string; };
    friday?: { start: string; end: string; };
    saturday?: { start: string; end: string; };
    sunday?: { start: string; end: string; };
  };
  startDate: string;
  endDate?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'TEMPORARY';
  notes?: string;
}

interface WorkplaceAssignmentProps {
  mode: 'locations' | 'assignments' | 'schedules';
  onModeChange: (mode: 'locations' | 'assignments' | 'schedules') => void;
}

export default function WorkplaceAssignment({ mode, onModeChange }: WorkplaceAssignmentProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [workLocations, setWorkLocations] = useState<WorkLocation[]>([]);
  const [staffAssignments, setStaffAssignments] = useState<StaffAssignment[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);

  // Mock data
  const mockWorkLocations: WorkLocation[] = [
    {
      id: 'loc-1',
      name: 'Apotek Utama',
      code: 'APT-01',
      type: 'PHARMACY',
      address: 'Jl. Sudirman No. 123, Jakarta Pusat',
      capacity: 15,
      currentStaff: 12,
      manager: 'Dewi Sartika',
      operatingHours: {
        open: '08:00',
        close: '22:00',
        days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
      },
      facilities: ['Dispensing Area', 'Consultation Room', 'Storage', 'Cash Register'],
      status: 'ACTIVE'
    },
    {
      id: 'loc-2',
      name: 'Klinik Umum',
      code: 'KLN-01',
      type: 'CLINIC',
      address: 'Jl. Sudirman No. 125, Jakarta Pusat',
      capacity: 20,
      currentStaff: 18,
      manager: 'Dr. Andi Wijaya',
      operatingHours: {
        open: '07:00',
        close: '21:00',
        days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
      },
      facilities: ['Examination Rooms', 'Waiting Area', 'Pharmacy Counter', 'Laboratory'],
      status: 'ACTIVE'
    },
    {
      id: 'loc-3',
      name: 'Klinik Spesialis',
      code: 'KLS-01',
      type: 'CLINIC',
      address: 'Jl. Sudirman No. 127, Jakarta Pusat',
      capacity: 10,
      currentStaff: 8,
      manager: 'Dr. Maya Puspita',
      operatingHours: {
        open: '09:00',
        close: '17:00',
        days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
      },
      facilities: ['Specialist Rooms', 'Consultation Area', 'Medical Equipment'],
      status: 'ACTIVE'
    },
    {
      id: 'loc-4',
      name: 'Kantor Administrasi',
      code: 'ADM-01',
      type: 'OFFICE',
      address: 'Jl. Sudirman No. 129, Jakarta Pusat',
      capacity: 8,
      currentStaff: 6,
      manager: 'Budi Santoso',
      operatingHours: {
        open: '08:00',
        close: '17:00',
        days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
      },
      facilities: ['Meeting Room', 'Workstations', 'Server Room', 'Archive'],
      status: 'ACTIVE'
    }
  ];

  const mockStaffAssignments: StaffAssignment[] = [
    {
      id: 'assign-1',
      employeeId: 'staff-001',
      employeeName: 'Dr. Andi Wijaya',
      position: 'Dokter Umum Senior',
      workLocationId: 'loc-2',
      workLocationName: 'Klinik Umum',
      schedule: {
        monday: { start: '08:00', end: '16:00' },
        tuesday: { start: '08:00', end: '16:00' },
        wednesday: { start: '08:00', end: '16:00' },
        thursday: { start: '08:00', end: '16:00' },
        friday: { start: '08:00', end: '16:00' },
        saturday: { start: '08:00', end: '12:00' }
      },
      startDate: '2024-01-10',
      status: 'ACTIVE',
      notes: 'Dokter penanggung jawab klinik umum'
    },
    {
      id: 'assign-2',
      employeeId: 'staff-002',
      employeeName: 'Dewi Sartika',
      position: 'Apoteker Penanggung Jawab',
      workLocationId: 'loc-1',
      workLocationName: 'Apotek Utama',
      schedule: {
        monday: { start: '08:00', end: '17:00' },
        tuesday: { start: '08:00', end: '17:00' },
        wednesday: { start: '08:00', end: '17:00' },
        thursday: { start: '08:00', end: '17:00' },
        friday: { start: '08:00', end: '17:00' },
        saturday: { start: '08:00', end: '14:00' }
      },
      startDate: '2024-02-15',
      status: 'ACTIVE',
      notes: 'Apoteker penanggung jawab apotek utama'
    },
    {
      id: 'assign-3',
      employeeId: 'staff-006',
      employeeName: 'Dr. Maya Puspita',
      position: 'Dokter Spesialis Anak',
      workLocationId: 'loc-3',
      workLocationName: 'Klinik Spesialis',
      schedule: {
        monday: { start: '09:00', end: '15:00' },
        wednesday: { start: '09:00', end: '15:00' },
        friday: { start: '09:00', end: '15:00' }
      },
      startDate: '2024-03-05',
      status: 'ACTIVE',
      notes: 'Praktik spesialis anak 3x seminggu'
    }
  ];

  useEffect(() => {
    setWorkLocations(mockWorkLocations);
    setStaffAssignments(mockStaffAssignments);
  }, []);

  const getLocationTypeColor = (type: string) => {
    switch (type) {
      case 'CLINIC': return 'bg-blue-100 text-blue-800';
      case 'PHARMACY': return 'bg-green-100 text-green-800';
      case 'OFFICE': return 'bg-purple-100 text-purple-800';
      case 'LAB': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'INACTIVE': return 'bg-red-100 text-red-800';
      case 'MAINTENANCE': return 'bg-yellow-100 text-yellow-800';
      case 'TEMPORARY': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderWorkLocations = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">{t('hr.workLocations')}</h3>
        <Button onClick={() => setShowAddForm(true)}>
          <PlusIcon className="h-4 w-4 mr-2" />
          {t('hr.addWorkLocation')}
        </Button>
      </div>
      
      <div className="grid gap-4">
        {workLocations.map((location) => (
          <Card key={location.id} className="border-l-4 border-l-blue-500">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-semibold text-gray-900">{location.name}</h4>
                    <Badge className={getLocationTypeColor(location.type)}>
                      {location.type}
                    </Badge>
                    <Badge className={getStatusColor(location.status)}>
                      {location.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="font-medium">{t('hr.code')}:</span> {location.code}
                  </p>
                  <p className="text-sm text-gray-600 mb-2">
                    <MapPinIcon className="h-4 w-4 inline mr-1" />
                    {location.address}
                  </p>
                  {location.manager && (
                    <p className="text-sm text-gray-600 mb-2">
                      <UserGroupIcon className="h-4 w-4 inline mr-1" />
                      {t('hr.manager')}: {location.manager}
                    </p>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <PencilSquareIcon className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="font-medium text-gray-700 mb-1">{t('hr.capacity')}</p>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${(location.currentStaff / location.capacity) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-gray-600">
                      {location.currentStaff}/{location.capacity}
                    </span>
                  </div>
                </div>
                
                <div>
                  <p className="font-medium text-gray-700 mb-1">{t('hr.operatingHours')}</p>
                  <p className="text-gray-600">
                    <ClockIcon className="h-4 w-4 inline mr-1" />
                    {location.operatingHours.open} - {location.operatingHours.close}
                  </p>
                  <p className="text-xs text-gray-500">
                    {location.operatingHours.days.length} {t('hr.daysPerWeek')}
                  </p>
                </div>
                
                <div>
                  <p className="font-medium text-gray-700 mb-1">{t('hr.facilities')}</p>
                  <div className="flex flex-wrap gap-1">
                    {location.facilities.slice(0, 3).map((facility, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {facility}
                      </Badge>
                    ))}
                    {location.facilities.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{location.facilities.length - 3}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderStaffAssignments = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">{t('hr.staffAssignments')}</h3>
        <Button onClick={() => setShowAddForm(true)}>
          <PlusIcon className="h-4 w-4 mr-2" />
          {t('hr.assignStaff')}
        </Button>
      </div>
      
      <div className="grid gap-4">
        {staffAssignments.map((assignment) => (
          <Card key={assignment.id} className="border-l-4 border-l-green-500">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-semibold text-gray-900">{assignment.employeeName}</h4>
                    <Badge className={getStatusColor(assignment.status)}>
                      {assignment.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{assignment.position}</p>
                  <p className="text-sm text-gray-600 mb-2">
                    <BuildingOfficeIcon className="h-4 w-4 inline mr-1" />
                    {assignment.workLocationName}
                  </p>
                  <p className="text-sm text-gray-600">
                    <CalendarIcon className="h-4 w-4 inline mr-1" />
                    {t('hr.startDate')}: {new Date(assignment.startDate).toLocaleDateString('id-ID')}
                    {assignment.endDate && ` - ${new Date(assignment.endDate).toLocaleDateString('id-ID')}`}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <PencilSquareIcon className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              {assignment.notes && (
                <p className="text-sm text-gray-600 mb-3 italic">{assignment.notes}</p>
              )}
              
              <div>
                <p className="font-medium text-gray-700 mb-2">{t('hr.weeklySchedule')}</p>
                <div className="grid grid-cols-7 gap-2 text-xs">
                  {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => {
                    const schedule = assignment.schedule[day as keyof typeof assignment.schedule];
                    return (
                      <div key={day} className="text-center">
                        <p className="font-medium text-gray-600 mb-1">
                          {t(`hr.${day}`).slice(0, 3)}
                        </p>
                        {schedule ? (
                          <div className="bg-green-100 text-green-800 rounded px-1 py-0.5">
                            {schedule.start}-{schedule.end}
                          </div>
                        ) : (
                          <div className="bg-gray-100 text-gray-500 rounded px-1 py-0.5">
                            {t('hr.off')}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderScheduleOverview = () => {
    const scheduleByLocation = workLocations.map(location => ({
      ...location,
      assignments: staffAssignments.filter(a => a.workLocationId === location.id)
    }));

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">{t('hr.scheduleOverview')}</h3>
        </div>
        
        <div className="grid gap-4">
          {scheduleByLocation.map((location) => (
            <Card key={location.id} className="border-l-4 border-l-purple-500">
              <CardContent className="p-4">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">{location.name}</h4>
                    <p className="text-sm text-gray-600">
                      {location.assignments.length} {t('hr.assignedStaff')}
                    </p>
                  </div>
                  <Badge className={getLocationTypeColor(location.type)}>
                    {location.type}
                  </Badge>
                </div>
                
                {location.assignments.length > 0 ? (
                  <div className="space-y-3">
                    {location.assignments.map((assignment) => (
                      <div key={assignment.id} className="border rounded-lg p-3 bg-gray-50">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-gray-900">{assignment.employeeName}</span>
                          <span className="text-sm text-gray-600">{assignment.position}</span>
                        </div>
                        <div className="grid grid-cols-7 gap-1 text-xs">
                          {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => {
                            const schedule = assignment.schedule[day as keyof typeof assignment.schedule];
                            return (
                              <div key={day} className="text-center">
                                <p className="font-medium text-gray-500 mb-1">
                                  {t(`hr.${day}`).slice(0, 1)}
                                </p>
                                {schedule ? (
                                  <div className="bg-blue-100 text-blue-800 rounded px-1 py-0.5">
                                    {schedule.start.slice(0, 5)}
                                  </div>
                                ) : (
                                  <div className="bg-gray-200 text-gray-500 rounded px-1 py-0.5">
                                    -
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">{t('hr.noStaffAssigned')}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MapPinIcon className="h-5 w-5" />
          <span>{t('hr.workplaceAssignment')}</span>
        </CardTitle>
        <CardDescription>
          {t('hr.manageWorkplaceAssignmentDescription')}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {/* Mode Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'locations', label: t('hr.workLocations'), icon: BuildingOfficeIcon },
              { id: 'assignments', label: t('hr.staffAssignments'), icon: UserGroupIcon },
              { id: 'schedules', label: t('hr.scheduleOverview'), icon: CalendarIcon }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => onModeChange(tab.id as any)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                    mode === tab.id
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
        
        {/* Content */}
        <div className="mt-6">
          {mode === 'locations' && renderWorkLocations()}
          {mode === 'assignments' && renderStaffAssignments()}
          {mode === 'schedules' && renderScheduleOverview()}
        </div>
      </CardContent>
    </Card>
  );
}
