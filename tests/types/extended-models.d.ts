/**
 * Extended model definitions for tests
 *
 * This file extends the base models with additional properties needed for testing
 */

import { Patient as BasePatient, Appointment as BaseAppointment } from '../../services/clinic-service';

declare global {
  // Extend the Patient interface to include all properties used in tests
  interface Patient extends BasePatient {
    contactNumber?: string;
    gender?: string;
    bloodType?: string;
    emergencyContact?: string | {
      name?: string;
      relationship?: string;
      phone?: string;
    };
    registrationDate?: string;
    lastVisitDate?: string | null;
    medicalHistory?: any;
    allergies?: string | string[];
    chronicConditions?: string[];
    insuranceProvider?: string;
    [key: string]: any; // Allow additional properties for testing
  }

  // Extend the Appointment interface to include all properties used in tests
  interface Appointment extends BaseAppointment {
    date?: string; // Used in filters
    gender?: string; // Used in filters
    [key: string]: any; // Allow additional properties for testing
  }
}

// Make TypeScript treat this as a module
export {};
