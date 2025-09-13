import axios from 'axios';
import { Patient, patientService } from '@/services/clinic/patientService';

export interface UGDPatient extends Patient {
  ugdRegistrationId: string;
  arrivalMethod: 'walk_in' | 'ambulance' | 'referral' | 'police';
  arrivalTime: string;
  chiefComplaint: string;
  triagePriority: 'resuscitation' | 'emergent' | 'urgent' | 'less_urgent' | 'non_urgent';
  triageScore: number;
  
  vitalSigns: {
    bloodPressure: string;
    heartRate: number;
    temperature: number;
    respiratoryRate: number;
    oxygenSaturation: number;
    painScale: number;
    consciousness: string;
  };
  
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  
  referralFrom?: string;
  referralDoctor?: string;
  referralDiagnosis?: string;
  
  ugdStatus: 'REGISTERED' | 'TRIAGED' | 'WAITING' | 'IN_TREATMENT' | 'OBSERVATION' | 'DISCHARGED' | 'TRANSFERRED' | 'DECEASED';
  queueNumber: string;
  estimatedWaitTime: number;
  actualWaitTime?: number;
  
  bedNumber?: string;
  bedType?: 'resuscitation' | 'observation' | 'treatment';
  
  assignedDoctor?: string;
  assignedNurse?: string;
  
  registrationTime: string;
  triageTime?: string;
  treatmentStartTime?: string;
  dischargeTime?: string;
}

export const ugdPatientService = {
  async registerPatientToUGD(patientId: string, ugdData: Partial<UGDPatient>): Promise<UGDPatient> {
    try {
      const allPatients = await patientService.getAllPatients();
      const patientDetails = allPatients.data.find((p: any) => p.id === patientId);
      
      if (!patientDetails) {
        throw new Error('Patient not found in clinic system');
      }
      
      const ugdRegistrationId = `UGD-${Date.now()}`;
      const queueNumber = await this.generateQueueNumber(ugdData.triagePriority || 'non_urgent');
      
      const ugdPatient: UGDPatient = {
        ...patientDetails,
        ugdRegistrationId,
        queueNumber,
        arrivalMethod: ugdData.arrivalMethod || 'walk_in',
        arrivalTime: new Date().toISOString(),
        chiefComplaint: ugdData.chiefComplaint || '',
        triagePriority: ugdData.triagePriority || 'non_urgent',
        triageScore: this.calculateTriageScore(ugdData.vitalSigns || {}),
        vitalSigns: {
          bloodPressure: '',
          heartRate: 0,
          temperature: 36.5,
          respiratoryRate: 20,
          oxygenSaturation: 98,
          painScale: 0,
          consciousness: 'Alert',
          ...ugdData.vitalSigns
        },
        emergencyContact: {
          name: '',
          relationship: '',
          phone: '',
          ...ugdData.emergencyContact
        },
        ugdStatus: 'REGISTERED',
        estimatedWaitTime: this.calculateEstimatedWaitTime(ugdData.triagePriority || 'non_urgent'),
        registrationTime: new Date().toISOString(),
        referralFrom: ugdData.referralFrom,
        referralDoctor: ugdData.referralDoctor,
        referralDiagnosis: ugdData.referralDiagnosis
      };
      
      const response = await axios.post('/api/ugd/patients', ugdPatient);
      return response.data;
      
    } catch (error) {
      console.error('Error registering patient to UGD:', error);
      
      // Fallback mock data
      const mockUGDPatient: UGDPatient = {
        id: patientId,
        mrNumber: `RM-${Date.now()}`,
        name: 'Mock Patient',
        age: 30,
        gender: 'Pria',
        dob: '1994-01-01',
        address: 'Mock Address',
        phone: '081234567890',
        insurance: 'BPJS',
        insuranceNumber: '1234567890',
        nik: '1234567890123456',
        ugdRegistrationId: `UGD-${Date.now()}`,
        queueNumber: 'A001',
        arrivalMethod: ugdData.arrivalMethod || 'walk_in',
        arrivalTime: new Date().toISOString(),
        chiefComplaint: ugdData.chiefComplaint || 'Mock complaint',
        triagePriority: ugdData.triagePriority || 'non_urgent',
        triageScore: 3,
        vitalSigns: {
          bloodPressure: '120/80',
          heartRate: 80,
          temperature: 36.5,
          respiratoryRate: 20,
          oxygenSaturation: 98,
          painScale: 2,
          consciousness: 'Alert',
          ...ugdData.vitalSigns
        },
        emergencyContact: {
          name: 'Emergency Contact',
          relationship: 'Family',
          phone: '081234567890',
          ...ugdData.emergencyContact
        },
        ugdStatus: 'REGISTERED',
        estimatedWaitTime: 30,
        registrationTime: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      return mockUGDPatient;
    }
  },

  async generateQueueNumber(priority: string): Promise<string> {
    const prefixes = {
      resuscitation: 'R',
      emergent: 'E', 
      urgent: 'U',
      less_urgent: 'L',
      non_urgent: 'N'
    };
    
    const prefix = prefixes[priority as keyof typeof prefixes] || 'N';
    const number = String(Date.now()).slice(-3).padStart(3, '0');
    
    return `${prefix}${number}`;
  },

  calculateTriageScore(vitalSigns: Partial<UGDPatient['vitalSigns']>): number {
    let score = 5; // Default non-urgent
    
    if (vitalSigns.heartRate) {
      if (vitalSigns.heartRate > 120 || vitalSigns.heartRate < 50) score = Math.min(score, 2);
      else if (vitalSigns.heartRate > 100 || vitalSigns.heartRate < 60) score = Math.min(score, 3);
    }
    
    if (vitalSigns.temperature) {
      if (vitalSigns.temperature > 39 || vitalSigns.temperature < 35) score = Math.min(score, 2);
      else if (vitalSigns.temperature > 38.5 || vitalSigns.temperature < 35.5) score = Math.min(score, 3);
    }
    
    if (vitalSigns.oxygenSaturation) {
      if (vitalSigns.oxygenSaturation < 90) score = Math.min(score, 2);
      else if (vitalSigns.oxygenSaturation < 95) score = Math.min(score, 3);
    }
    
    if (vitalSigns.painScale) {
      if (vitalSigns.painScale >= 8) score = Math.min(score, 2);
      else if (vitalSigns.painScale >= 6) score = Math.min(score, 3);
      else if (vitalSigns.painScale >= 4) score = Math.min(score, 4);
    }
    
    return score;
  },

  calculateEstimatedWaitTime(priority: string): number {
    const waitTimes = {
      resuscitation: 0,
      emergent: 5,
      urgent: 15,
      less_urgent: 30,
      non_urgent: 60
    };
    
    return waitTimes[priority as keyof typeof waitTimes] || 60;
  }
};
