/**
 * DiagnosisToAnatomyMapper.ts
 * 
 * Utilitas untuk memetakan kode ICD-10 ke lokasi anatomi yang relevan
 * beserta konversi informasi diagnosis ke format anotasi anatomi
 */

// Definisi anatomi anotasi
export interface AnatomyAnnotation {
  id: string;
  x: number;
  y: number;
  radius: number;
  type: 'injury' | 'treatment' | 'surgery' | 'pain';
  description: string;
  date: string;
  doctor: string;
  severity?: 'low' | 'medium' | 'high';
  status: 'active' | 'healed' | 'improving';
  images?: string[];
  notes?: string;
}

// Definisi diagnosis dari data kunjungan
export interface DiagnosisData {
  id: string;
  code: string;
  description: string;
  type: 'primary' | 'secondary';
  notes?: string;
  date?: string;
  doctor?: string;
}

// Definisi untuk pemetaan kode ICD-10 ke lokasi anatomi
interface AnatomyLocation {
  view: 'front' | 'back';
  x: number; // Koordinat x (0-100%)
  y: number; // Koordinat y (0-100%)
  bodyPart: string;
}

// Pemetaan kode ICD-10 ke lokasi anatomi
const icdToAnatomyMap: Record<string, AnatomyLocation> = {
  // Respirasi/Pulmonologi
  'J00': { view: 'front', x: 50, y: 24, bodyPart: 'head' },        // Common cold
  'J01': { view: 'front', x: 50, y: 24, bodyPart: 'head' },        // Sinusitis
  'J02': { view: 'front', x: 50, y: 30, bodyPart: 'throat' },      // Faringitis
  'J03': { view: 'front', x: 50, y: 30, bodyPart: 'throat' },      // Tonsilitis
  'J04': { view: 'front', x: 50, y: 28, bodyPart: 'throat' },      // Laringitis
  'J06': { view: 'front', x: 50, y: 28, bodyPart: 'throat' },      // ISPA
  'J15': { view: 'front', x: 50, y: 40, bodyPart: 'chest' },       // Pneumonia
  'J18': { view: 'front', x: 50, y: 40, bodyPart: 'chest' },       // Pneumonia
  'J20': { view: 'front', x: 50, y: 40, bodyPart: 'chest' },       // Bronkitis
  'J45': { view: 'front', x: 50, y: 40, bodyPart: 'chest' },       // Asma
  
  // Kardiovaskular
  'I10': { view: 'front', x: 50, y: 40, bodyPart: 'chest' },       // Hipertensi
  'I21': { view: 'front', x: 50, y: 40, bodyPart: 'chest' },       // Infark miokard
  'I50': { view: 'front', x: 50, y: 40, bodyPart: 'chest' },       // Gagal jantung
  
  // Sistem Pencernaan
  'K29': { view: 'front', x: 50, y: 50, bodyPart: 'abdomen' },     // Gastritis
  'K59': { view: 'front', x: 50, y: 55, bodyPart: 'abdomen' },     // IBS
  'K70': { view: 'front', x: 40, y: 50, bodyPart: 'abdomen' },     // Penyakit hati
  'K80': { view: 'front', x: 40, y: 48, bodyPart: 'abdomen' },     // Batu empedu
  
  // Sistem Muskuloskeletal
  'M54.5': { view: 'back', x: 50, y: 50, bodyPart: 'lower_back' }, // Low back pain
  'M54.4': { view: 'back', x: 50, y: 40, bodyPart: 'back' },       // Lumbago
  'M75': { view: 'front', x: 15, y: 35, bodyPart: 'shoulder' },    // Nyeri bahu
  'M79.1': { view: 'front', x: 20, y: 45, bodyPart: 'arm' },       // Myalgia
  
  // Sistem Kemih/Urologi
  'N30': { view: 'front', x: 50, y: 60, bodyPart: 'pelvis' },      // Cystitis
  'N39': { view: 'front', x: 50, y: 60, bodyPart: 'pelvis' },      // UTI
  
  // Dermatologi
  'L20': { view: 'front', x: 50, y: 35, bodyPart: 'chest' },       // Dermatitis atopik
  'L50': { view: 'front', x: 50, y: 35, bodyPart: 'chest' },       // Urtikaria
  
  // Sistem Saraf
  'G43': { view: 'front', x: 50, y: 20, bodyPart: 'head' },        // Migrain
  'G44': { view: 'front', x: 50, y: 20, bodyPart: 'head' },        // Sakit kepala lain
  
  // Mata & THT
  'H10': { view: 'front', x: 55, y: 22, bodyPart: 'eye' },         // Konjungtivitis
  'H60': { view: 'front', x: 60, y: 25, bodyPart: 'ear' },         // Otitis eksterna
  'H65': { view: 'front', x: 60, y: 25, bodyPart: 'ear' },         // Otitis media
  
  // Default jika tidak ditemukan
  'default': { view: 'front', x: 50, y: 50, bodyPart: 'abdomen' }
};

/**
 * Mendapatkan kode ICD utama dari string kode ICD lengkap
 * Misalnya J02.9 akan mengembalikan J02
 */
const getMainICDCode = (icdCode: string): string => {
  // Ambil kode utama (misal J02.9 -> J02)
  return icdCode.split('.')[0];
};

/**
 * Mendapatkan lokasi anatomi berdasarkan kode ICD-10
 */
export const getAnatomyLocationFromICD = (icdCode: string): AnatomyLocation => {
  const mainCode = getMainICDCode(icdCode);
  
  // Cek apakah ada pemetaan langsung
  if (icdToAnatomyMap[icdCode]) {
    return icdToAnatomyMap[icdCode];
  }
  
  // Cek kode utama
  if (icdToAnatomyMap[mainCode]) {
    return icdToAnatomyMap[mainCode];
  }
  
  // Jika tidak ditemukan, gunakan default
  return icdToAnatomyMap['default'];
};

/**
 * Mendapatkan tipe anotasi berdasarkan deskripsi diagnosis
 */
export const getAnnotationTypeFromDiagnosis = (description: string): 'injury' | 'treatment' | 'surgery' | 'pain' => {
  const lowerDesc = description.toLowerCase();
  
  if (lowerDesc.includes('fraktur') || lowerDesc.includes('cedera') || lowerDesc.includes('luka') || lowerDesc.includes('trauma')) {
    return 'injury';
  }
  
  if (lowerDesc.includes('operasi') || lowerDesc.includes('bedah')) {
    return 'surgery';
  }
  
  if (lowerDesc.includes('nyeri') || lowerDesc.includes('sakit')) {
    return 'pain';
  }
  
  return 'treatment';
};

/**
 * Mendapatkan status anotasi berdasarkan data diagnosis
 */
export const getAnnotationStatusFromDiagnosis = (diagnosisDate: string): 'active' | 'healed' | 'improving' => {
  const diagDate = new Date(diagnosisDate);
  const now = new Date();
  const daysDiff = Math.floor((now.getTime() - diagDate.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysDiff < 7) {
    return 'active';
  } else if (daysDiff < 30) {
    return 'improving';
  } else {
    return 'healed';
  }
};

/**
 * Mengkonversi data diagnosis ke format anotasi anatomi
 */
export const convertDiagnosisToAnnotation = (diagnosis: DiagnosisData, visitDate: string, doctorName: string): AnatomyAnnotation => {
  // Dapatkan lokasi dari kode ICD
  const location = getAnatomyLocationFromICD(diagnosis.code);
  
  // Dapatkan tipe anotasi
  const annotationType = getAnnotationTypeFromDiagnosis(diagnosis.description);
  
  // Dapatkan status anotasi
  const date = diagnosis.date || visitDate;
  const status = getAnnotationStatusFromDiagnosis(date);
  
  // Tentukan tingkat keparahan (asumsi berdasarkan tipe diagnosis)
  const severity = diagnosis.type === 'primary' ? 'medium' : 'low';
  
  // Buat anotasi
  return {
    id: diagnosis.id,
    x: location.x,
    y: location.y,
    radius: diagnosis.type === 'primary' ? 8 : 6,
    type: annotationType,
    description: diagnosis.description,
    date: date,
    doctor: diagnosis.doctor || doctorName,
    severity: severity as 'low' | 'medium' | 'high',
    status: status,
    notes: diagnosis.notes || undefined
  };
};

/**
 * Mengkonversi array diagnosis ke array anotasi anatomi
 */
export const convertDiagnosesToAnnotations = (
  diagnoses: DiagnosisData[], 
  visitDate: string, 
  doctorName: string
): AnatomyAnnotation[] => {
  return diagnoses.map(diagnosis => 
    convertDiagnosisToAnnotation(diagnosis, visitDate, doctorName)
  );
};

/**
 * Mengambil view yang dominan berdasarkan kumpulan anotasi
 */
export const getDominantView = (annotations: AnatomyAnnotation[]): 'front' | 'back' => {
  if (annotations.length === 0) return 'front';
  
  let frontCount = 0;
  let backCount = 0;
  
  annotations.forEach(annotation => {
    const location = getAnatomyLocationFromICD('default'); // Default jika tidak ada kode ICD
    if (location.view === 'front') frontCount++;
    else backCount++;
  });
  
  return frontCount >= backCount ? 'front' : 'back';
};
