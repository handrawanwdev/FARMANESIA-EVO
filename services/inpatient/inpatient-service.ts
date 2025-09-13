import { Room, Bed, Patient, InpatientAdmission, VitalSigns, NursingNote, MedicationOrder, MedicationAdministration, WardStatistics } from '@/types/inpatient';

export class InpatientService {
  private static instance: InpatientService;
  
  public static getInstance(): InpatientService {
    if (!InpatientService.instance) {
      InpatientService.instance = new InpatientService();
    }
    return InpatientService.instance;
  }

  // Room Management
  async getRooms(): Promise<Room[]> {
    try {
      const response = await fetch('/api/inpatient/rooms');
      if (!response.ok) throw new Error('Failed to fetch rooms');
      return await response.json();
    } catch (error) {
      console.error('Error fetching rooms:', error);
      return this.getMockRooms();
    }
  }

  async updateRoom(roomId: string, updates: Partial<Room>): Promise<Room> {
    try {
      const response = await fetch(`/api/inpatient/rooms/${roomId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (!response.ok) throw new Error('Failed to update room');
      return await response.json();
    } catch (error) {
      console.error('Error updating room:', error);
      throw error;
    }
  }

  // Bed Management
  async getBeds(): Promise<Bed[]> {
    try {
      const response = await fetch('/api/inpatient/beds');
      if (!response.ok) throw new Error('Failed to fetch beds');
      return await response.json();
    } catch (error) {
      console.error('Error fetching beds:', error);
      return this.getMockBeds();
    }
  }

  async updateBed(bedId: string, updates: Partial<Bed>): Promise<Bed> {
    try {
      const response = await fetch(`/api/inpatient/beds/${bedId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (!response.ok) throw new Error('Failed to update bed');
      return await response.json();
    } catch (error) {
      console.error('Error updating bed:', error);
      throw error;
    }
  }

  async changeBedStatus(bedId: string, status: Bed['status']): Promise<Bed> {
    return this.updateBed(bedId, { status });
  }

  // Patient Management
  async getPatients(): Promise<Patient[]> {
    try {
      const response = await fetch('/api/inpatient/patients');
      if (!response.ok) throw new Error('Failed to fetch patients');
      return await response.json();
    } catch (error) {
      console.error('Error fetching patients:', error);
      return this.getMockPatients();
    }
  }

  async admitPatient(bedId: string, patientId: string, admissionData: Omit<InpatientAdmission, 'id' | 'patientId' | 'bedId'>): Promise<InpatientAdmission> {
    try {
      const response = await fetch('/api/inpatient/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bedId, patientId, ...admissionData })
      });
      if (!response.ok) throw new Error('Failed to admit patient');
      return await response.json();
    } catch (error) {
      console.error('Error admitting patient:', error);
      throw error;
    }
  }

  async dischargePatient(bedId: string, dischargeData: { type: string; notes?: string }): Promise<void> {
    try {
      const response = await fetch(`/api/inpatient/beds/${bedId}/discharge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dischargeData)
      });
      if (!response.ok) throw new Error('Failed to discharge patient');
    } catch (error) {
      console.error('Error discharging patient:', error);
      throw error;
    }
  }

  // Vital Signs Management
  async getVitalSigns(patientId: string): Promise<VitalSigns[]> {
    try {
      const response = await fetch(`/api/inpatient/patients/${patientId}/vitals`);
      if (!response.ok) throw new Error('Failed to fetch vital signs');
      return await response.json();
    } catch (error) {
      console.error('Error fetching vital signs:', error);
      return this.getMockVitalSigns(patientId);
    }
  }

  async addVitalSigns(patientId: string, vitalSigns: Omit<VitalSigns, 'id' | 'patientId'>): Promise<VitalSigns> {
    try {
      const response = await fetch(`/api/inpatient/patients/${patientId}/vitals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, ...vitalSigns })
      });
      if (!response.ok) throw new Error('Failed to add vital signs');
      return await response.json();
    } catch (error) {
      console.error('Error adding vital signs:', error);
      throw error;
    }
  }

  // Nursing Notes Management
  async getNursingNotes(patientId: string): Promise<NursingNote[]> {
    try {
      const response = await fetch(`/api/inpatient/patients/${patientId}/nursing-notes`);
      if (!response.ok) throw new Error('Failed to fetch nursing notes');
      return await response.json();
    } catch (error) {
      console.error('Error fetching nursing notes:', error);
      return this.getMockNursingNotes(patientId);
    }
  }

  async addNursingNote(patientId: string, note: Omit<NursingNote, 'id' | 'patientId'>): Promise<NursingNote> {
    try {
      const response = await fetch(`/api/inpatient/patients/${patientId}/nursing-notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, ...note })
      });
      if (!response.ok) throw new Error('Failed to add nursing note');
      return await response.json();
    } catch (error) {
      console.error('Error adding nursing note:', error);
      throw error;
    }
  }

  // Medication Management
  async getMedicationOrders(patientId: string): Promise<MedicationOrder[]> {
    try {
      const response = await fetch(`/api/inpatient/patients/${patientId}/medications`);
      if (!response.ok) throw new Error('Failed to fetch medication orders');
      return await response.json();
    } catch (error) {
      console.error('Error fetching medication orders:', error);
      return this.getMockMedicationOrders(patientId);
    }
  }

  async getMedicationAdministrations(patientId: string): Promise<MedicationAdministration[]> {
    try {
      const response = await fetch(`/api/inpatient/patients/${patientId}/medication-administrations`);
      if (!response.ok) throw new Error('Failed to fetch medication administrations');
      return await response.json();
    } catch (error) {
      console.error('Error fetching medication administrations:', error);
      return this.getMockMedicationAdministrations(patientId);
    }
  }

  async administerMedication(patientId: string, administration: Omit<MedicationAdministration, 'id' | 'patientId'>): Promise<MedicationAdministration> {
    try {
      const response = await fetch(`/api/inpatient/patients/${patientId}/medication-administrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, ...administration })
      });
      if (!response.ok) throw new Error('Failed to administer medication');
      return await response.json();
    } catch (error) {
      console.error('Error administering medication:', error);
      throw error;
    }
  }

  // Statistics
  async getWardStatistics(): Promise<WardStatistics> {
    try {
      const response = await fetch('/api/inpatient/statistics');
      if (!response.ok) throw new Error('Failed to fetch statistics');
      return await response.json();
    } catch (error) {
      console.error('Error fetching statistics:', error);
      return this.getMockStatistics();
    }
  }

  // Mock Data Methods
  private getMockRooms(): Room[] {
    return [
      {
        id: 'room-1',
        number: '101',
        name: 'Ruang Melati 1',
        type: 'standard',
        capacity: 4,
        occupiedBeds: 2,
        availableBeds: 2,
        facilities: ['AC', 'TV', 'Kamar Mandi Dalam'],
        status: 'active'
      },
      {
        id: 'room-2',
        number: '102',
        name: 'Ruang Melati 2',
        type: 'vip',
        capacity: 2,
        occupiedBeds: 1,
        availableBeds: 1,
        facilities: ['AC', 'TV', 'Kulkas', 'Sofa', 'Kamar Mandi Dalam'],
        status: 'active'
      }
    ];
  }

  private getMockBeds(): Bed[] {
    return [
      {
        id: 'bed-1',
        roomId: 'room-1',
        number: 'A1',
        type: 'standard',
        position: 'window',
        status: 'occupied',
        patientId: 'patient-1',
        admissionId: 'admission-1',
        equipment: ['Monitor', 'Infus Stand'],
        notes: null
      },
      {
        id: 'bed-2',
        roomId: 'room-1',
        number: 'A2',
        type: 'standard',
        position: 'door',
        status: 'available',
        patientId: null,
        admissionId: null,
        equipment: ['Monitor'],
        notes: null
      }
    ];
  }

  private getMockPatients(): Patient[] {
    return [
      {
        id: 'patient-1',
        mrNumber: 'MR001234',
        name: 'Siti Aminah',
        dateOfBirth: '1985-05-15',
        gender: 'female',
        address: 'Jl. Merdeka No. 123, Jakarta',
        phone: '081234567890',
        emergencyContact: {
          name: 'Ahmad Aminah',
          relationship: 'Suami',
          phone: '081234567891'
        },
        insurance: {
          type: 'BPJS',
          number: 'BPJS123456789',
          class: 'Kelas 2'
        }
      }
    ];
  }

  private getMockVitalSigns(patientId: string): VitalSigns[] {
    return [
      {
        id: 'vital-1',
        patientId,
        timestamp: new Date().toISOString(),
        heartRate: 78,
        bloodPressure: { systolic: 120, diastolic: 80 },
        temperature: 36.5,
        respiratoryRate: 16,
        oxygenSaturation: 98,
        recordedBy: 'Ns. Sari'
      }
    ];
  }

  private getMockNursingNotes(patientId: string): NursingNote[] {
    return [
      {
        id: 'note-1',
        patientId,
        timestamp: new Date().toISOString(),
        type: 'assessment',
        note: 'Pasien tampak tenang, tidak ada keluhan nyeri. Vital signs dalam batas normal.',
        nurse: 'Ns. Sari'
      }
    ];
  }

  private getMockMedicationOrders(patientId: string): MedicationOrder[] {
    return [
      {
        id: 'order-1',
        patientId,
        medication: {
          id: 'med-1',
          name: 'Paracetamol',
          strength: '500mg',
          form: 'tablet'
        },
        dosage: '1 tablet',
        route: 'oral',
        frequency: {
          timesPerDay: 3,
          interval: 8,
          asNeeded: false
        },
        orderDate: new Date().toISOString(),
        prescribedBy: 'dr. Budi Santoso',
        status: 'active',
        instructions: 'Diminum setelah makan'
      }
    ];
  }

  private getMockMedicationAdministrations(patientId: string): MedicationAdministration[] {
    return [
      {
        id: 'admin-1',
        patientId,
        medicationOrderId: 'order-1',
        dosageGiven: '1 tablet',
        route: 'oral',
        administeredAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        administeredBy: 'Ns. Sari',
        notes: 'Pasien minum obat dengan baik'
      }
    ];
  }

  private getMockStatistics(): WardStatistics {
    return {
      totalRooms: 12,
      totalBeds: 48,
      occupiedBeds: 32,
      availableBeds: 16,
      occupancyRate: 66.7,
      admissionsToday: 5,
      dischargesToday: 3,
      criticalPatients: 2,
      averageLengthOfStay: 4.2
    };
  }
}

export const inpatientService = InpatientService.getInstance();
