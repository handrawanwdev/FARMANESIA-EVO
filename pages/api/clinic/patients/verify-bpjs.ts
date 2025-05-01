import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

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
  const allowedRoles = ['ADMIN', 'RECEPTIONIST', 'NURSE', 'CLINICIAN'];
  if (!allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Hanya menerima metode GET
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { bpjsNumber } = req.query;
  
  if (!bpjsNumber) {
    return res.status(400).json({ message: 'BPJS number is required' });
  }

  try {
    // Dalam implementasi sebenarnya, ini akan memanggil API BPJS Kesehatan
    // Untuk demo/development, kita gunakan validasi sederhana dan data dummy
    
    // Coba validasi dengan API eksternal dengan timeout
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('External API timeout')), 3000)
    );
    
    const validationPromise = validateBpjsWithExternalApi(bpjsNumber as string);
    
    try {
      // Coba validasi dengan API eksternal dulu
      const externalData = await Promise.race([validationPromise, timeoutPromise]);
      return res.status(200).json(externalData);
    } catch (error) {
      console.log('Falling back to mock validation for BPJS:', bpjsNumber);
      
      // Fallback ke validasi mock jika API eksternal timeout/error
      const isActive = validateBpjsMock(bpjsNumber as string);
      
      if (isActive) {
        // Data dummy untuk BPJS aktif
        return res.status(200).json({
          isActive: true,
          message: 'BPJS aktif',
          bpjsInfo: getMockDataForBpjs(bpjsNumber as string)
        });
      } else {
        return res.status(200).json({
          isActive: false,
          message: 'BPJS tidak aktif atau tidak ditemukan'
        });
      }
    }
  } catch (error) {
    console.error('Error validating BPJS:', error);
    return res.status(500).json({ 
      message: 'Failed to validate BPJS',
      isActive: false 
    });
  }
}

/**
 * Validasi BPJS dengan API eksternal (simulasi)
 * Dalam implementasi sebenarnya, ini akan memanggil API BPJS Kesehatan
 */
async function validateBpjsWithExternalApi(bpjsNumber: string) {
  // Simulasi network call
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulasi error karena API eksternal sebenarnya belum tersedia
  throw new Error('External API not available');
}

/**
 * Validasi BPJS secara mock
 * Dalam kasus nyata, ini akan diganti dengan validasi sebenarnya
 */
function validateBpjsMock(bpjsNumber: string): boolean {
  // Untuk demo, kita anggap BPJS aktif jika:
  // - Nomor BPJS diakhiri dengan "1234" atau "5678" akan dianggap aktif
  // - Nomor BPJS diakhiri dengan "0000" akan dianggap tidak aktif
  if (bpjsNumber.endsWith('0000')) return false;
  
  return bpjsNumber.endsWith('1234') || bpjsNumber.endsWith('5678') || Math.random() > 0.3;
}

/**
 * Data dummy berdasarkan nomor BPJS
 */
function getMockDataForBpjs(bpjsNumber: string) {
  // Ambil nomor seri (4 digit terakhir) untuk menentukan data dummy
  const lastFourDigits = bpjsNumber.slice(-4);
  const namePrefixes = ['Agus', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fitri', 'Gina', 'Hadi'];
  const nameSuffixes = ['Saputra', 'Wibowo', 'Wijaya', 'Susanto', 'Hartono', 'Santoso', 'Pratama', 'Hidayat'];
  
  // Generate nama berdasarkan nomor BPJS
  const nameIndex = parseInt(lastFourDigits) % 8;
  const name = `${namePrefixes[nameIndex]} ${nameSuffixes[nameIndex]}`;
  
  // Generate NIK berdasarkan nomor BPJS
  const nikPrefix = '32' + lastFourDigits.padStart(10, '0');
  const nikSuffix = lastFourDigits;
  const nik = nikPrefix + nikSuffix;
  
  // Generate tanggal lahir
  const day = (parseInt(lastFourDigits.slice(0, 2)) % 28) + 1;
  const month = (parseInt(lastFourDigits.slice(2, 4)) % 12) + 1;
  const year = 1970 + (parseInt(lastFourDigits) % 30);
  const birthDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  
  // Generate alamat
  const address = getRandomAddress();
  
  // Generate kelas BPJS (I, II, atau III)
  const bpjsClasses = ['I', 'II', 'III'];
  const classIndex = parseInt(lastFourDigits) % 3;
  const bpjsClass = bpjsClasses[classIndex];
  
  // Generate faskes tingkat pertama
  const healthFacilities = [
    'Puskesmas Maju Sejahtera',
    'Klinik Pratama Sehat',
    'Puskesmas Harapan Baru',
    'Klinik Medika Plus',
    'Puskesmas Sentosa',
    'Klinik Rakyat Sehat'
  ];
  const facilityIndex = parseInt(lastFourDigits) % healthFacilities.length;
  const healthFacility = healthFacilities[facilityIndex];
  
  return {
    name,
    nik,
    birthDate,
    address,
    class: bpjsClass,
    healthFacility,
    pbi: lastFourDigits[0] === '1', // Penerima Bantuan Iuran
    activeUntil: '2025-12-31' // Tanggal keaktifan dummy
  };
}

/**
 * Generate alamat random untuk data dummy
 */
function getRandomAddress(): string {
  const streets = [
    'Jl. Merdeka',
    'Jl. Sudirman',
    'Jl. Gatot Subroto',
    'Jl. Pahlawan',
    'Jl. Ahmad Yani',
    'Jl. Diponegoro'
  ];

  const cities = [
    'Jakarta',
    'Bandung',
    'Surabaya',
    'Semarang',
    'Yogyakarta',
    'Medan'
  ];

  const streetIndex = Math.floor(Math.random() * streets.length);
  const cityIndex = Math.floor(Math.random() * cities.length);
  const houseNumber = Math.floor(Math.random() * 100) + 1;

  return `${streets[streetIndex]} No. ${houseNumber}, ${cities[cityIndex]}`;
}
