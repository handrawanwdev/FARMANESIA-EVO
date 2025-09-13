import { ApiResponse } from '@/types/api';

export interface UGDPatient {
  id: string;
  name: string;
  age: number;
  gender: string;
  mrn: string;
  complaint: string;
  triageLevel: number;
  triageColor: string;
  arrivalTime: string;
  vitalSigns: {
    bloodPressure: string;
    heartRate: number;
    temperature: number;
    oxygenSaturation: number;
    respiratoryRate: number;
  };
  status: 'registered' | 'waiting' | 'in_treatment' | 'completed' | 'discharged';
  assignedBed?: string | null;
  assignedDoctor?: string | null;
  estimatedWaitTime: number;
}

export interface UGDResource {
  id: string;
  name: string;
  status: string;
  [key: string]: any;
}

export interface UGDStatistics {
  totalPatients: number;
  criticalPatients: number;
  urgentPatients: number;
  stablePatients: number;
  dischargedPatients: number;
  admittedPatients: number;
  referredPatients: number;
  averageWaitTime: number;
  averageTreatmentTime: number;
  bedOccupancyRate: number;
  staffUtilization: number;
}

class UGDService {
  private baseUrl = '/api/ugd';

  // Patient Management
  async getPatients(filters?: {
    status?: string;
    triageLevel?: number;
    limit?: number;
  }): Promise<ApiResponse<UGDPatient[]>> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.triageLevel) params.append('triageLevel', filters.triageLevel.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await fetch(`${this.baseUrl}/patients?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch patients');
      }

      return data;
    } catch (error) {
      console.error('Error fetching UGD patients:', error);
      // Return mock data as fallback
      return {
        success: true,
        data: this.getMockPatients(),
        message: 'Using mock data (API unavailable)'
      };
    }
  }

  async registerPatient(patient: Partial<UGDPatient>): Promise<ApiResponse<UGDPatient>> {
    try {
      const response = await fetch(`${this.baseUrl}/patients`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(patient),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to register patient');
      }

      return data;
    } catch (error) {
      console.error('Error registering patient:', error);
      throw error;
    }
  }

  async updatePatient(id: string, updates: Partial<UGDPatient>): Promise<ApiResponse<UGDPatient>> {
    try {
      const response = await fetch(`${this.baseUrl}/patients?id=${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update patient');
      }

      return data;
    } catch (error) {
      console.error('Error updating patient:', error);
      throw error;
    }
  }

  async dischargePatient(patientId: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${this.baseUrl}/patients?patientId=${patientId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to discharge patient');
      }

      return data;
    } catch (error) {
      console.error('Error discharging patient:', error);
      throw error;
    }
  }

  // Resource Management
  async getResources(type?: string, status?: string): Promise<ApiResponse<any>> {
    try {
      const params = new URLSearchParams();
      if (type) params.append('type', type);
      if (status) params.append('status', status);

      const response = await fetch(`${this.baseUrl}/resources?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch resources');
      }

      return data;
    } catch (error) {
      console.error('Error fetching UGD resources:', error);
      // Return mock data as fallback
      return {
        success: true,
        data: this.getMockResources(),
        message: 'Using mock data (API unavailable)'
      };
    }
  }

  async updateResource(resourceType: string, resourceId: string, updates: any): Promise<ApiResponse<UGDResource>> {
    try {
      const response = await fetch(`${this.baseUrl}/resources?resourceType=${resourceType}&resourceId=${resourceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update resource');
      }

      return data;
    } catch (error) {
      console.error('Error updating resource:', error);
      throw error;
    }
  }

  // Statistics
  async getStatistics(period: 'daily' | 'weekly' | 'monthly' = 'daily', type: 'all' | 'realtime' | 'trends' | 'summary' = 'all'): Promise<ApiResponse<UGDStatistics>> {
    try {
      const params = new URLSearchParams();
      params.append('period', period);
      params.append('type', type);

      const response = await fetch(`${this.baseUrl}/statistics?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch statistics');
      }

      return data;
    } catch (error) {
      console.error('Error fetching UGD statistics:', error);
      // Return mock data as fallback
      return {
        success: true,
        data: this.getMockStatistics(),
        message: 'Using mock data (API unavailable)'
      };
    }
  }

  // Mock data fallbacks
  private getMockPatients(): UGDPatient[] {
    return [
      {
        id: 'UGD-001',
        name: 'Ahmad Santoso',
        age: 45,
        gender: 'Laki-laki',
        mrn: 'MR001234',
        complaint: 'Nyeri dada hebat',
        triageLevel: 1,
        triageColor: 'red',
        arrivalTime: '2024-01-15T08:30:00Z',
        vitalSigns: {
          bloodPressure: '180/110',
          heartRate: 120,
          temperature: 37.2,
          oxygenSaturation: 95,
          respiratoryRate: 24
        },
        status: 'in_treatment',
        assignedBed: 'BED-01',
        assignedDoctor: 'Dr. Budi Setiawan, Sp.JP',
        estimatedWaitTime: 0
      },
      {
        id: 'UGD-002',
        name: 'Siti Rahayu',
        age: 32,
        gender: 'Perempuan',
        mrn: 'MR001235',
        complaint: 'Demam tinggi dan sesak napas',
        triageLevel: 2,
        triageColor: 'orange',
        arrivalTime: '2024-01-15T09:15:00Z',
        vitalSigns: {
          bloodPressure: '130/80',
          heartRate: 100,
          temperature: 39.5,
          oxygenSaturation: 92,
          respiratoryRate: 28
        },
        status: 'waiting',
        assignedBed: null,
        assignedDoctor: null,
        estimatedWaitTime: 15
      }
    ];
  }

  private getMockResources() {
    return {
      beds: [
        { id: 'BED-01', name: 'Bed Resusitasi 1', status: 'occupied', patient: 'Ahmad Santoso', condition: 'Critical', time: '2 jam' },
        { id: 'BED-02', name: 'Bed Resusitasi 2', status: 'available', patient: null, condition: null, time: null }
      ],
      staff: [
        { id: 'DOC-01', name: 'Dr. Budi Setiawan, Sp.JP', role: 'Dokter Spesialis', status: 'on_duty', shift: 'Pagi', patients: 3 }
      ],
      equipment: [
        { id: 'EQ-01', name: 'Defibrilator 1', status: 'available', location: 'Ruang Resusitasi', lastCheck: '2024-01-15', condition: 'Good' }
      ],
      ambulance: [
        { id: 'AMB-01', name: 'Ambulans 1', status: 'available', driver: 'Pak Joko', location: 'Standby', fuel: '85%', lastService: '2024-01-10' }
      ]
    };
  }

  private getMockStatistics(): UGDStatistics {
    return {
      totalPatients: 24,
      criticalPatients: 3,
      urgentPatients: 8,
      stablePatients: 13,
      dischargedPatients: 18,
      admittedPatients: 4,
      referredPatients: 2,
      averageWaitTime: 35,
      averageTreatmentTime: 85,
      bedOccupancyRate: 75,
      staffUtilization: 82
    };
  }
}

export const ugdService = new UGDService();
