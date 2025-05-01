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

  const { nik } = req.query;
  
  if (!nik) {
    return res.status(400).json({ message: 'NIK is required' });
  }

  if (typeof nik !== 'string' || nik.length !== 16 || !/^\d+$/.test(nik)) {
    return res.status(400).json({ 
      message: 'Invalid NIK format. NIK must be 16 digits',
      isValid: false
    });
  }

  try {
    // Dalam implementasi sebenarnya, ini akan memanggil API eksternal Dukcapil/NIK
    // Untuk demo/development, kita gunakan validasi sederhana dan data dummy
    
    // Coba validasi dengan API eksternal dengan timeout
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('External API timeout')), 3000)
    );
    
    const validationPromise = validateNikWithExternalApi(nik as string);
    
    try {
      // Coba validasi dengan API eksternal dulu
      const externalData = await Promise.race([validationPromise, timeoutPromise]);
      return res.status(200).json(externalData);
    } catch (error) {
      console.log('Falling back to mock validation for NIK:', nik);
      
      // Fallback ke validasi mock jika API eksternal timeout/error
      const isValid = validateNikMock(nik as string);
      
      if (isValid) {
        // Data dummy untuk NIK valid
        return res.status(200).json({
          isValid: true,
          message: 'NIK valid',
          patientData: getMockDataForNik(nik as string)
        });
      } else {
        return res.status(200).json({
          isValid: false,
          message: 'NIK tidak valid atau tidak ditemukan'
        });
      }
    }
  } catch (error) {
    console.error('Error validating NIK:', error);
    return res.status(500).json({ 
      message: 'Failed to validate NIK',
      isValid: false 
    });
  }
}

/**
 * Validasi NIK dengan API eksternal (simulasi)
 * Dalam implementasi sebenarnya, ini akan memanggil API Dukcapil
 */
async function validateNikWithExternalApi(nik: string) {
  // Simulasi network call
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulasi error karena API eksternal sebenarnya belum tersedia
  throw new Error('External API not available');
}

/**
 * Validasi NIK secara mock
 * Dalam kasus nyata, ini akan diganti dengan validasi sebenarnya
 */
function validateNikMock(nik: string): boolean {
  // Contoh validasi sederhana: 
  // 1. NIK harus 16 digit
  // 2. 6 digit pertama mewakili tanggal lahir dalam format DDMMYY
  // 3. Digit ke-7 dan 8 mewakili kode provinsi
  // dst.
  
  // Untuk demo, kita anggap NIK valid jika 16 digit dan:
  // - NIK yang diakhiri dengan "123" atau "456" akan dianggap valid
  // - NIK yang diakhiri dengan "000" akan dianggap tidak valid
  if (nik.length !== 16) return false;
  
  if (nik.endsWith('000')) return false;
  
  return nik.endsWith('123') || nik.endsWith('456') || Math.random() > 0.3;
}

/**
 * Data dummy berdasarkan NIK
 */
function getMockDataForNik(nik: string) {
  // Extract informasi dari NIK (format PPRRSSTTMMYYXXXX)
  // PP = kode provinsi
  // RR = kode kabupaten/kota
  // SS = kode kecamatan
  // TT = tanggal lahir
  // MM = bulan lahir
  // YY = tahun lahir
  // XXXX = nomor urut
  
  // Untuk demo, kita ambil data tanggal lahir
  const birthDay = parseInt(nik.substring(6, 8));
  const birthMonth = parseInt(nik.substring(8, 10));
  const birthYear = parseInt(nik.substring(10, 12));
  
  // Jika angka tanggal > 40, dikurangi 40 dan jenis kelamin menjadi perempuan
  const gender = birthDay > 40 ? 'Perempuan' : 'Laki-laki';
  const actualBirthDay = birthDay > 40 ? birthDay - 40 : birthDay;
  
  // Format tahun. Jika tahun lahir > 20, diasumsikan 19xx, jika tidak 20xx
  const fullBirthYear = birthYear > 20 ? 1900 + birthYear : 2000 + birthYear;
  
  // Format tanggal lahir dalam ISO format (YYYY-MM-DD)
  const birthDate = `${fullBirthYear}-${birthMonth.toString().padStart(2, '0')}-${actualBirthDay.toString().padStart(2, '0')}`;
  
  // Data alamat dummy berdasarkan kode provinsi
  const provinceCode = nik.substring(0, 2);
  const address = getAddressByProvinceCode(provinceCode);
  
  return {
    gender,
    birthDate,
    address
  };
}

/**
 * Mendapatkan alamat dummy berdasarkan kode provinsi
 */
function getAddressByProvinceCode(code: string): string {
  const addressMap: Record<string, string> = {
    '11': 'Kabupaten Aceh',
    '12': 'Kabupaten Sumatera Utara',
    '13': 'Kabupaten Sumatera Barat',
    '14': 'Kabupaten Riau',
    '15': 'Kabupaten Jambi',
    '16': 'Kabupaten Sumatera Selatan',
    '17': 'Kabupaten Bengkulu',
    '18': 'Kabupaten Lampung',
    '19': 'Kabupaten Kepulauan Bangka Belitung',
    '21': 'Kabupaten Kepulauan Riau',
    '31': 'Jakarta',
    '32': 'Jawa Barat',
    '33': 'Jawa Tengah',
    '34': 'Yogyakarta',
    '35': 'Jawa Timur',
    '36': 'Banten',
    '51': 'Bali',
    '52': 'Nusa Tenggara Barat',
    '53': 'Nusa Tenggara Timur',
    '61': 'Kalimantan Barat',
    '62': 'Kalimantan Tengah',
    '63': 'Kalimantan Selatan',
    '64': 'Kalimantan Timur',
    '65': 'Kalimantan Utara',
    '71': 'Sulawesi Utara',
    '72': 'Sulawesi Tengah',
    '73': 'Sulawesi Selatan',
    '74': 'Sulawesi Tenggara',
    '75': 'Gorontalo',
    '76': 'Sulawesi Barat',
    '81': 'Maluku',
    '82': 'Maluku Utara',
    '91': 'Papua Barat',
    '92': 'Papua'
  };
  
  const province = addressMap[code] || 'Indonesia';
  return `Jl. Contoh No. ${Math.floor(Math.random() * 100) + 1}, ${province}`;
}
