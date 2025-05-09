import { format } from 'date-fns';
import { id } from 'date-fns/locale';

// Interface untuk type data pasien
export interface Patient {
  id: string;
  medicalRecordNumber: string;
  nik: string;
  fullName: string;
  birthPlace: string;
  birthDate: Date;
  gender: 'MALE' | 'FEMALE';
  bloodType: string;
  maritalStatus: string;
  religion: string;
  education: string;
  occupation: string;
  address: string;
  rt: string;
  rw: string;
  kelurahan: string;
  kecamatan: string;
  city: string;
  province: string;
  postalCode: string;
  phoneNumber: string;
  email: string;
  emergencyContact: {
    name: string;
    relation: string;
    phoneNumber: string;
  };
  insuranceType: string;
  insuranceNumber: string;
  allergies: string[];
  medicalHistory: string[];
  familyMedicalHistory: string[];
  registrationDate: Date;
  lastVisit?: Date;
  isActive: boolean;
  visits: Visit[];
}

// Interface untuk kunjungan pasien
export interface Visit {
  id: string;
  date: Date;
  polyclinic: string;
  doctor: string;
  chiefComplaint: string;
  vitalSigns: {
    bloodPressure: string;
    heartRate: number;
    respiratoryRate: number;
    temperature: number;
    spO2: number;
    weight: number;
    height: number;
    bmi: number;
  };
  diagnosis: string[];
  treatment: string[];
  prescriptions: Prescription[];
  notes: string;
  nextAppointment?: Date;
}

export interface Prescription {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes: string;
}

// Helper function untuk membuat random ID
const generateId = (prefix: string) => {
  return `${prefix}${Math.floor(10000 + Math.random() * 90000)}`;
};

// Helper function untuk format tanggal Indonesia
export const formatDateID = (date: Date): string => {
  return format(date, 'dd MMMM yyyy', { locale: id });
};

// Data mockup pasien lengkap
export const mockPatients: Patient[] = [
  {
    id: 'PAT001',
    medicalRecordNumber: 'RM-2025-001',
    nik: '3175020504890001',
    fullName: 'Ahmad Rizky Pradana',
    birthPlace: 'Jakarta',
    birthDate: new Date(1989, 3, 5),
    gender: 'MALE',
    bloodType: 'O+',
    maritalStatus: 'Menikah',
    religion: 'Islam',
    education: 'S1',
    occupation: 'Wiraswasta',
    address: 'Jl. Mawar No. 10',
    rt: '005',
    rw: '002',
    kelurahan: 'Rawamangun',
    kecamatan: 'Pulogadung',
    city: 'Jakarta Timur',
    province: 'DKI Jakarta',
    postalCode: '13220',
    phoneNumber: '081234567890',
    email: 'ahmad.rizky@gmail.com',
    emergencyContact: {
      name: 'Siti Rahayu',
      relation: 'Istri',
      phoneNumber: '081234567891',
    },
    insuranceType: 'BPJS',
    insuranceNumber: '0001234567890',
    allergies: ['Penisilin', 'Udang'],
    medicalHistory: ['Hipertensi', 'Asma'],
    familyMedicalHistory: ['Diabetes', 'Jantung'],
    registrationDate: new Date(2025, 0, 15),
    lastVisit: new Date(2025, 4, 1),
    isActive: true,
    visits: [
      {
        id: 'VISIT001',
        date: new Date(2025, 4, 1),
        polyclinic: 'Poli Umum',
        doctor: 'dr. Bambang Sutrisno',
        chiefComplaint: 'Batuk dan pilek sejak 3 hari yang lalu',
        vitalSigns: {
          bloodPressure: '120/80',
          heartRate: 80,
          respiratoryRate: 16,
          temperature: 37.2,
          spO2: 98,
          weight: 70,
          height: 175,
          bmi: 22.9,
        },
        diagnosis: ['Infeksi Saluran Pernapasan Akut'],
        treatment: ['Istirahat cukup', 'Minum air putih minimal 2L per hari'],
        prescriptions: [
          {
            id: 'PRE001',
            name: 'Paracetamol 500mg',
            dosage: '1 tablet',
            frequency: '3x sehari',
            duration: '5 hari',
            notes: 'Diminum setelah makan',
          },
          {
            id: 'PRE002',
            name: 'Amoksisilin 500mg',
            dosage: '1 tablet',
            frequency: '3x sehari',
            duration: '5 hari',
            notes: 'Diminum hingga habis',
          },
        ],
        notes: 'Pasien disarankan kontrol jika gejala tidak membaik dalam 3 hari',
        nextAppointment: new Date(2025, 4, 8),
      },
      {
        id: 'VISIT002',
        date: new Date(2025, 1, 10),
        polyclinic: 'Poli Umum',
        doctor: 'dr. Bambang Sutrisno',
        chiefComplaint: 'Nyeri lambung',
        vitalSigns: {
          bloodPressure: '130/80',
          heartRate: 76,
          respiratoryRate: 18,
          temperature: 36.8,
          spO2: 99,
          weight: 72,
          height: 175,
          bmi: 23.5,
        },
        diagnosis: ['Gastritis'],
        treatment: ['Diet lunak', 'Hindari makanan pedas dan asam'],
        prescriptions: [
          {
            id: 'PRE003',
            name: 'Omeprazole 20mg',
            dosage: '1 tablet',
            frequency: '2x sehari',
            duration: '7 hari',
            notes: 'Diminum sebelum makan',
          },
        ],
        notes: 'Pasien disarankan melakukan endoskopi jika keluhan tidak membaik',
      },
    ],
  },
  {
    id: 'PAT002',
    medicalRecordNumber: 'RM-2025-002',
    nik: '3175036508920002',
    fullName: 'Siti Nurhaliza',
    birthPlace: 'Surabaya',
    birthDate: new Date(1992, 7, 25),
    gender: 'FEMALE',
    bloodType: 'A+',
    maritalStatus: 'Menikah',
    religion: 'Islam',
    education: 'S2',
    occupation: 'Dosen',
    address: 'Jl. Melati No. 15',
    rt: '008',
    rw: '003',
    kelurahan: 'Cempaka Putih',
    kecamatan: 'Cempaka Putih',
    city: 'Jakarta Pusat',
    province: 'DKI Jakarta',
    postalCode: '10510',
    phoneNumber: '081234567892',
    email: 'siti.nurhaliza@gmail.com',
    emergencyContact: {
      name: 'Budi Santoso',
      relation: 'Suami',
      phoneNumber: '081234567893',
    },
    insuranceType: 'Asuransi Swasta',
    insuranceNumber: 'SW98765432',
    allergies: ['Seafood', 'Debu'],
    medicalHistory: ['Alergi Rhinitis'],
    familyMedicalHistory: ['Asma', 'Hipertensi'],
    registrationDate: new Date(2025, 0, 20),
    lastVisit: new Date(2025, 3, 15),
    isActive: true,
    visits: [
      {
        id: 'VISIT003',
        date: new Date(2025, 3, 15),
        polyclinic: 'Poli THT',
        doctor: 'dr. Ratna Sari, Sp.THT',
        chiefComplaint: 'Hidung tersumbat dan bersin-bersin',
        vitalSigns: {
          bloodPressure: '110/70',
          heartRate: 75,
          respiratoryRate: 16,
          temperature: 36.5,
          spO2: 99,
          weight: 55,
          height: 160,
          bmi: 21.5,
        },
        diagnosis: ['Rhinitis Alergi'],
        treatment: ['Hindari pemicu alergi', 'Penggunaan masker saat keluar rumah'],
        prescriptions: [
          {
            id: 'PRE004',
            name: 'Cetirizine 10mg',
            dosage: '1 tablet',
            frequency: '1x sehari',
            duration: '14 hari',
            notes: 'Diminum sebelum tidur',
          },
          {
            id: 'PRE005',
            name: 'Fluticasone Nasal Spray',
            dosage: '2 semprotan',
            frequency: '2x sehari',
            duration: '14 hari',
            notes: 'Aplikasikan pada pagi dan malam hari',
          },
        ],
        notes: 'Pasien disarankan untuk tes alergi lengkap',
      },
    ],
  },
  {
    id: 'PAT003',
    medicalRecordNumber: 'RM-2025-003',
    nik: '3175010306730003',
    fullName: 'Budi Hartono',
    birthPlace: 'Bandung',
    birthDate: new Date(1973, 5, 3),
    gender: 'MALE',
    bloodType: 'B+',
    maritalStatus: 'Menikah',
    religion: 'Kristen',
    education: 'SMA',
    occupation: 'Pegawai Swasta',
    address: 'Jl. Anggrek No. 7',
    rt: '010',
    rw: '004',
    kelurahan: 'Kebon Jeruk',
    kecamatan: 'Kebon Jeruk',
    city: 'Jakarta Barat',
    province: 'DKI Jakarta',
    postalCode: '11530',
    phoneNumber: '081234567894',
    email: 'budi.hartono@gmail.com',
    emergencyContact: {
      name: 'Dewi Sartika',
      relation: 'Istri',
      phoneNumber: '081234567895',
    },
    insuranceType: 'BPJS',
    insuranceNumber: '0001234567891',
    allergies: [],
    medicalHistory: ['Diabetes Mellitus Tipe 2', 'Hipertensi'],
    familyMedicalHistory: ['Diabetes', 'Stroke'],
    registrationDate: new Date(2025, 1, 5),
    lastVisit: new Date(2025, 4, 3),
    isActive: true,
    visits: [
      {
        id: 'VISIT004',
        date: new Date(2025, 4, 3),
        polyclinic: 'Poli Penyakit Dalam',
        doctor: 'dr. Suharto, Sp.PD',
        chiefComplaint: 'Kontrol rutin diabetes',
        vitalSigns: {
          bloodPressure: '150/90',
          heartRate: 82,
          respiratoryRate: 18,
          temperature: 36.6,
          spO2: 97,
          weight: 80,
          height: 170,
          bmi: 27.7,
        },
        diagnosis: ['Diabetes Mellitus Tipe 2', 'Hipertensi Grade 1'],
        treatment: ['Diet rendah gula dan garam', 'Olahraga rutin 30 menit per hari'],
        prescriptions: [
          {
            id: 'PRE006',
            name: 'Metformin 500mg',
            dosage: '1 tablet',
            frequency: '3x sehari',
            duration: '30 hari',
            notes: 'Diminum setelah makan',
          },
          {
            id: 'PRE007',
            name: 'Amlodipine 10mg',
            dosage: '1 tablet',
            frequency: '1x sehari',
            duration: '30 hari',
            notes: 'Diminum pada pagi hari',
          },
        ],
        notes: 'Pasien diminta kontrol 1 bulan lagi dengan membawa hasil cek darah dan HbA1c',
        nextAppointment: new Date(2025, 5, 3),
      },
    ],
  },
  {
    id: 'PAT004',
    medicalRecordNumber: 'RM-2025-004',
    nik: '3175022811880004',
    fullName: 'Dewi Anggraini',
    birthPlace: 'Semarang',
    birthDate: new Date(1988, 10, 28),
    gender: 'FEMALE',
    bloodType: 'AB+',
    maritalStatus: 'Belum Menikah',
    religion: 'Islam',
    education: 'S1',
    occupation: 'Pegawai BUMN',
    address: 'Jl. Dahlia No. 12',
    rt: '006',
    rw: '002',
    kelurahan: 'Kelapa Gading',
    kecamatan: 'Kelapa Gading',
    city: 'Jakarta Utara',
    province: 'DKI Jakarta',
    postalCode: '14240',
    phoneNumber: '081234567896',
    email: 'dewi.anggraini@gmail.com',
    emergencyContact: {
      name: 'Agus Setiawan',
      relation: 'Ayah',
      phoneNumber: '081234567897',
    },
    insuranceType: 'Asuransi Kantor',
    insuranceNumber: 'AK56789012',
    allergies: ['Sulfa'],
    medicalHistory: ['Migren'],
    familyMedicalHistory: ['Hipertensi'],
    registrationDate: new Date(2025, 2, 3),
    lastVisit: new Date(2025, 4, 5),
    isActive: true,
    visits: [
      {
        id: 'VISIT005',
        date: new Date(2025, 4, 5),
        polyclinic: 'Poli Saraf',
        doctor: 'dr. Hendro Wibowo, Sp.S',
        chiefComplaint: 'Nyeri kepala sebelah yang disertai mual',
        vitalSigns: {
          bloodPressure: '120/70',
          heartRate: 78,
          respiratoryRate: 17,
          temperature: 36.7,
          spO2: 99,
          weight: 58,
          height: 165,
          bmi: 21.3,
        },
        diagnosis: ['Migren tanpa Aura'],
        treatment: ['Hindari pemicu migren', 'Istirahat di ruangan gelap saat serangan'],
        prescriptions: [
          {
            id: 'PRE008',
            name: 'Parasetamol 500mg',
            dosage: '1 tablet',
            frequency: 'Bila nyeri',
            duration: '10 tablet',
            notes: 'Maksimal 4 tablet per hari',
          },
          {
            id: 'PRE009',
            name: 'Domperidone 10mg',
            dosage: '1 tablet',
            frequency: 'Bila mual',
            duration: '10 tablet',
            notes: 'Maksimal 3 tablet per hari',
          },
        ],
        notes: 'Pasien disarankan untuk mencatat pemicu serangan migren',
      },
    ],
  },
  {
    id: 'PAT005',
    medicalRecordNumber: 'RM-2025-005',
    nik: '3175021807650005',
    fullName: 'Rudi Hermawan',
    birthPlace: 'Medan',
    birthDate: new Date(1965, 6, 18),
    gender: 'MALE',
    bloodType: 'O-',
    maritalStatus: 'Menikah',
    religion: 'Islam',
    education: 'S1',
    occupation: 'Pensiunan PNS',
    address: 'Jl. Cempaka No. 9',
    rt: '003',
    rw: '008',
    kelurahan: 'Jatinegara',
    kecamatan: 'Jatinegara',
    city: 'Jakarta Timur',
    province: 'DKI Jakarta',
    postalCode: '13310',
    phoneNumber: '081234567898',
    email: 'rudi.hermawan@gmail.com',
    emergencyContact: {
      name: 'Nina Hermawati',
      relation: 'Istri',
      phoneNumber: '081234567899',
    },
    insuranceType: 'BPJS',
    insuranceNumber: '0001234567892',
    allergies: [],
    medicalHistory: ['Pasca Stroke', 'Dislipidemia'],
    familyMedicalHistory: ['Stroke', 'Jantung Koroner'],
    registrationDate: new Date(2025, 2, 20),
    lastVisit: new Date(2025, 3, 20),
    isActive: true,
    visits: [
      {
        id: 'VISIT006',
        date: new Date(2025, 3, 20),
        polyclinic: 'Poli Saraf',
        doctor: 'dr. Hendro Wibowo, Sp.S',
        chiefComplaint: 'Kontrol pasca stroke',
        vitalSigns: {
          bloodPressure: '140/85',
          heartRate: 72,
          respiratoryRate: 18,
          temperature: 36.5,
          spO2: 97,
          weight: 70,
          height: 168,
          bmi: 24.8,
        },
        diagnosis: ['Status Post Stroke Non-hemoragik', 'Dislipidemia'],
        treatment: ['Fisioterapi rutin', 'Diet rendah lemak jenuh dan kolesterol'],
        prescriptions: [
          {
            id: 'PRE010',
            name: 'Aspirin 80mg',
            dosage: '1 tablet',
            frequency: '1x sehari',
            duration: '30 hari',
            notes: 'Diminum setelah makan',
          },
          {
            id: 'PRE011',
            name: 'Simvastatin 20mg',
            dosage: '1 tablet',
            frequency: '1x sehari',
            duration: '30 hari',
            notes: 'Diminum pada malam hari',
          },
        ],
        notes: 'Pasien diminta kontrol 1 bulan lagi dengan membawa hasil profil lipid',
        nextAppointment: new Date(2025, 4, 20),
      },
    ],
  },
];

// Data format untuk tabel pasien
export const patientTableData = mockPatients.map(patient => ({
  id: patient.id,
  medicalRecordNumber: patient.medicalRecordNumber,
  nik: patient.nik,
  fullName: patient.fullName,
  gender: patient.gender === 'MALE' ? 'Laki-laki' : 'Perempuan',
  birthDate: formatDateID(patient.birthDate),
  age: new Date().getFullYear() - patient.birthDate.getFullYear(),
  phoneNumber: patient.phoneNumber,
  address: `${patient.address}, ${patient.kelurahan}, ${patient.kecamatan}, ${patient.city}`,
  insurance: `${patient.insuranceType} - ${patient.insuranceNumber}`,
  lastVisit: patient.lastVisit ? formatDateID(patient.lastVisit) : '-',
  status: patient.isActive ? 'Aktif' : 'Tidak Aktif',
}));

// Data untuk statistik dasbor
export const patientStatistics = {
  totalPatients: mockPatients.length,
  activePatients: mockPatients.filter(p => p.isActive).length,
  newPatientsThisMonth: mockPatients.filter(p => {
    const now = new Date();
    return p.registrationDate.getMonth() === now.getMonth() && 
           p.registrationDate.getFullYear() === now.getFullYear();
  }).length,
  visitsThisMonth: mockPatients.flatMap(p => p.visits)
    .filter(v => {
      const now = new Date();
      return v.date.getMonth() === now.getMonth() && 
             v.date.getFullYear() === now.getFullYear();
    }).length,
  genderDistribution: {
    male: mockPatients.filter(p => p.gender === 'MALE').length,
    female: mockPatients.filter(p => p.gender === 'FEMALE').length,
  },
  ageDistribution: {
    under18: mockPatients.filter(p => (new Date().getFullYear() - p.birthDate.getFullYear()) < 18).length,
    age18To30: mockPatients.filter(p => {
      const age = new Date().getFullYear() - p.birthDate.getFullYear();
      return age >= 18 && age <= 30;
    }).length,
    age31To45: mockPatients.filter(p => {
      const age = new Date().getFullYear() - p.birthDate.getFullYear();
      return age >= 31 && age <= 45;
    }).length,
    age46To60: mockPatients.filter(p => {
      const age = new Date().getFullYear() - p.birthDate.getFullYear();
      return age >= 46 && age <= 60;
    }).length,
    above60: mockPatients.filter(p => (new Date().getFullYear() - p.birthDate.getFullYear()) > 60).length,
  },
  insuranceDistribution: {
    bpjs: mockPatients.filter(p => p.insuranceType === 'BPJS').length,
    private: mockPatients.filter(p => p.insuranceType === 'Asuransi Swasta' || p.insuranceType === 'Asuransi Kantor').length,
    none: mockPatients.filter(p => p.insuranceType === 'Tidak Ada').length,
  },
  commonDiagnoses: [
    { diagnosis: 'Infeksi Saluran Pernapasan Akut', count: 1 },
    { diagnosis: 'Gastritis', count: 1 },
    { diagnosis: 'Rhinitis Alergi', count: 1 },
    { diagnosis: 'Diabetes Mellitus Tipe 2', count: 1 },
    { diagnosis: 'Hipertensi', count: 1 },
    { diagnosis: 'Migren', count: 1 },
    { diagnosis: 'Status Post Stroke', count: 1 },
  ]
};
