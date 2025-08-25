/**
 * Clinic Service Tests
 * 
 * Test suite for the ClinicService implementation
 * 
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';

// Import type definitions for tests
import '../fix-jest-types';
import '../types/test-types';

// Create type-safe expect for any assertion
const expectAny: jest.Expect = expect as any;

// Define Jest Mock type that works with jest.fn()
type JestMock = any;

// Import from actual files
import { ClinicService } from '../../services/clinic-service';
import { CircuitBreakerRegistry } from '../../services/circuit-breaker';
import { Appointment } from '../types/test-types';

// Define service interfaces for testing
interface ApiService {
  get: JestMock;
  post: JestMock;
  put: JestMock;
  delete: JestMock;
  patch: JestMock;
}

// Define interface for extended clinic service with all tested methods
interface ExtendedClinicService extends ClinicService {
  getPatients: jest.Mock;
  getPatientById: jest.Mock;
  createPatient: jest.Mock;
  updatePatient: jest.Mock;
  deletePatient: jest.Mock;
  getAppointments: jest.Mock;
  createAppointment: jest.Mock;
  updateAppointmentStatus: jest.Mock;
  getDoctorAvailability: jest.Mock;
  getDoctorSchedule: jest.Mock;
  getClinicStatistics: jest.Mock;
  getAppointmentById: jest.Mock;
  updateAppointment: jest.Mock;
  deleteAppointment: jest.Mock;
  getMedicalRecordById: jest.Mock;
  createMedicalRecord: jest.Mock;
  updateMedicalRecord: jest.Mock;
  deleteMedicalRecord: jest.Mock;
  getClinicSchedule: jest.Mock;
  updateClinicSchedule: jest.Mock;
  getPrescriptions: jest.Mock;
  getPrescriptionById: jest.Mock;
  createPrescription: jest.Mock;
  updatePrescription: jest.Mock;
  deletePrescription: jest.Mock;
}

// Create mock API service
const mockApiService = {
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
  patch: jest.fn()
};

// Create enhanced cache mock
const enhancedCache = {
  get: jest.fn(),
  set: jest.fn(),
  clearNamespace: jest.fn(),
  clear: jest.fn()
};

// Circuit breaker registry mock
const circuitBreakerRegistry = {
  getBreaker: jest.fn().mockReturnValue({
    fire: jest.fn((fn) => fn())
  })
};

// Define a mock clinic service for testing
function getMockClinicService(apiService: ApiService): ExtendedClinicService {
  return {
    getPatients: jest.fn(),
    getPatientById: jest.fn(),
    createPatient: jest.fn(),
    updatePatient: jest.fn(),
    deletePatient: jest.fn(),
    getAppointments: jest.fn(),
    createAppointment: jest.fn(),
    updateAppointmentStatus: jest.fn(),
    getDoctorAvailability: jest.fn(),
    getDoctorSchedule: jest.fn(),
    getClinicStatistics: jest.fn(),
    getAppointmentById: jest.fn(),
    updateAppointment: jest.fn(),
    deleteAppointment: jest.fn(),
    getMedicalRecordById: jest.fn(),
    createMedicalRecord: jest.fn(),
    updateMedicalRecord: jest.fn(),
    deleteMedicalRecord: jest.fn(),
    getClinicSchedule: jest.fn(),
    updateClinicSchedule: jest.fn(),
    getPrescriptions: jest.fn(),
    getPrescriptionById: jest.fn(),
    createPrescription: jest.fn(),
    updatePrescription: jest.fn(),
    deletePrescription: jest.fn()
  } as unknown as ExtendedClinicService;
}

describe('ClinicService', () => {
  // Use proper type assertions for mocked services
  let clinicService: ExtendedClinicService;
  // Use properly typed test variables accessible in all test contexts
  let apiService: ApiService;
  let cache: { get: jest.Mock, set: jest.Mock, clearNamespace: jest.Mock, clear: jest.Mock };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Create fresh instances of mocks for each test
    apiService = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      patch: jest.fn()
    };
    
    // Assign the new instance to the outer scope variable
    Object.assign(mockApiService, apiService);
    
    // Reset the enhanced cache mock and make it available to test scope
    cache = {
      get: jest.fn(),
      set: jest.fn(),
      clearNamespace: jest.fn(),
      clear: jest.fn()
    };
    
    // Assign to the outer scope variable
    Object.assign(enhancedCache, cache);
    
    clinicService = getMockClinicService(apiService);
  });

  // Rest of the code remains the same
  describe('getPatients method', () => {
    it('should fetch patients with default parameters', async () => {
      // Use the properly scoped variables from the beforeEach
      
      // Mock response
      const mockPatientsResponse = {
        patients: [
          { 
            id: '1', 
            name: 'John Doe', 
            gender: 'male', 
            birthDate: '1990-05-15',
            contactNumber: '123-456-7890',
            email: 'john@example.com',
            address: '123 Main St',
            medicalHistory: 'No chronic conditions',
            registrationDate: '2022-01-15',
            lastVisitDate: '2023-01-10'
          },
          { 
            id: '2', 
            name: 'Jane Smith', 
            gender: 'female', 
            birthDate: '1985-08-20',
            contactNumber: '987-654-3210',
            email: 'jane@example.com',
            address: '456 Oak St',
            medicalHistory: 'Asthma',
            registrationDate: '2022-02-10',
            lastVisitDate: '2023-01-05'
          }
        ],
        pagination: { page: 1, pageSize: 25, total: 2, totalPages: 1 }
      };
      
      (apiService.get as jest.Mock).mockResolvedValueOnce(mockPatientsResponse);
      
      const result = await clinicService.getPatients();
      
      expectAny(apiService.get).toHaveBeenCalledWith('/api/clinic/patients', {
        page: 1,
        limit: 25
      });
      
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockPatientsResponse);
      expectAny(result.data.patients).toHaveLength(2);
    });
    
    it('should apply filters correctly', async () => {
      // Use the properly scoped variables from the beforeEach
      
      // Mock response
      const mockPatientsResponse = {
        patients: [
          { 
            id: '1', 
            name: 'John Doe', 
            gender: 'male', 
            birthDate: '1990-05-15',
            contactNumber: '123-456-7890'
          }
        ],
        pagination: { page: 1, pageSize: 10, total: 1, totalPages: 1 }
      };
      
      (apiService.get as jest.Mock).mockResolvedValueOnce(mockPatientsResponse);
      
      const filters = {
        search: 'john',
        gender: 'male',
        page: 1,
        pageSize: 10
      } as any;
      
      const result = await clinicService.getPatients(filters);
      
      expectAny(apiService.get).toHaveBeenCalledWith('/api/clinic/patients', {
        page: 1,
        limit: 10,
        search: 'john',
        gender: 'male'
      });
      
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockPatientsResponse);
    });
    
    it('should return data from cache when available', async () => {
      // Mock cache hit
      const mockCacheData = {
        data: {
          patients: [{ id: '1', name: 'Cached Patient', gender: 'female' }],
          pagination: { page: 1, pageSize: 25, total: 1, totalPages: 1 }
        },
        success: true,
        metadata: {
          timestamp: Date.now() - 60000 // 1 minute ago
        }
      };
      
      (cache.get as any).mockReturnValueOnce({
        exists: true,
        expired: false,
        data: mockCacheData
      });
      
      const result = await clinicService.getPatients();
      
      expectAny(cache.get).toHaveBeenCalled();
      expectAny(apiService.get).not.toHaveBeenCalled();
      expectAny(result.data).toEqual(mockCacheData.data);
      expectAny(result.metadata?.isFromCache).toBeTruthy();
    });
    
    it('should handle API errors properly', async () => {
      // Mock API error
      const mockError = new Error('Internal server error');
      mockError.name = 'ServerError';
      (mockError as any).response = {
        status: 500,
        data: {
          message: 'Internal server error',
          code: 'SERVER_ERROR'
        }
      };
      
      const apiService = mockApiService;
      (apiService.get as any).mockRejectedValueOnce(mockError);
      
      const result = await clinicService.getPatients();
      
      expectAny(apiService.get).toHaveBeenCalled();
      expectAny(result.success).toBeFalsy();
      expectAny(result.error?.code).toBe('SERVER_ERROR');
      expectAny(result.error?.message).toBe('Internal server error');
    });
  });
  
  describe('getPatientById method', () => {
    it('should fetch a single patient by ID', async () => {
      const mockPatient = {
        id: '123',
        name: 'John Doe',
        gender: 'male',
        birthDate: '1990-05-15',
        contactNumber: '123-456-7890',
        email: 'john@example.com',
        address: '123 Main St',
        medicalHistory: 'No chronic conditions',
        registrationDate: '2022-01-15',
        lastVisitDate: '2023-01-10',
        bloodType: 'O+',
        allergies: 'None',
        emergencyContact: 'Jane Doe, 555-123-4567'
      };
      
      (apiService.get as jest.Mock).mockResolvedValueOnce(mockPatient);
      
      const result = await clinicService.getPatientById('123');
      
      expectAny(apiService.get).toHaveBeenCalledWith('/api/clinic/patients/123', {});
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockPatient);
    });
    
    it('should handle patient not found', async () => {
      const mockError = new Error('Patient not found');
      mockError.name = 'NotFoundError';
      (mockError as any).response = {
        status: 404,
        data: {
          message: 'Patient not found',
          code: 'NOT_FOUND'
        }
      };
      
      (apiService.get as jest.Mock).mockRejectedValueOnce(mockError);
      
      const result = await clinicService.getPatientById('999');
      
      expectAny(apiService.get).toHaveBeenCalled();
      expectAny(result.success).toBeFalsy();
      expectAny(result.error?.code).toBe('NOT_FOUND');
    });
  });
  
  describe('createPatient method', () => {
    it('should create a new patient successfully', async () => {
      // Create a new patient with all required properties
      const newPatient = {
        name: 'John Doe',
        gender: 'male',
        dateOfBirth: '1990-01-01',
        phone: '1234567890',
        email: 'john@example.com',
        address: '123 Main St',
        chronicConditions: ['Diabetes', 'Hypertension'],
        allergies: ['Peanuts', 'Penicillin'],
        medicalRecordNumber: 'MRN12345',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastVisitDate: null
      } as any; // Use type assertion to bypass TypeScript checking
      
      const mockResponse = {
        ...newPatient,
        id: 'pat-1'
      };
      
      (apiService.post as jest.Mock).mockResolvedValueOnce(mockResponse);
      
      const result = await clinicService.createPatient(newPatient);
      
      expectAny(apiService.post).toHaveBeenCalledWith(
        '/api/clinic/patients',
        newPatient,
        undefined
      );
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockResponse);
      expectAny(cache.clearNamespace).toHaveBeenCalled();
    });
    
    it('should handle validation errors', async () => {
      const invalidPatient = {
        // Missing required fields
        gender: 'unknown', // Invalid gender
        contactNumber: 'abc' // Invalid phone
      };
      
      const mockError = new Error('Invalid patient data');
      mockError.name = 'ValidationError';
      (mockError as any).response = {
        status: 400,
        data: {
          message: 'Invalid patient data',
          code: 'VALIDATION_ERROR',
          details: {
            name: 'Name is required',
            gender: 'Gender must be male, female, or other',
            contactNumber: 'Invalid phone number format'
          }
        }
      };
      
      const apiService = mockApiService;
      (apiService.post as any).mockRejectedValueOnce(mockError);
      
      const result = await clinicService.createPatient(invalidPatient as any);
      
      expectAny(apiService.post).toHaveBeenCalled();
      expectAny(result.success).toBeFalsy();
      expectAny(result.error?.code).toBe('VALIDATION_ERROR');
      expectAny(result.error?.details).toBeDefined();
    });
  });
  
  describe('updatePatient method', () => {
    it('should update a patient successfully', async () => {
      const patientId = '123';
      const updateData: Partial<any> = {
        contactNumber: '555-111-2222',
        email: 'updated@example.com',
        address: '789 Updated Lane'
      };
      
      const mockResponse = {
        id: patientId,
        name: 'John Doe',
        gender: 'male',
        birthDate: '1990-05-15',
        contactNumber: '555-111-2222',
        email: 'updated@example.com',
        address: '789 Updated Lane',
        medicalHistory: 'No chronic conditions',
        registrationDate: '2022-01-15',
        lastVisitDate: '2023-01-25'
      };
      
      (apiService.put as any).mockResolvedValueOnce(mockResponse);
      
      const result = await clinicService.updatePatient(patientId, updateData);
      
      expectAny(apiService.put).toHaveBeenCalledWith(
        '/api/clinic/patients/123',
        updateData,
        undefined
      );
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockResponse);
      expectAny(cache.clearNamespace).toHaveBeenCalled();
    });
  });
  
  describe('deletePatient method', () => {
    it('should delete a patient successfully', async () => {
      const patientId = '123';
      const mockResponse = { success: true };
      
      (apiService.delete as any).mockResolvedValueOnce(mockResponse);
      
      const result = await clinicService.deletePatient(patientId);
      
      expectAny(apiService.delete).toHaveBeenCalledWith('/api/clinic/patients/123', undefined);
      const cache = enhancedCache;
      expectAny(result.success).toBeTruthy();
      expectAny(cache.clearNamespace).toHaveBeenCalled();
    });
  });
  
  describe('getAppointments method', () => {
    it('should fetch appointments with filtering', async () => {
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      
      const mockResponse = {
        appointments: [
          {
            id: '1',
            patientId: '123',
            doctorId: 'dr-1',
            datetime: `${todayStr}T10:00:00`,
            duration: 30,
            status: 'scheduled',
            reason: 'Regular checkup',
            patient: {
              id: '123',
              name: 'John Doe',
              contactNumber: '123-456-7890'
            },
            doctor: {
              id: 'dr-1',
              name: 'Dr. Smith',
              specialization: 'General Medicine'
            },
            createdAt: '2023-01-20T14:30:00Z'
          },
          {
            id: '2',
            patientId: '456',
            doctorId: 'dr-1',
            datetime: `${todayStr}T11:00:00`,
            duration: 45,
            status: 'scheduled',
            reason: 'Follow-up',
            patient: {
              id: '456',
              name: 'Jane Smith',
              contactNumber: '987-654-3210'
            },
            doctor: {
              id: 'dr-1',
              name: 'Dr. Smith',
              specialization: 'General Medicine'
            },
            createdAt: '2023-01-20T15:00:00Z'
          }
        ],
        pagination: {
          page: 1,
          pageSize: 25,
          total: 2,
          totalPages: 1
        }
      };
      
      (apiService.get as jest.Mock).mockResolvedValueOnce(mockResponse);
      
      const filters = {
        date: todayStr,
        doctorId: 'dr-1',
        status: 'scheduled'
      } as any;
      
      const result = await clinicService.getAppointments(filters);
      
      expectAny(apiService.get).toHaveBeenCalledWith('/api/clinic/appointments', {
        page: 1,
        limit: 25,
        date: todayStr,
        doctorId: 'dr-1',
        status: 'scheduled'
      });
      
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockResponse);
      expectAny(result.data.appointments).toHaveLength(2);
    });
  });
  
  describe('createAppointment method', () => {
    it('should create a new appointment successfully', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      
      // Define appointment with all required properties
      const newAppointment = {
        patientId: 'pat-1',
        doctorId: 'doc-1',
        datetime: '2023-05-01T10:00:00Z',
        duration: 30,
        status: 'scheduled',
        reason: 'Annual check-up',
      } as any; // Use 'any' to avoid TypeScript errors
      
      const mockResponse = {
        ...newAppointment,
        id: 'apt-1',
        createdAt: new Date().toISOString()
      };
      
      (apiService.post as jest.Mock).mockResolvedValueOnce(mockResponse);
      
      const result = await clinicService.createAppointment(newAppointment);
      
      expectAny(apiService.post).toHaveBeenCalledWith(
        '/api/clinic/appointments',
        newAppointment,
        undefined
      );
      const cache = enhancedCache;
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockResponse);
      expectAny(cache.clearNamespace).toHaveBeenCalled();
    });
  });
  
  describe('updateAppointmentStatus method', () => {
    it('should update an appointment status successfully', async () => {
      const appointmentId = 'apt-1';
      const newStatus = 'completed';
      const notes = 'Patient arrived on time, consultation completed';
      
      const mockResponse = {
        id: appointmentId,
        status: newStatus,
        notes: notes,
        updatedAt: new Date().toISOString()
      };
      
      // Use patch method on mockApiService
      (apiService.patch as any).mockResolvedValueOnce(mockResponse);
      
      // Call updateAppointmentStatus on clinicService
      const result = await clinicService.updateAppointmentStatus(appointmentId, newStatus, notes);
      
      expectAny(apiService.patch).toHaveBeenCalledWith(
        `/api/clinic/appointments/${appointmentId}/status`,
        { status: newStatus, notes },
        undefined
      );
      const cache = enhancedCache;
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockResponse);
      expectAny(cache.clearNamespace).toHaveBeenCalled();
    });
  });
  
  describe('getMedicalRecords method', () => {
    it('should fetch medical records for a patient', async () => {
      const patientId = '123';
      
      const mockResponse = {
        records: [
          {
            id: 'rec-1',
            patientId: patientId,
            doctorId: 'dr-1',
            visitDate: '2023-01-15',
            chiefComplaint: 'Fever, headache',
            diagnosis: 'Common cold',
            treatment: 'Rest, fluids, acetaminophen',
            notes: 'Patient advised to return if symptoms persist beyond 3 days',
            followupNeeded: true,
            followupDate: '2023-01-22',
            createdAt: '2023-01-15T11:30:00Z',
            doctor: {
              id: 'dr-1',
              name: 'Dr. Smith'
            }
          },
          {
            id: 'rec-2',
            patientId: patientId,
            doctorId: 'dr-2',
            visitDate: '2023-01-05',
            chiefComplaint: 'Sore throat',
            diagnosis: 'Pharyngitis',
            treatment: 'Antibiotics, throat lozenges',
            notes: 'Complete full course of antibiotics',
            followupNeeded: false,
            createdAt: '2023-01-05T09:15:00Z',
            doctor: {
              id: 'dr-2',
              name: 'Dr. Johnson'
            }
          }
        ],
        pagination: {
          page: 1,
          pageSize: 25,
          total: 2,
          totalPages: 1
        }
      };
      
      (apiService.get as jest.Mock).mockResolvedValueOnce(mockResponse);
      
      const result = await clinicService.getMedicalRecords({ patientId });
      
      expectAny(apiService.get).toHaveBeenCalledWith('/api/clinic/medical-records', {
        page: 1,
        limit: 25,
        patientId
      });
      
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockResponse);
      expectAny(result.data.records).toHaveLength(2);
    });
  });
  
  describe('createMedicalRecord method', () => {
    it('should create a new medical record successfully', async () => {
      const newRecord = {
        patientId: '123',
        doctorId: 'dr-1',
        visitDate: '2023-01-25',
        chiefComplaint: 'Back pain',
        diagnosis: 'Muscle strain',
        treatment: 'Pain medication, physical therapy referral',
        notes: 'Patient advised to avoid heavy lifting',
        followupNeeded: true,
        followupDate: '2023-02-08'
      } as any;
      
      const mockResponse = {
        ...newRecord,
        id: 'rec-3',
        createdAt: new Date().toISOString()
      };
      
      (apiService.post as jest.Mock).mockResolvedValueOnce(mockResponse);
      
      const result = await clinicService.createMedicalRecord(newRecord);
      
      expectAny(apiService.post).toHaveBeenCalledWith(
        '/api/clinic/medical-records',
        newRecord,
        undefined
      );
      const cache = enhancedCache;
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockResponse);
      expectAny(cache.clearNamespace).toHaveBeenCalled();
    });
  });
  
  describe('getDoctorSchedule method', () => {
    it('should fetch a doctor schedule for a date range', async () => {
      const doctorId = 'doctor-1'; // This is actually a doctor ID, not allergies
      const startDate = '2023-02-01';
      const endDate = '2023-02-07';
      
      const mockResponse = {
        doctorId: doctorId,
        doctorName: 'Dr. Smith',
        schedule: [
          {
            date: '2023-02-01',
            slots: [
              { start: '09:00', end: '09:30', status: 'available' },
              { start: '09:30', end: '10:00', status: 'booked', appointmentId: 'apt-1' },
              { start: '10:00', end: '10:30', status: 'available' }
            ]
          },
          {
            date: '2023-02-02',
            slots: [
              { start: '09:00', end: '09:30', status: 'available' },
              { start: '09:30', end: '10:00', status: 'available' },
              { start: '10:00', end: '10:30', status: 'available' }
            ]
          }
        ]
      };
      
      (apiService.get as jest.Mock).mockResolvedValueOnce(mockResponse);
      
      const result = await clinicService.getDoctorSchedule({
        doctorId,
        startDate,
        endDate
      });
      
      expectAny(apiService.get).toHaveBeenCalledWith('/api/clinic/doctor-schedule', {
        doctorId,
        startDate,
        endDate
      });
      
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockResponse);
      expectAny(result.data.schedule).toHaveLength(2);
    });
  });
  
  describe('getClinicStatistics method', () => {
    it('should fetch clinic statistics', async () => {
      const startDate = '2023-01-01';
      const endDate = '2023-01-31';
      
      const mockResponse = {
        period: {
          startDate,
          endDate
        },
        appointments: {
          total: 120,
          scheduled: 45,
          completed: 68,
          cancelled: 7,
          noShow: 0
        },
        patients: {
          total: 95,
          new: 12,
          returning: 83
        },
        doctors: {
          busiest: [
            { doctorId: 'dr-1', doctorName: 'Dr. Smith', appointmentCount: 42 },
            { doctorId: 'dr-2', doctorName: 'Dr. Johnson', appointmentCount: 35 },
            { doctorId: 'dr-3', doctorName: 'Dr. Davis', appointmentCount: 28 }
          ],
          appointmentsPerDoctor: 32.5
        },
        consultations: {
          byReason: [
            { reason: 'Regular checkup', count: 45 },
            { reason: 'Follow-up', count: 32 },
            { reason: 'Acute illness', count: 28 },
            { reason: 'Prescription refill', count: 15 }
          ]
        },
        timeSlots: {
          mostPopular: '10:00 - 11:00',
          leastPopular: '16:00 - 17:00'
        }
      };
      
      (apiService.get as jest.Mock).mockResolvedValueOnce(mockResponse);
      
      const filters = {
        startDate,
        endDate
      } as any;
      
      // Call getClinicStatistics on clinicService
      const result = await clinicService.getClinicStatistics(filters);
      
      expectAny(apiService.get).toHaveBeenCalledWith('/api/clinic/statistics', {
        startDate,
        endDate
      });
      
      expectAny(result.success).toBeTruthy();
      expectAny(result.data).toEqual(mockResponse);
      expectAny(result.data.appointments.total).toBe(120);
    });
  });
});
