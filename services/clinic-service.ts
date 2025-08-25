/**
 * Clinic Service
 * 
 * Standardized service implementation for the clinic module
 */

import { BaseService, ServiceResponse, BaseServiceOptions } from './base-service';

// Clinic service options
interface ClinicServiceOptions extends BaseServiceOptions {
  defaultPageSize?: number;
}

// Patient interfaces
export interface Patient {
  id: string;
  name: string;
  medicalRecordNumber: string;
  dateOfBirth?: string;
  gender?: string | 'male' | 'female' | 'other';
  phone?: string;
  email?: string;
  address?: string;
  contactNumber?: string;
  bloodType?: string;
  emergencyContact?: string | {
    name?: string;
    relationship?: string;
    phone?: string;
  };
  registrationDate?: string;
  lastVisitDate?: string | null;
  medicalHistory?: any;
  insuranceInfo?: {
    provider?: string;
    policyNumber?: string;
    coverageType?: string;
  };
  allergies?: string | string[];
  chronicConditions?: string[];
  insuranceProvider?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PatientListResponse {
  patients: Patient[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// Appointment interfaces
export interface Appointment {
  id: string;
  patientId: string;
  patient?: Patient;
  doctorId: string;
  doctor?: {
    id: string;
    name: string;
    specialization?: string;
  };
  date: string;
  timeSlot: string;
  duration: number; // in minutes
  status: 'scheduled' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
  type: 'initial' | 'follow-up' | 'consultation' | 'procedure';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentListResponse {
  appointments: Appointment[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// Medical record interfaces
export interface MedicalRecord {
  id: string;
  patientId: string;
  appointmentId?: string;
  visitDate: string;
  chiefComplaint?: string;
  diagnosis?: string[];
  treatment?: string;
  prescription?: {
    id: string;
    medications: Array<{
      name: string;
      dosage: string;
      frequency: string;
      duration: string;
      quantity: number;
    }>;
  };
  notes?: string;
  followUpNeeded?: boolean;
  followUpDate?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface MedicalRecordListResponse {
  records: MedicalRecord[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Clinic Service Implementation
 */
export class ClinicService extends BaseService {
  private static instance: ClinicService;
  
  // Default clinic service options
  private static defaultOptions: ClinicServiceOptions = {
    namespace: 'clinic',
    baseEndpoint: '/api/clinic',
    useCache: true,
    fallbackToOfflineData: true,
    defaultPageSize: 20,
    cacheConfig: {
      ttl: 10 * 60 * 1000, // 10 minutes
      refreshThreshold: 60 * 1000, // Refresh 1 minute before expiry
      staleWhileRevalidate: true
    }
  };
  
  private constructor(options: Partial<ClinicServiceOptions> = {}) {
    super({ ...ClinicService.defaultOptions, ...options });
  }
  
  /**
   * Get the singleton instance
   */
  public static getInstance(options: Partial<ClinicServiceOptions> = {}): ClinicService {
    if (!ClinicService.instance) {
      ClinicService.instance = new ClinicService(options);
    }
    return ClinicService.instance;
  }
  
  /**
   * Get patients with filtering and pagination
   */
  public async getPatients(params: {
    page?: number;
    pageSize?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    insuranceProvider?: string;
  } = {}): Promise<ServiceResponse<PatientListResponse>> {
    const queryParams = {
      page: params.page || 1,
      limit: params.pageSize || this.options.defaultPageSize,
      ...params
    };
    
    return this.get<PatientListResponse>('patients', queryParams);
  }
  
  /**
   * Get a patient by ID
   */
  public async getPatientById(id: string): Promise<ServiceResponse<Patient>> {
    return this.get<Patient>(`patients/${id}`);
  }
  
  /**
   * Create a new patient
   */
  public async createPatient(patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>): Promise<ServiceResponse<Patient>> {
    return this.create<Patient>('patients', patient);
  }
  
  /**
   * Update an existing patient
   */
  public async updatePatient(id: string, patient: Partial<Patient>): Promise<ServiceResponse<Patient>> {
    return this.update<Patient>('patients', id, patient);
  }
  
  /**
   * Delete a patient
   */
  public async deletePatient(id: string): Promise<ServiceResponse<{ success: boolean }>> {
    return this.delete<{ success: boolean }>('patients', id);
  }
  
  /**
   * Get appointments with filtering and pagination
   */
  public async getAppointments(params: {
    page?: number;
    pageSize?: number;
    patientId?: string;
    doctorId?: string;
    status?: 'scheduled' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
    startDate?: string;
    endDate?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  } = {}): Promise<ServiceResponse<AppointmentListResponse>> {
    const queryParams = {
      page: params.page || 1,
      limit: params.pageSize || this.options.defaultPageSize,
      ...params
    };
    
    return this.get<AppointmentListResponse>('appointments', queryParams);
  }
  
  /**
   * Get an appointment by ID
   */
  public async getAppointmentById(id: string): Promise<ServiceResponse<Appointment>> {
    return this.get<Appointment>(`appointments/${id}`);
  }
  
  /**
   * Create a new appointment
   */
  public async createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>): Promise<ServiceResponse<Appointment>> {
    return this.create<Appointment>('appointments', appointment, {
      invalidateCache: true
    });
  }
  
  /**
   * Update an existing appointment
   */
  public async updateAppointment(id: string, appointment: Partial<Appointment>): Promise<ServiceResponse<Appointment>> {
    return this.update<Appointment>('appointments', id, appointment, {
      invalidateCache: true
    });
  }
  
  /**
   * Delete an appointment
   */
  public async deleteAppointment(id: string): Promise<ServiceResponse<{ success: boolean }>> {
    return this.delete<{ success: boolean }>('appointments', id);
  }
  
  /**
   * Get medical records with filtering and pagination
   */
  public async getMedicalRecords(params: {
    page?: number;
    pageSize?: number;
    patientId?: string;
    appointmentId?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  } = {}): Promise<ServiceResponse<MedicalRecordListResponse>> {
    const queryParams = {
      page: params.page || 1,
      limit: params.pageSize || this.options.defaultPageSize,
      ...params
    };
    
    return this.get<MedicalRecordListResponse>('medical-records', queryParams);
  }
  
  /**
   * Get a medical record by ID
   */
  public async getMedicalRecordById(id: string): Promise<ServiceResponse<MedicalRecord>> {
    return this.get<MedicalRecord>(`medical-records/${id}`);
  }
  
  /**
   * Create a new medical record
   */
  public async createMedicalRecord(record: Omit<MedicalRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<ServiceResponse<MedicalRecord>> {
    return this.create<MedicalRecord>('medical-records', record);
  }
  
  /**
   * Update an existing medical record
   */
  public async updateMedicalRecord(id: string, record: Partial<MedicalRecord>): Promise<ServiceResponse<MedicalRecord>> {
    return this.update<MedicalRecord>('medical-records', id, record);
  }
  
  /**
   * Get doctor schedule
   */
  public async getDoctorSchedule(params: {
    doctorId: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ServiceResponse<Array<{
    date: string;
    slots: Array<{
      id: string;
      time: string;
      duration: number;
      isAvailable: boolean;
      appointmentId?: string;
    }>;
  }>>> {
    return this.get<any>('schedules/doctor', params);
  }
  
  /**
   * Get available time slots for a specific date
   */
  public async getAvailableTimeSlots(params: {
    date: string;
    doctorId?: string;
  }): Promise<ServiceResponse<Array<{
    doctorId: string;
    doctorName: string;
    specialization: string;
    availableSlots: Array<{
      time: string;
      duration: number;
    }>;
  }>>> {
    return this.get<any>('schedules/available-slots', params);
  }
  
  /**
   * Get patient statistics
   */
  public async getPatientStatistics(): Promise<ServiceResponse<{
    totalPatients: number;
    newPatientsThisMonth: number;
    averageVisitsPerPatient: number;
    patientsByGender: { male: number, female: number, other: number };
    patientsByAgeGroup: Array<{ group: string, count: number }>;
  }>> {
    return this.get<any>('statistics/patients');
  }
  
  /**
   * Get appointment statistics
   */
  public async getAppointmentStatistics(params: {
    startDate?: string;
    endDate?: string;
  } = {}): Promise<ServiceResponse<{
    totalAppointments: number;
    appointmentsByStatus: Record<string, number>;
    appointmentsByType: Record<string, number>;
    appointmentsByDay: Array<{ date: string, count: number }>;
  }>> {
    return this.get<any>('statistics/appointments', params);
  }
  
  /**
   * Get doctor's performance metrics
   */
  public async getDoctorPerformance(params: {
    doctorId?: string;
    startDate?: string;
    endDate?: string;
  } = {}): Promise<ServiceResponse<{
    patientsServed: number;
    appointmentsCompleted: number;
    averageDuration: number;
    noShowRate: number;
    patientSatisfaction?: number;
  }>> {
    return this.get<any>('statistics/doctor-performance', params);
  }
}
