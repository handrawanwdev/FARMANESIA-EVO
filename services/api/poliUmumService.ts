import axios from 'axios';

// Base API URL - would come from environment variables in production
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.farmanesia-evo.com/v1';

// Axios instance with common configurations
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to attach auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Types for Patient data
export interface Patient {
  id: string;
  name: string;
  mrNumber: string;
  dob: string;
  age?: number;
  gender: string;
  address: string;
  phone: string;
  insurance: string;
  insuranceNumber: string;
  lastVisit?: string;
  status?: string;
}

// Types for Queue data
export interface QueueItem {
  id: string;
  queueNumber: string;
  patientId: string;
  patientName: string;
  mrNumber: string;
  age: number;
  gender: string;
  visitDate: string;
  visitTime: string;
  complaints: string;
  status: 'waiting' | 'in_progress' | 'completed' | 'cancelled';
  doctor?: string;
  insurance?: string;
  priority?: 'normal' | 'urgent';
}

// Types for Examination data
export interface ExaminationData {
  id?: string;
  patientId: string;
  mrNumber: string;
  
  // Anamnesis
  chiefComplaint: string;
  presentIllnessHistory?: string;
  pastMedicalHistory?: string;
  allergies?: string[];
  allergyDetails?: string;
  familyHistory?: string;
  
  // Physical examination
  bloodPressureSystolic?: string;
  bloodPressureDiastolic?: string;
  temperature?: string;
  heartRate?: string;
  weight?: string;
  height?: string;
  bmi?: string;
  physicalExamNotes?: string;
  
  // Diagnosis
  diagnoses: {
    id: string;
    code: string;
    description: string;
    type: 'primary' | 'secondary';
    notes?: string;
  }[];
  
  // Procedures
  procedures: {
    selected: string[];
    custom: {
      id: string;
      name: string;
      description: string;
      notes?: string;
      cost?: number;
      images?: string[];
    }[];
    notes?: string;
  };
  
  // Prescriptions
  medications: {
    id: string;
    name: string;
    dose?: string;
    route: string;
    frequency: string;
    quantity: number;
    instructions?: string;
    note?: string;
  }[];
  
  // Follow-up
  followUp: {
    type: 'discharge' | 'referral' | 'followup';
    specialist?: string;
    referralDate?: string;
    referralReason?: string;
    referralNotes?: string;
    followUpDate?: string;
    followUpDuration?: string;
    followUpReason?: string;
    dischargeInstructions?: string;
    finalNotes?: string;
  };
  
  // Metadata
  ermData: {
    createdBy?: string;
    createdAt?: string;
    updatedBy?: string;
    updatedAt?: string;
    status: 'draft' | 'final' | 'amended';
  };
}

// Types for ICD-10 diagnoses search
export interface ICDCode {
  code: string;
  description: string;
  category?: string;
}

// Types for pagination and filters
export interface PaginationParams {
  page: number;
  perPage: number;
}

export interface PatientFilters {
  name?: string;
  mrNumber?: string;
  insurance?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
}

// API service for Poli Umum operations
const poliUmumService = {
  // Patient Queue Management
  getPatientQueue: async (filters?: PatientFilters, pagination?: PaginationParams) => {
    try {
      const response = await apiClient.get('/clinic/poli-umum/queue', { 
        params: { ...filters, ...pagination } 
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching patient queue:', error);
      throw error;
    }
  },
  
  getExaminedPatients: async (filters?: PatientFilters, pagination?: PaginationParams) => {
    try {
      const response = await apiClient.get('/clinic/poli-umum/examined', { 
        params: { ...filters, ...pagination } 
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching examined patients:', error);
      throw error;
    }
  },
  
  // Update patient status in queue
  updatePatientStatus: async (queueId: string, status: 'in_progress' | 'completed' | 'cancelled') => {
    try {
      const response = await apiClient.put(`/clinic/poli-umum/queue/${queueId}/status`, { status });
      return response.data;
    } catch (error) {
      console.error('Error updating patient status:', error);
      throw error;
    }
  },
  
  // Patient Examination
  getPatientById: async (patientId: string) => {
    try {
      const response = await apiClient.get(`/patients/${patientId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient details:', error);
      throw error;
    }
  },
  
  getExaminationById: async (examinationId: string) => {
    try {
      const response = await apiClient.get(`/clinic/poli-umum/examinations/${examinationId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching examination details:', error);
      throw error;
    }
  },
  
  saveExamination: async (examinationData: ExaminationData) => {
    try {
      // If ID exists, update existing examination, otherwise create new one
      if (examinationData.id) {
        const response = await apiClient.put(
          `/clinic/poli-umum/examinations/${examinationData.id}`, 
          examinationData
        );
        return response.data;
      } else {
        const response = await apiClient.post(
          '/clinic/poli-umum/examinations', 
          examinationData
        );
        return response.data;
      }
    } catch (error) {
      console.error('Error saving examination:', error);
      throw error;
    }
  },
  
  // ICD-10 Code Search
  searchICDCodes: async (query: string) => {
    try {
      const response = await apiClient.get('/reference/icd10', { 
        params: { query, limit: 20 } 
      });
      return response.data;
    } catch (error) {
      console.error('Error searching ICD codes:', error);
      throw error;
    }
  },
  
  // Common Procedures
  getCommonProcedures: async () => {
    try {
      const response = await apiClient.get('/clinic/procedures/common');
      return response.data;
    } catch (error) {
      console.error('Error fetching common procedures:', error);
      throw error;
    }
  },
  
  // Medicine/Drugs Search
  searchMedicines: async (query: string) => {
    try {
      const response = await apiClient.get('/pharmacy/medicines', { 
        params: { query, limit: 20 } 
      });
      return response.data;
    } catch (error) {
      console.error('Error searching medicines:', error);
      throw error;
    }
  },
  
  // Anatomy Annotations
  getAnatomyAnnotations: async (patientId: string) => {
    try {
      const response = await apiClient.get(`/clinic/anatomy/${patientId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching anatomy annotations:', error);
      throw error;
    }
  },
  
  saveAnatomyAnnotations: async (patientId: string, annotations: any[]) => {
    try {
      const response = await apiClient.post(`/clinic/anatomy/${patientId}`, { annotations });
      return response.data;
    } catch (error) {
      console.error('Error saving anatomy annotations:', error);
      throw error;
    }
  },
  
  // Dashboard Statistics
  getClinicStatistics: async (dateFrom?: string, dateTo?: string) => {
    try {
      const response = await apiClient.get('/clinic/poli-umum/statistics', { 
        params: { dateFrom, dateTo } 
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching clinic statistics:', error);
      throw error;
    }
  },

  // Export Data Functions
  exportPatientRecordToPDF: async (patientId: string, examinationId: string) => {
    try {
      const response = await apiClient.get(
        `/clinic/poli-umum/export/pdf/${patientId}/${examinationId}`, 
        { responseType: 'blob' }
      );
      return response.data;
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      throw error;
    }
  },
  
  exportPatientHistoryToExcel: async (patientId: string, dateFrom?: string, dateTo?: string) => {
    try {
      const response = await apiClient.get(
        `/clinic/poli-umum/export/excel/${patientId}`, 
        { 
          params: { dateFrom, dateTo },
          responseType: 'blob' 
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      throw error;
    }
  }
};

export default poliUmumService;
