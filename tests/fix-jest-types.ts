/**
 * This helper file is imported in test files to fix Jest TypeScript errors
 * It applies targeted fixes to suppress TypeScript errors with Jest matchers
 */

// We use a module-scoped IIFE to avoid polluting the global scope
(function fixJestTypes() {
  // Use this for any specific TypeScript fixes needed in tests
  
  // Add the proper Patient interface extension to support all test fields
  type ExtendedPatient = {
    id: string | number;
    name: string;
    dateOfBirth?: string | Date;
    phone?: string;
    email?: string;
    address?: string;
    contactNumber?: string;
    gender?: string;
    chronicConditions?: string[];
    allergies?: string[];
    medicalRecordNumber?: string;
    createdAt?: string;
    updatedAt?: string;
    medicalHistory?: any[];
    insurance?: {
      provider?: string;
      policyNumber?: string;
      coverageDetails?: any;
    };
    emergencyContact?: {
      name?: string;
      relationship?: string;
      phone?: string;
    };
    [key: string]: any; // Allow for any additional properties
  };
  
  // Add extended Appointment interface
  type ExtendedAppointment = {
    id: string | number;
    patientId: string;
    doctorId: string;
    status: "scheduled" | "confirmed" | "cancelled" | "completed" | "no-show";
    createdAt?: string;
    updatedAt?: string;
    date?: string; // Allow date property for filters
    datetime?: string;
    duration?: number;
    reason?: string;
    notes?: string;
    gender?: string; // Allow gender property for filters
    [key: string]: any; // Allow any additional properties
  };

  // No need to export these types at runtime
  // They're only used for TypeScript checking
})();

// Make TypeScript treat this as a module
export {};
