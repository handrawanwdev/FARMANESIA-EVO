import { NextApiRequest, NextApiResponse } from 'next';

// Sample suppliers data with red-orange theme for status indicators
const mockSuppliers = [
  {
    id: 'S001',
    name: 'PT Pharma Indonesia',
    code: 'PHARIND',
    contactPerson: 'Budi Dharma',
    email: 'budi.dharma@pharmaindonesia.com',
    phone: '021-5551234',
    address: 'Jl. Industri Farmasi No. 45, Jakarta Timur',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '13950',
    country: 'Indonesia',
    website: 'https://www.pharmaindonesia.com',
    taxId: '15.555.612.3-017.000',
    status: 'active',
    statusColor: '#ef4444',
    paymentTerms: 'NET 30',
    bankName: 'Bank Mandiri',
    bankAccount: '1234567890',
    bankAccountName: 'PT Pharma Indonesia',
    notes: 'Pemasok utama obat-obatan',
    rating: 5,
    categories: ['Obat Bebas', 'Obat Resep', 'Suplemen'],
    registrationDate: '2024-01-10',
    lastOrder: '2025-04-10',
    totalOrders: 12,
    totalSpent: 156500000
  },
  {
    id: 'S002',
    name: 'PT Medika Farma',
    code: 'MEDFARM',
    contactPerson: 'Lina Wijaya',
    email: 'lina@medikafarma.co.id',
    phone: '021-6667890',
    address: 'Jl. Raya Bogor Km. 24, Jakarta Timur',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '13750',
    country: 'Indonesia',
    website: 'https://www.medikafarma.co.id',
    taxId: '15.666.432.3-017.000',
    status: 'active',
    statusColor: '#ef4444',
    paymentTerms: 'NET 15',
    bankName: 'BCA',
    bankAccount: '9876543210',
    bankAccountName: 'PT Medika Farma',
    notes: 'Pemasok antibiotik dan obat resep',
    rating: 4,
    categories: ['Obat Resep', 'Obat Keras'],
    registrationDate: '2024-02-15',
    lastOrder: '2025-04-16',
    totalOrders: 8,
    totalSpent: 92750000
  },
  {
    id: 'S003',
    name: 'PT Medical Supplies',
    code: 'MEDSUP',
    contactPerson: 'Hendro Santoso',
    email: 'hendro@medicalsupplies.co.id',
    phone: '021-7778901',
    address: 'Jl. Raya Serpong No. 88, Tangerang Selatan',
    city: 'Tangerang',
    province: 'Banten',
    postalCode: '15310',
    country: 'Indonesia',
    website: 'https://www.medicalsupplies.co.id',
    taxId: '15.777.321.3-017.000',
    status: 'active',
    statusColor: '#ef4444',
    paymentTerms: 'NET 45',
    bankName: 'BNI',
    bankAccount: '1122334455',
    bankAccountName: 'PT Medical Supplies',
    notes: 'Pemasok alat kesehatan',
    rating: 4,
    categories: ['Alat Kesehatan', 'Masker', 'Sarung Tangan'],
    registrationDate: '2024-03-20',
    lastOrder: '2025-04-18',
    totalOrders: 5,
    totalSpent: 45250000
  },
  {
    id: 'S004',
    name: 'PT Nutri Health',
    code: 'NUTRIH',
    contactPerson: 'Siti Maryam',
    email: 'siti@nutrihealth.com',
    phone: '021-8889012',
    address: 'Jl. MT Haryono No. 54, Jakarta Selatan',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '12780',
    country: 'Indonesia',
    website: 'https://www.nutrihealth.com',
    taxId: '15.888.542.3-017.000',
    status: 'active',
    statusColor: '#ef4444',
    paymentTerms: 'NET 30',
    bankName: 'BRI',
    bankAccount: '5544332211',
    bankAccountName: 'PT Nutri Health',
    notes: 'Pemasok vitamin dan suplemen',
    rating: 5,
    categories: ['Suplemen', 'Vitamin', 'Nutrisi'],
    registrationDate: '2024-01-25',
    lastOrder: '2025-04-05',
    totalOrders: 10,
    totalSpent: 78500000
  },
  {
    id: 'S005',
    name: 'PT Herbal Indonesia',
    code: 'HERBIND',
    contactPerson: 'Rudi Pratama',
    email: 'rudi@herbalindonesia.com',
    phone: '021-9990123',
    address: 'Jl. Teuku Umar No. 35, Bogor',
    city: 'Bogor',
    province: 'Jawa Barat',
    postalCode: '16132',
    country: 'Indonesia',
    website: 'https://www.herbalindonesia.com',
    taxId: '15.999.432.3-017.000',
    status: 'inactive',
    statusColor: '#a1a1aa',
    paymentTerms: 'NET 15',
    bankName: 'CIMB Niaga',
    bankAccount: '9988776655',
    bankAccountName: 'PT Herbal Indonesia',
    notes: 'Pemasok obat herbal tradisional',
    rating: 3,
    categories: ['Obat Herbal', 'Jamu'],
    registrationDate: '2024-02-10',
    lastOrder: '2024-12-15',
    totalOrders: 3,
    totalSpent: 12500000
  }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Handle GET request to fetch suppliers
    if (req.method === 'GET') {
      const { page = 1, limit = 10, search = '', id, status } = req.query;
      
      // If specific supplier ID is requested
      if (id) {
        const supplier = mockSuppliers.find(s => s.id === id);
        if (!supplier) {
          return res.status(404).json({ error: 'Supplier not found' });
        }
        return res.status(200).json(supplier);
      }
      
      // Filter suppliers based on search query
      let filteredSuppliers = [...mockSuppliers];
      
      if (search) {
        const searchLower = search.toString().toLowerCase();
        filteredSuppliers = filteredSuppliers.filter(supplier => 
          supplier.name.toLowerCase().includes(searchLower) ||
          supplier.code.toLowerCase().includes(searchLower) ||
          supplier.contactPerson?.toLowerCase().includes(searchLower) ||
          supplier.email?.toLowerCase().includes(searchLower) ||
          supplier.phone?.includes(search.toString())
        );
      }
      
      // Filter by status if provided
      if (status) {
        filteredSuppliers = filteredSuppliers.filter(supplier => 
          supplier.status === status
        );
      }
      
      // Pagination logic
      const pageNum = parseInt(page.toString());
      const limitNum = parseInt(limit.toString());
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = pageNum * limitNum;
      const paginatedSuppliers = filteredSuppliers.slice(startIndex, endIndex);
      
      return res.status(200).json({
        suppliers: paginatedSuppliers,
        pagination: {
          total: filteredSuppliers.length,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(filteredSuppliers.length / limitNum)
        }
      });
    }
    
    // Handle POST request to create supplier
    if (req.method === 'POST') {
      const newSupplier = req.body;
      
      // Validate required fields
      const requiredFields = ['name', 'code', 'phone'];
      const missingFields = requiredFields.filter(field => !newSupplier[field]);
      
      if (missingFields.length > 0) {
        return res.status(400).json({
          error: `Missing required fields: ${missingFields.join(', ')}`
        });
      }
      
      // Generate a unique supplier ID
      const supplierId = `S${String(mockSuppliers.length + 1).padStart(3, '0')}`;
      
      // Create new supplier object
      const supplier = {
        id: supplierId,
        registrationDate: new Date().toISOString().split('T')[0],
        status: 'active',
        statusColor: '#ef4444',
        totalOrders: 0,
        rating: 0,
        ...newSupplier
      };
      
      // Add to mock suppliers array
      mockSuppliers.push(supplier);
      
      return res.status(201).json(supplier);
    }
    
    // Handle PUT request to update supplier
    if (req.method === 'PUT') {
      const { id, ...updateData } = req.body;
      
      if (!id) {
        return res.status(400).json({ error: 'Supplier ID is required' });
      }
      
      // Find the supplier by ID
      const supplierIndex = mockSuppliers.findIndex(s => s.id === id);
      
      if (supplierIndex === -1) {
        return res.status(404).json({ error: 'Supplier not found' });
      }
      
      // Update supplier data
      const updatedSupplier = {
        ...mockSuppliers[supplierIndex],
        ...updateData
      };
      
      // Update the array
      mockSuppliers[supplierIndex] = updatedSupplier;
      
      return res.status(200).json(updatedSupplier);
    }
    
    // Handle DELETE request
    if (req.method === 'DELETE') {
      const { id } = req.query;
      
      if (!id) {
        return res.status(400).json({ error: 'Supplier ID is required' });
      }
      
      // Find the supplier by ID
      const supplierIndex = mockSuppliers.findIndex(s => s.id === id.toString());
      
      if (supplierIndex === -1) {
        return res.status(404).json({ error: 'Supplier not found' });
      }
      
      // Remove supplier from array
      mockSuppliers.splice(supplierIndex, 1);
      
      return res.status(200).json({ 
        message: 'Supplier deleted successfully', 
        id 
      });
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
