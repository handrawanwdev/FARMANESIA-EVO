import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Mock data untuk ICD-9-CM procedures
const mockProcedures = [
  { code: '03.31', description: 'Spinal tap' },
  { code: '03.91', description: 'Injection of anesthetic into spinal canal for analgesia' },
  { code: '03.92', description: 'Injection of other agent into spinal canal' },
  { code: '11.21', description: 'Scraping of cornea for smear or culture' },
  { code: '11.22', description: 'Biopsy of cornea' },
  { code: '12.14', description: 'Other biopsy of iris' },
  { code: '13.41', description: 'Phacoemulsification and aspiration of cataract' },
  { code: '13.59', description: 'Other cataract extraction' },
  { code: '33.22', description: 'Fiber-optic bronchoscopy' },
  { code: '33.24', description: 'Closed [endoscopic] biopsy of bronchus' },
  { code: '34.04', description: 'Insertion of intercostal catheter for drainage' },
  { code: '37.21', description: 'Right heart cardiac catheterization' },
  { code: '37.22', description: 'Left heart cardiac catheterization' },
  { code: '38.93', description: 'Venipuncture for venography' },
  { code: '38.98', description: 'Other puncture of artery' },
  { code: '39.95', description: 'Hemodialysis' },
  { code: '45.16', description: 'Esophagogastroduodenoscopy [EGD] with closed biopsy' },
  { code: '45.23', description: 'Colonoscopy' },
  { code: '45.24', description: 'Flexible sigmoidoscopy' },
  { code: '45.42', description: 'Endoscopic polypectomy of large intestine' },
  { code: '87.03', description: 'Computerized axial tomography of head' },
  { code: '88.01', description: 'Computerized axial tomography of abdomen' },
  { code: '88.38', description: 'Other computerized axial tomography' },
  { code: '88.72', description: 'Diagnostic ultrasound of heart' },
  { code: '93.39', description: 'Other physical therapy' },
  { code: '93.57', description: 'Application of other wound dressing' },
  { code: '93.94', description: 'Respiratory medication administered by nebulizer' },
  { code: '96.04', description: 'Insertion of endotracheal tube' },
  { code: '96.07', description: 'Insertion of other (naso-)gastric tube' },
  { code: '99.04', description: 'Transfusion of packed cells' },
  { code: '99.23', description: 'Injection of steroid' },
  { code: '99.29', description: 'Injection or infusion of other therapeutic or prophylactic substance' }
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

    const dataPromise = fetchICD9CMProceduresFromExternalAPI(query);

    const proceduresData = await Promise.race([dataPromise, timeoutPromise])
      .catch(error => {
        console.error('Error fetching ICD-9-CM data:', error);
        
        // Filter mock data berdasarkan query
        const filteredMockProcedures = mockProcedures.filter(procedure => 
          procedure.code.toLowerCase().includes(query.toLowerCase()) || 
          procedure.description.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 10);
        
        // Return mock data
        return {
          results: filteredMockProcedures,
          isLive: false
        };
      });
    
    return res.status(200).json(proceduresData);
  } catch (error) {
    console.error('Error:', error);
    
    // Fallback ke mock data jika terjadi error
    return res.status(200).json({
      results: mockProcedures.slice(0, 10),
      isLive: false
    });
  }
}

/**
 * Mengambil data ICD-9-CM dari API eksternal
 * Note: Fungsi ini hanya mock untuk saat ini
 */
async function fetchICD9CMProceduresFromExternalAPI(query: string) {
  // Placeholder untuk koneksi ke API eksternal ICD-9-CM
  // Untuk saat ini kita gunakan mock data
  
  // Uncomment kode di bawah ini dan sesuaikan jika sudah ada API eksternal
  /*
  const response = await fetch(`https://api.example.com/icd9cm?query=${encodeURIComponent(query)}`, {
    headers: {
      'Authorization': `Bearer ${process.env.ICD_API_KEY}`
    }
  });
  
  if (!response.ok) {
    throw new Error(`External API error: ${response.status}`);
  }
  
  const data = await response.json();
  return {
    results: data.procedures,
    isLive: true
  };
  */
  
  // Gunakan mock data untuk saat ini
  const filteredProcedures = mockProcedures.filter(procedure => 
    procedure.code.toLowerCase().includes(query.toLowerCase()) || 
    procedure.description.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 10);
  
  return {
    results: filteredProcedures,
    isLive: false
  };
}
