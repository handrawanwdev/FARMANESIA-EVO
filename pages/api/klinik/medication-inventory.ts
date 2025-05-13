import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import { Product } from '@/modules/inventory/types';

// Jenis respon API
type ResponseData = {
  success: boolean;
  data?: {
    medications: MedicationStock[];
    total: number;
  };
  error?: string;
};

// Interface data obat dengan stok
export interface MedicationStock {
  id: string;
  name: string;
  sku?: string;
  categoryId: string;
  categoryName?: string;
  inStock: boolean;
  quantity: number;
  unit: string;
  purchasePrice?: number;
  sellingPrice?: number;
  requiresPrescription?: boolean;
  alternatives?: string[];
}

// Data obat untuk pengembangan
const mockMedicationStock: MedicationStock[] = [
  {
    id: '1',
    name: 'Paracetamol 500mg',
    sku: 'MED001',
    categoryId: '1',
    categoryName: 'Obat Bebas',
    inStock: true,
    quantity: 230,
    unit: 'Tablet',
    purchasePrice: 500,
    sellingPrice: 700,
    requiresPrescription: false,
  },
  {
    id: '2',
    name: 'Ibuprofen 400mg',
    sku: 'MED002',
    categoryId: '1',
    categoryName: 'Obat Bebas',
    inStock: true,
    quantity: 142,
    unit: 'Tablet',
    purchasePrice: 800,
    sellingPrice: 1200,
    requiresPrescription: false,
  },
  {
    id: '3',
    name: 'Amoxicillin 500mg',
    sku: 'MED003',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 86,
    unit: 'Kapsul',
    purchasePrice: 1200,
    sellingPrice: 1800,
    requiresPrescription: true,
  },
  {
    id: '4',
    name: 'Cetirizine 10mg',
    sku: 'MED004',
    categoryId: '2',
    categoryName: 'Obat Bebas Terbatas',
    inStock: true,
    quantity: 53,
    unit: 'Tablet',
    purchasePrice: 700,
    sellingPrice: 1000,
    requiresPrescription: false,
  },
  {
    id: '5',
    name: 'Omeprazole 20mg',
    sku: 'MED005',
    categoryId: '2',
    categoryName: 'Obat Bebas Terbatas',
    inStock: true,
    quantity: 75,
    unit: 'Kapsul',
    purchasePrice: 1500,
    sellingPrice: 2200,
    requiresPrescription: false,
  },
  {
    id: '6',
    name: 'Metformin 500mg',
    sku: 'MED006',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 120,
    unit: 'Tablet',
    purchasePrice: 600,
    sellingPrice: 900,
    requiresPrescription: true,
  },
  {
    id: '7',
    name: 'Captopril 25mg',
    sku: 'MED007',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: false,
    quantity: 0,
    unit: 'Tablet',
    purchasePrice: 800,
    sellingPrice: 1200,
    requiresPrescription: true,
    alternatives: ['Amlodipine 5mg', 'Losartan 50mg'],
  },
  {
    id: '8',
    name: 'Amlodipine 5mg',
    sku: 'MED008',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 45,
    unit: 'Tablet',
    purchasePrice: 1000,
    sellingPrice: 1500,
    requiresPrescription: true,
  },
  {
    id: '9',
    name: 'Simvastatin 20mg',
    sku: 'MED009',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 67,
    unit: 'Tablet',
    purchasePrice: 1200,
    sellingPrice: 1800,
    requiresPrescription: true,
  },
  {
    id: '10',
    name: 'Allopurinol 100mg',
    sku: 'MED010',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 38,
    unit: 'Tablet',
    purchasePrice: 700,
    sellingPrice: 1100,
    requiresPrescription: true,
  },
  {
    id: '11',
    name: 'Azithromycin 500mg',
    sku: 'MED011',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 25,
    unit: 'Tablet',
    purchasePrice: 4000,
    sellingPrice: 6000,
    requiresPrescription: true,
  },
  {
    id: '12',
    name: 'Dexamethasone 0.5mg',
    sku: 'MED012',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 62,
    unit: 'Tablet',
    purchasePrice: 500,
    sellingPrice: 800,
    requiresPrescription: true,
  },
  {
    id: '13',
    name: 'Loratadine 10mg',
    sku: 'MED013',
    categoryId: '2',
    categoryName: 'Obat Bebas Terbatas',
    inStock: true,
    quantity: 47,
    unit: 'Tablet',
    purchasePrice: 900,
    sellingPrice: 1400,
    requiresPrescription: false,
  },
  {
    id: '14',
    name: 'Metronidazole 500mg',
    sku: 'MED014',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 34,
    unit: 'Tablet',
    purchasePrice: 1000,
    sellingPrice: 1500,
    requiresPrescription: true,
  },
  {
    id: '15',
    name: 'Ciprofloxacin 500mg',
    sku: 'MED015',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 28,
    unit: 'Tablet',
    purchasePrice: 2000,
    sellingPrice: 3000,
    requiresPrescription: true,
  },
  {
    id: '16',
    name: 'Losartan 50mg',
    sku: 'MED016',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: false,
    quantity: 0,
    unit: 'Tablet',
    purchasePrice: 1200,
    sellingPrice: 1800,
    requiresPrescription: true,
    alternatives: ['Valsartan 80mg', 'Amlodipine 5mg'],
  },
  {
    id: '17',
    name: 'Atorvastatin 10mg',
    sku: 'MED017',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 56,
    unit: 'Tablet',
    purchasePrice: 2500,
    sellingPrice: 3800,
    requiresPrescription: true,
  },
  {
    id: '18',
    name: 'Lansoprazole 30mg',
    sku: 'MED018',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 43,
    unit: 'Kapsul',
    purchasePrice: 2000,
    sellingPrice: 3000,
    requiresPrescription: true,
  },
  {
    id: '19',
    name: 'Ranitidine 150mg',
    sku: 'MED019',
    categoryId: '2',
    categoryName: 'Obat Bebas Terbatas',
    inStock: false,
    quantity: 0,
    unit: 'Tablet',
    purchasePrice: 900,
    sellingPrice: 1300,
    requiresPrescription: false,
    alternatives: ['Famotidine 40mg', 'Omeprazole 20mg'],
  },
  {
    id: '20',
    name: 'Clobazam 10mg',
    sku: 'MED020',
    categoryId: '4',
    categoryName: 'Obat Psikotropika',
    inStock: true,
    quantity: 32,
    unit: 'Tablet',
    purchasePrice: 3000,
    sellingPrice: 4500,
    requiresPrescription: true,
  },
  {
    id: '21',
    name: 'Aspirin 500mg',
    sku: 'MED021',
    categoryId: '2',
    categoryName: 'Obat Bebas Terbatas',
    inStock: true,
    quantity: 78,
    unit: 'Tablet',
    purchasePrice: 600,
    sellingPrice: 900,
    requiresPrescription: false,
  },
  {
    id: '22',
    name: 'Salbutamol Inhaler',
    sku: 'MED022',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 18,
    unit: 'Inhaler',
    purchasePrice: 60000,
    sellingPrice: 85000,
    requiresPrescription: true,
  },
  {
    id: '23',
    name: 'Prednisone 5mg',
    sku: 'MED023',
    categoryId: '3',
    categoryName: 'Obat Keras',
    inStock: true,
    quantity: 42,
    unit: 'Tablet',
    purchasePrice: 1500,
    sellingPrice: 2200,
    requiresPrescription: true,
  }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  // Verifikasi otentikasi pengguna
  const session = await getSession({ req });
  if (!session) {
    return res.status(401).json({ success: false, error: 'Tidak terautentikasi' });
  }

  // Hanya menerima metode GET
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Metode tidak diizinkan' });
  }

  try {
    // Parse parameter
    const { search, category, page = '1', limit = '20', prescriptionOnly } = req.query;
    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;
    const startIndex = (pageNum - 1) * limitNum;

    // Filter data berdasarkan parameter
    let filteredMedications = [...mockMedicationStock];

    // Filter berdasarkan kata kunci pencarian
    if (search) {
      const searchLower = (search as string).toLowerCase();
      filteredMedications = filteredMedications.filter(med => 
        med.name.toLowerCase().includes(searchLower) || 
        med.sku?.toLowerCase().includes(searchLower)
      );
    }

    // Filter berdasarkan kategori
    if (category) {
      filteredMedications = filteredMedications.filter(med => 
        med.categoryId === category
      );
    }

    // Filter berdasarkan memerlukan resep
    if (prescriptionOnly === 'true') {
      filteredMedications = filteredMedications.filter(med => 
        med.requiresPrescription === true
      );
    } else if (prescriptionOnly === 'false') {
      filteredMedications = filteredMedications.filter(med => 
        med.requiresPrescription === false
      );
    }

    // Menerapkan paginasi
    const paginatedResults = filteredMedications.slice(startIndex, startIndex + limitNum);

    // Mengembalikan hasil
    return res.status(200).json({
      success: true,
      data: {
        medications: paginatedResults,
        total: filteredMedications.length
      }
    });

  } catch (error) {
    console.error('Error fetching medication stock:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Terjadi kesalahan saat mengambil data stok obat'
    });
  }
}
