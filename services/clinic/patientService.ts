import axios from 'axios';

// Import tipe data dari API
export interface Patient {
  id: string;
  mrNumber: string;
  name: string;
  age: number;
  gender: 'Pria' | 'Wanita';
  dob: string;
  address: string;
  phone: string;
  insurance: string;
  insuranceNumber: string;
  nik: string;
  bloodType?: string;
  allergies?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PatientVisit {
  id: string;
  patientId: string;
  mrNumber: string;
  visitDate: string;
  visitTime: string;
  queueNumber: string;
  polyclinic: string;
  doctor: string;
  complaints?: string;
  diagnosis?: string;
  diagnosisCode?: string;
  treatment?: string;
  prescription?: string[];
  notes?: string;
  status: 'SCHEDULED' | 'WAITING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  updatedAt: string;
};

/**
 * Service untuk mengelola data pasien di modul klinik
 * Digunakan bersama oleh halaman RME dan Pendaftaran
 * 
 * Menggunakan pola pemrograman defensif dengan fallback ke data mockup
 * jika API gagal, sesuai dengan standar aplikasi
 */
export const patientService = {
  /**
   * Mengambil semua data pasien dengan filter opsional
   */
  getAllPatients: async (filters?: {
    gender?: string;
    insurance?: string;
    search?: string;
  }) => {
    try {
      // Tambahkan timeout untuk mencegah request menggantung terlalu lama
      const response = await axios.get('/api/klinik/patients', { 
        params: filters,
        timeout: 5000
      });
      
      // Tentukan apakah data berhasil diambil
      if (response.data.success) {
        console.log('Successfully fetched patients from API');
        return {
          data: response.data.data,
          isFromMock: false,
          success: true
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch patients');
      }
    } catch (error) {
      console.error('Error fetching patients:', error);
      console.log('Falling back to mock data for patients');
      
      // Fallback ke data mockup
      const mockPatients = [
        {
          id: '1',
          mrNumber: 'RM-2025-001',
          name: 'Ahmad Rizky',
          age: 35,
          gender: 'Pria',
          dob: '1990-04-15',
          address: 'Jl. Gatot Subroto No. 42, Jakarta Selatan',
          phone: '081234567890',
          insurance: 'BPJS Kesehatan',
          insuranceNumber: '0002458712359',
          nik: '3275012504890001',
          bloodType: 'O+',
          allergies: ['Penisilin', 'Seafood'],
          createdAt: '2024-01-10T08:30:00Z',
          updatedAt: '2024-01-10T08:30:00Z'
        },
        {
          id: '2',
          mrNumber: 'RM-2025-002',
          name: 'Siti Fatimah',
          age: 28,
          gender: 'Wanita',
          dob: '1997-09-23',
          address: 'Jl. Tebet Raya No. 10, Jakarta Selatan',
          phone: '087891234567',
          insurance: 'Asuransi Mandiri',
          insuranceNumber: 'MNL9087151234',
          nik: '3275024309970002',
          bloodType: 'B+',
          allergies: [],
          createdAt: '2024-01-12T09:15:00Z',
          updatedAt: '2024-03-05T14:20:00Z'
        }
      ];
      
      return {
        data: mockPatients,
        isFromMock: true,
        success: true
      };
    }
  },

  /**
   * Mencari pasien berdasarkan tipe pencarian dan nilai
   */
  searchPatient: async (type: 'mrNumber' | 'nik' | 'name' | 'phone', term: string) => {
    try {
      const response = await axios.get(`/api/klinik/patients/search?type=${type}&term=${term}`, {
        timeout: 5000
      });
      
      if (response.data.success) {
        console.log(`Successfully found patient by ${type}: ${term}`);
        return {
          data: response.data.data,
          isFromMock: false,
          success: true
        };
      } else {
        throw new Error(response.data.message || 'Patient not found');
      }
    } catch (error) {
      console.error('Error searching patient:', error);
      console.log('Falling back to mock data for patient search');
      
      // Fallback ke data mockup
      const mockPatient = {
        id: '1',
        mrNumber: 'RM-2025-001',
        name: 'Ahmad Rizky',
        age: 35,
        gender: 'Pria',
        dob: '1990-04-15',
        address: 'Jl. Gatot Subroto No. 42, Jakarta Selatan',
        phone: '081234567890',
        insurance: 'BPJS Kesehatan',
        insuranceNumber: '0002458712359',
        nik: '3275012504890001',
        bloodType: 'O+',
        allergies: ['Penisilin', 'Seafood'],
        createdAt: '2024-01-10T08:30:00Z',
        updatedAt: '2024-01-10T08:30:00Z'
      };
      
      // Hanya kembalikan mockPatient jika term cocok dengan data mockup
      // untuk simulasi pencarian yang gagal
      if (
        (type === 'mrNumber' && mockPatient.mrNumber.includes(term)) ||
        (type === 'nik' && mockPatient.nik.includes(term)) ||
        (type === 'name' && mockPatient.name.toLowerCase().includes(term.toLowerCase())) ||
        (type === 'phone' && mockPatient.phone.includes(term))
      ) {
        return {
          data: mockPatient,
          isFromMock: true,
          success: true
        };
      }
      
      return {
        data: null,
        isFromMock: true,
        success: false,
        message: 'Patient not found in mock data'
      };
    }
  },

  /**
   * Mendaftarkan pasien baru
   */
  registerPatient: async (patientData: Partial<Patient>) => {
    try {
      const response = await axios.post('/api/klinik/patients', patientData, {
        timeout: 5000
      });
      
      if (response.data.success) {
        console.log('Successfully registered new patient');
        return {
          data: response.data.data,
          isFromMock: false,
          success: true,
          message: 'Pasien berhasil didaftarkan'
        };
      } else {
        throw new Error(response.data.message || 'Failed to register patient');
      }
    } catch (error) {
      console.error('Error registering patient:', error);
      console.log('Simulating patient registration with mock data');
      
      // Simulasi pendaftaran dengan mock data
      const newPatient = {
        ...patientData,
        id: '999',
        mrNumber: `RM-${new Date().getFullYear()}-999`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      return {
        data: newPatient,
        isFromMock: true,
        success: true,
        message: 'Pasien berhasil didaftarkan (dari data mockup)'
      };
    }
  },

  /**
   * Mengambil riwayat kunjungan pasien
   */
  getPatientVisits: async (patientId?: string, mrNumber?: string) => {
    try {
      const params: any = {};
      if (patientId) params.patientId = patientId;
      if (mrNumber) params.mrNumber = mrNumber;
      
      const response = await axios.get('/api/klinik/patients/visits', { 
        params,
        timeout: 5000
      });
      
      if (response.data.success) {
        console.log(`Successfully fetched patient visits for ${patientId || mrNumber}`);
        return {
          data: response.data.data,
          isFromMock: false,
          success: true
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch patient visits');
      }
    } catch (error) {
      console.error('Error fetching patient visits:', error);
      console.log('Falling back to mock data for patient visits');
      
      // Fallback ke data mockup kunjungan dengan diagnosis lengkap untuk anatomi viewer
      const mockVisits = [
        {
          id: '1',
          patientId: '1',
          mrNumber: 'RM-2025-001',
          visitDate: '2025-05-10',
          visitTime: '09:00',
          queueNumber: 'A01',
          polyclinic: 'Poli Umum',
          doctor: 'dr. Bambang Sutrisno',
          complaints: 'Demam, batuk dan pilek selama 3 hari',
          diagnoses: [
            {
              id: 'd1',
              code: 'J00',
              description: 'Common Cold (Flu)',
              type: 'primary',
              notes: 'Pasien menunjukkan gejala khas flu biasa'
            }
          ],
          treatment: 'Istirahat, minum banyak air putih',
          prescription: ['Paracetamol 500mg 3x1', 'Vitamin C 500mg 1x1'],
          notes: 'Pasien diminta kontrol ulang jika gejala tidak membaik dalam 3 hari',
          status: 'WAITING',
          createdAt: '2025-05-10T08:30:00Z',
          updatedAt: '2025-05-10T08:30:00Z'
        },
        {
          id: '2',
          patientId: '1',
          mrNumber: 'RM-2025-001',
          visitDate: '2025-04-15',
          visitTime: '14:00',
          queueNumber: 'B03',
          polyclinic: 'Poli Umum',
          doctor: 'dr. Siti Nurhaliza, Sp.PD',
          complaints: 'Nyeri perut bagian bawah, mual dan muntah',
          diagnoses: [
            {
              id: 'd2',
              code: 'K29.0',
              description: 'Gastritis Akut',
              type: 'primary',
              notes: 'Pasien memiliki riwayat konsumsi makanan pedas berlebihan'
            },
            {
              id: 'd3',
              code: 'K59.1',
              description: 'Irritable Bowel Syndrome',
              type: 'secondary',
              notes: 'Disertai gangguan BAB tidak teratur'
            }
          ],
          treatment: 'Diet rendah asam, hindari makanan pedas dan berlemak',
          prescription: ['Omeprazole 20mg 1x1', 'Antasida 3x1', 'Domperidone 10mg 3x1'],
          notes: 'Pasien diminta untuk mengatur pola makan dan mengurangi stres',
          status: 'COMPLETED',
          createdAt: '2025-04-15T13:45:00Z',
          updatedAt: '2025-04-15T14:30:00Z'
        },
        {
          id: '3',
          patientId: '1',
          mrNumber: 'RM-2025-001',
          visitDate: '2025-03-22',
          visitTime: '10:15',
          queueNumber: 'A07',
          polyclinic: 'Poli Umum',
          doctor: 'dr. Hadi Saputra, Sp.OT',
          complaints: 'Nyeri punggung bawah, sulit berdiri tegak, nyeri menjalar ke kaki kanan',
          diagnoses: [
            {
              id: 'd4',
              code: 'M54.5',
              description: 'Low Back Pain',
              type: 'primary',
              notes: 'Pasien memiliki riwayat angkat beban berat tanpa teknik yang benar'
            }
          ],
          treatment: 'Kompres hangat, istirahat, latihan penguatan otot punggung',
          prescription: ['Natrium Diklofenak 50mg 2x1', 'Methycobal 500mcg 1x1', 'Muscle relaxant 3x1'],
          notes: 'Pasien diminta untuk hindari aktivitas angkat beban berat selama 2 minggu',
          status: 'COMPLETED',
          createdAt: '2025-03-22T10:00:00Z',
          updatedAt: '2025-03-22T10:45:00Z'
        },
        {
          id: '4',
          patientId: '1',
          mrNumber: 'RM-2025-001',
          visitDate: '2025-03-01',
          visitTime: '10:30',
          queueNumber: 'A05',
          polyclinic: 'Poli Umum',
          doctor: 'dr. Anisa Wijaya, Sp.PD',
          complaints: 'Batuk berdahak selama 1 minggu, nyeri dada saat batuk',
          diagnoses: [
            {
              id: 'd5',
              code: 'J20',
              description: 'Bronkitis Akut',
              type: 'primary',
              notes: 'Auskultasi: Ronkhi basah di lapang paru kanan'
            },
            {
              id: 'd6',
              code: 'J02',
              description: 'Faringitis Akut',
              type: 'secondary',
              notes: 'Tenggorokan hyperemic dengan post-nasal drip'
            }
          ],
          treatment: 'Terapi inhalasi, antibiotik, mukolitik',
          prescription: ['Amoxicillin 500mg 3x1', 'Ambroxol 30mg 3x1', 'Paracetamol 500mg 3x1'],
          notes: 'Pasien diminta untuk melakukan rontgen dada jika batuk tidak membaik',
          status: 'COMPLETED',
          createdAt: '2025-03-01T10:00:00Z',
          updatedAt: '2025-03-01T11:15:00Z'
        },
        {
          id: '5',
          patientId: '1',
          mrNumber: 'RM-2025-001',
          visitDate: '2024-12-18',
          visitTime: '08:45',
          queueNumber: 'A02',
          polyclinic: 'Poli Umum',
          doctor: 'dr. Maya Indira, Sp.M',
          complaints: 'Mata merah, gatal, berair pada kedua mata, sensitif terhadap cahaya',
          diagnoses: [
            {
              id: 'd7',
              code: 'H10',
              description: 'Konjungtivitis Akut',
              type: 'primary',
              notes: 'Konjungtiva hiperemis dengan discharge serosa'
            }
          ],
          treatment: 'Kompres dingin, hindari menggosok mata, hindari penggunaan lensa kontak',
          prescription: ['Tetes mata antibiotik 4x1', 'Tetes mata artificial tears 3x1'],
          notes: 'Pasien diminta untuk cuci tangan teratur dan hindari berbagi handuk',
          status: 'COMPLETED',
          createdAt: '2024-12-18T08:30:00Z',
          updatedAt: '2024-12-18T09:15:00Z'
        },
        {
          id: '6',
          patientId: '1',
          mrNumber: 'RM-2025-001',
          visitDate: '2024-11-05',
          visitTime: '15:30',
          queueNumber: 'B07',
          polyclinic: 'Poli Umum',
          doctor: 'dr. Rina Kartika, Sp.THT',
          complaints: 'Nyeri telinga kanan, penurunan pendengaran, rasa penuh pada telinga',
          diagnoses: [
            {
              id: 'd8',
              code: 'H65',
              description: 'Otitis Media Akut',
              type: 'primary',
              notes: 'Membran timpani bulging dan eritematus'
            }
          ],
          treatment: 'Kompres hangat pada telinga, hindari masuknya air ke telinga',
          prescription: ['Amoxicillin 500mg 3x1', 'Pseudoephedrine 60mg 2x1', 'Paracetamol 500mg 3x1'],
          notes: 'Pasien diminta kontrol 1 minggu lagi untuk evaluasi',
          status: 'COMPLETED',
          createdAt: '2024-11-05T15:15:00Z',
          updatedAt: '2024-11-05T16:00:00Z'
        },
        {
          id: '7',
          patientId: '1',
          mrNumber: 'RM-2025-001',
          visitDate: '2024-09-20',
          visitTime: '11:00',
          queueNumber: 'A12',
          polyclinic: 'Poli Umum',
          doctor: 'dr. Bambang Sutrisno',
          complaints: 'Sakit kepala berdenyut di satu sisi, mual, sensitif terhadap cahaya dan suara',
          diagnoses: [
            {
              id: 'd9',
              code: 'G43',
              description: 'Migrain',
              type: 'primary',
              notes: 'Pasien memiliki riwayat migrain dalam keluarga'
            },
            {
              id: 'd10',
              code: 'F41.9',
              description: 'Gangguan Anxietas',
              type: 'secondary',
              notes: 'Disertai dengan gejala cemas berlebihan terkait beban kerja'
            }
          ],
          treatment: 'Istirahat di ruangan gelap dan tenang, terapi relaksasi, manajemen stres',
          prescription: ['Paracetamol 500mg 3x1', 'Domperidone 10mg 3x1', 'Flunarizine 10mg 0-0-1'],
          notes: 'Pasien diminta untuk identifikasi dan hindari faktor pemicu migrain',
          status: 'COMPLETED',
          createdAt: '2024-09-20T10:45:00Z',
          updatedAt: '2024-09-20T11:30:00Z'
        },
        {
          id: '8',
          patientId: '1',
          mrNumber: 'RM-2025-001',
          visitDate: '2024-07-12',
          visitTime: '13:15',
          queueNumber: 'B04',
          polyclinic: 'Poli Umum',
          doctor: 'dr. Anisa Wijaya, Sp.PD',
          complaints: 'Nyeri sendi pada kedua lutut, kaku sendi terutama pagi hari, pembengkakan pada lutut kanan',
          diagnoses: [
            {
              id: 'd11',
              code: 'M17',
              description: 'Osteoartritis Lutut',
              type: 'primary',
              notes: 'Terlihat pembengkakan dan crepitus pada lutut kanan'
            }
          ],
          treatment: 'Kompres dingin untuk mengatasi pembengkakan, latihan penguatan otot quadriceps',
          prescription: ['Meloxicam 15mg 1x1', 'Glukosamin 500mg 2x1', 'Salep antiinflamasi 3x1'],
          notes: 'Pasien diminta untuk kontrol berat badan dan mengurangi aktivitas berdiri lama',
          status: 'COMPLETED',
          createdAt: '2024-07-12T13:00:00Z',
          updatedAt: '2024-07-12T13:45:00Z'
        }
      ];
      
      // Filter sesuai dengan patientId atau mrNumber yang dicari
      let filteredVisits = mockVisits;
      if (patientId) {
        filteredVisits = mockVisits.filter(v => v.patientId === patientId);
      } else if (mrNumber) {
        filteredVisits = mockVisits.filter(v => v.mrNumber === mrNumber);
      }
      
      return {
        data: filteredVisits,
        isFromMock: true,
        success: true
      };
    }
  },

  /**
   * Mendaftarkan kunjungan baru
   */
  createVisit: async (visitData: Partial<PatientVisit>) => {
    try {
      const response = await axios.post('/api/klinik/patients/visits', visitData, {
        timeout: 5000
      });
      
      if (response.data.success) {
        console.log('Successfully created new patient visit');
        return {
          data: response.data.data,
          isFromMock: false,
          success: true,
          message: 'Kunjungan berhasil didaftarkan'
        };
      } else {
        throw new Error(response.data.message || 'Failed to create visit');
      }
    } catch (error) {
      console.error('Error creating visit:', error);
      console.log('Simulating visit creation with mock data');
      
      // Simulasi pendaftaran kunjungan dengan mock data
      const newVisit = {
        ...visitData,
        id: '999',
        queueNumber: `${visitData.polyclinic?.substring(5, 6) || 'X'}99`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      return {
        data: newVisit,
        isFromMock: true,
        success: true,
        message: 'Kunjungan berhasil didaftarkan (dari data mockup)'
      };
    }
  },

  /**
   * Memperbarui status kunjungan
   */
  updateVisitStatus: async (visitId: string, status: PatientVisit['status'], additionalData?: Partial<PatientVisit>) => {
    try {
      const data = { status, ...additionalData };
      const response = await axios.put(`/api/klinik/patients/visits?id=${visitId}`, data, {
        timeout: 5000
      });
      
      if (response.data.success) {
        console.log(`Successfully updated visit status to ${status}`);
        return {
          data: response.data.data,
          isFromMock: false,
          success: true,
          message: 'Status kunjungan berhasil diperbarui'
        };
      } else {
        throw new Error(response.data.message || 'Failed to update visit status');
      }
    } catch (error) {
      console.error('Error updating visit status:', error);
      console.log('Simulating visit status update with mock data');
      
      // Simulasi update kunjungan dengan mock data
      const updatedVisit = {
        id: visitId,
        status,
        ...additionalData,
        updatedAt: new Date().toISOString()
      };
      
      return {
        data: updatedVisit,
        isFromMock: true,
        success: true,
        message: 'Status kunjungan berhasil diperbarui (dari data mockup)'
      };
    }
  },

  /**
   * Mendapatkan statistik pasien untuk dashboard
   */
  getPatientStatistics: async () => {
    try {
      // Di implementasi sebenarnya, ini bisa memanggil endpoint khusus untuk statistik
      const patientsResponse = await axios.get('/api/klinik/patients', { timeout: 5000 });
      const visitsResponse = await axios.get('/api/klinik/patients/visits', { timeout: 5000 });
      
      if (patientsResponse.data.success && visitsResponse.data.success) {
        const patients = patientsResponse.data.data;
        const visits = visitsResponse.data.data;
        
        console.log('Successfully fetched patient statistics');
        
        // Menghitung statistik dari data
        const stats = {
          totalPatients: patients.length,
          malePatients: patients.filter((p: Patient) => p.gender === 'Pria').length,
          femalePatients: patients.filter((p: Patient) => p.gender === 'Wanita').length,
          visitsTotalCurrentMonth: visits.filter((v: PatientVisit) => {
            const visitMonth = new Date(v.visitDate).getMonth();
            const currentMonth = new Date().getMonth();
            return visitMonth === currentMonth;
          }).length,
          visitsToday: visits.filter((v: PatientVisit) => 
            v.visitDate === new Date().toISOString().split('T')[0]
          ).length,
          pendingVisits: visits.filter((v: PatientVisit) => 
            ['SCHEDULED', 'WAITING'].includes(v.status)
          ).length,
          isFromMock: false,
          success: true
        };
        
        return stats;
      } else {
        throw new Error('Failed to fetch patient statistics');
      }
    } catch (error) {
      console.error('Error getting patient statistics:', error);
      console.log('Falling back to mock data for patient statistics');
      
      // Fallback ke data statistik mockup dengan diagnosa yang sesuai untuk viewer anatomi
      return {
        totalPatients: 1450,
        malePatients: 654,
        femalePatients: 796,
        visitsTotalCurrentMonth: 318,
        visitsToday: 42,
        pendingVisits: 23,
        polyclinicDistribution: [
          { name: 'Umum', percentage: 45, count: 143 },
          { name: 'Gigi', percentage: 25, count: 79 },
          { name: 'Anak', percentage: 20, count: 64 },
          { name: 'Jantung', percentage: 10, count: 32 }
        ],
        topDiagnoses: [
          { name: 'Infeksi Saluran Pernapasan Akut', code: 'J06', count: 68 },
          { name: 'Hipertensi Esensial', code: 'I10', count: 42 },
          { name: 'Gastritis', code: 'K29', count: 39 },
          { name: 'Low Back Pain', code: 'M54.5', count: 34 },
          { name: 'Osteoartritis', code: 'M17', count: 31 },
          { name: 'Diabetes Mellitus', code: 'E11', count: 28 },
          { name: 'Migrain', code: 'G43', count: 24 },
          { name: 'Faringitis Akut', code: 'J02', count: 22 },
          { name: 'Konjungtivitis', code: 'H10', count: 18 },
          { name: 'Otitis Media', code: 'H65', count: 14 }
        ],
        recentVisits: {
          changePercentage: 12,
          trend: 'up'
        },
        anatomyDistribution: {
          head: 104, // Migrain, sakit kepala, konjungtivitis, sinusitis
          chest: 110, // ISPA, bronkitis, pneumonia, hipertensi
          abdomen: 72, // Gastritis, IBS
          back: 54, // Low back pain, nyeri punggung
          extremities: 82, // Osteoartritis, nyeri sendi
          ears: 24, // Otitis
          skin: 28 // Dermatitis, ruam kulit
        },
        isFromMock: true,
        success: true
      };
    }
  }
};
