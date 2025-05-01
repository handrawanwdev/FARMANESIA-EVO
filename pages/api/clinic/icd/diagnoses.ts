import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Mock data untuk ICD-10 diagnoses
const mockDiagnoses = [
  { code: 'A00.0', description: 'Cholera due to Vibrio cholerae 01, biovar cholerae' },
  { code: 'A00.1', description: 'Cholera due to Vibrio cholerae 01, biovar eltor' },
  { code: 'A00.9', description: 'Cholera, unspecified' },
  { code: 'A01.0', description: 'Typhoid fever' },
  { code: 'A01.1', description: 'Paratyphoid fever A' },
  { code: 'A01.2', description: 'Paratyphoid fever B' },
  { code: 'A01.3', description: 'Paratyphoid fever C' },
  { code: 'A01.4', description: 'Paratyphoid fever, unspecified' },
  { code: 'E10.9', description: 'Type 1 diabetes mellitus without complications' },
  { code: 'E11.9', description: 'Type 2 diabetes mellitus without complications' },
  { code: 'I10', description: 'Essential (primary) hypertension' },
  { code: 'I11.0', description: 'Hypertensive heart disease with heart failure' },
  { code: 'I11.9', description: 'Hypertensive heart disease without heart failure' },
  { code: 'J00', description: 'Acute nasopharyngitis [common cold]' },
  { code: 'J01.0', description: 'Acute maxillary sinusitis' },
  { code: 'J02.0', description: 'Streptococcal pharyngitis' },
  { code: 'J02.9', description: 'Acute pharyngitis, unspecified' },
  { code: 'J03.0', description: 'Streptococcal tonsillitis' },
  { code: 'J03.9', description: 'Acute tonsillitis, unspecified' },
  { code: 'K29.7', description: 'Gastritis, unspecified' },
  { code: 'K30', description: 'Functional dyspepsia' },
  { code: 'R10.0', description: 'Acute abdomen' },
  { code: 'R10.1', description: 'Pain localized to upper abdomen' },
  { code: 'R10.2', description: 'Pelvic and perineal pain' },
  { code: 'R10.3', description: 'Pain localized to other parts of lower abdomen' },
  { code: 'R10.4', description: 'Other and unspecified abdominal pain' },
  { code: 'R50.9', description: 'Fever, unspecified' },
  { code: 'R51', description: 'Headache' },
  { code: 'R53', description: 'Malaise and fatigue' },
  { code: 'Z00.0', description: 'General medical examination' }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Cek jika user memiliki izin akses
  const allowedRoles = ['ADMIN', 'DOCTOR', 'NURSE'];
  if (!allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Hanya mendukung metode GET
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { query } = req.query;
    
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ message: 'Query parameter is required' });
    }

    // Coba ambil data dari database/API eksternal dengan timeout
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('External API timeout')), 5000)
    );

    const dataPromise = fetchICD10DiagnosesFromExternalAPI(query);

    const diagnosesData = await Promise.race([dataPromise, timeoutPromise])
      .catch(error => {
        console.error('Error fetching ICD-10 data:', error);
        
        // Filter mock data berdasarkan query
        const filteredMockDiagnoses = mockDiagnoses.filter(diagnosis => 
          diagnosis.code.toLowerCase().includes(query.toLowerCase()) || 
          diagnosis.description.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 10);
        
        // Return mock data
        return {
          results: filteredMockDiagnoses,
          isLive: false
        };
      });
    
    return res.status(200).json(diagnosesData);
  } catch (error) {
    console.error('Error:', error);
    
    // Fallback ke mock data jika terjadi error
    return res.status(200).json({
      results: mockDiagnoses.slice(0, 10),
      isLive: false
    });
  }
}

/**
 * Mengambil data ICD-10 dari API eksternal
 * Note: Fungsi ini hanya mock untuk saat ini
 */
async function fetchICD10DiagnosesFromExternalAPI(query: string) {
  // Placeholder untuk koneksi ke API eksternal ICD-10
  // Untuk saat ini kita gunakan mock data
  
  // Uncomment kode di bawah ini dan sesuaikan jika sudah ada API eksternal
  /*
  const response = await fetch(`https://api.example.com/icd10?query=${encodeURIComponent(query)}`, {
    headers: {
      'Authorization': `Bearer ${process.env.ICD_API_KEY}`
    }
  });
  
  if (!response.ok) {
    throw new Error(`External API error: ${response.status}`);
  }
  
  const data = await response.json();
  return {
    results: data.diagnoses,
    isLive: true
  };
  */
  
  // Gunakan mock data untuk saat ini
  const filteredDiagnoses = mockDiagnoses.filter(diagnosis => 
    diagnosis.code.toLowerCase().includes(query.toLowerCase()) || 
    diagnosis.description.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 10);
  
  return {
    results: filteredDiagnoses,
    isLive: false
  };
}
