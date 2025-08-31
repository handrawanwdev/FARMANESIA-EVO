import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';

// Simple auth options for session handling
const authOptions = {
  callbacks: {
    session: ({ session, token }: any) => ({
      ...session,
      user: {
        ...session.user,
        id: token?.sub,
        tenantId: 'default-tenant'
      }
    })
  }
};

// Mock suppliers data for fallback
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
    // Get session for authentication
    const session = await getServerSession(req, res, authOptions);
    const tenantId = session?.user?.tenantId || 'default-tenant';
    const userId = session?.user?.id || 'anonymous';

    const { method } = req;

    switch (method) {
      case 'GET':
        return handleGetSuppliers(req, res, tenantId);
      case 'POST':
        return handleCreateSupplier(req, res, tenantId, userId);
      case 'PUT':
        return handleUpdateSupplier(req, res, tenantId, userId);
      case 'DELETE':
        return handleDeleteSupplier(req, res, tenantId, userId);
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({ 
          success: false, 
          message: `Method ${method} not allowed` 
        });
    }
  } catch (error: any) {
    console.error('Suppliers API Error:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleGetSuppliers(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    const { 
      page = '1', 
      limit = '20', 
      search = '', 
      status = '', 
      category = '' 
    } = req.query;

    // Use mock data with proper filtering and pagination
    let filteredSuppliers = [...mockSuppliers];

    if (search) {
      const searchTerm = search.toString().toLowerCase();
      filteredSuppliers = filteredSuppliers.filter(supplier =>
        supplier.name.toLowerCase().includes(searchTerm) ||
        supplier.code.toLowerCase().includes(searchTerm) ||
        supplier.contactPerson.toLowerCase().includes(searchTerm)
      );
    }

    if (status) {
      filteredSuppliers = filteredSuppliers.filter(supplier =>
        supplier.status === status.toString()
      );
    }

    if (category) {
      filteredSuppliers = filteredSuppliers.filter(supplier =>
        supplier.categories.includes(category.toString())
      );
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedSuppliers = filteredSuppliers.slice(startIndex, startIndex + limitNum);

    return res.status(200).json({
      success: true,
      data: paginatedSuppliers,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(filteredSuppliers.length / limitNum),
        totalItems: filteredSuppliers.length,
        itemsPerPage: limitNum
      },
      message: 'Suppliers retrieved successfully'
    });

  } catch (error: any) {
    console.error('Get suppliers error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve suppliers',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleCreateSupplier(req: NextApiRequest, res: NextApiResponse, tenantId: string, userId: string) {
  try {
    const supplierData = req.body;

    if (!supplierData.name || !supplierData.code) {
      return res.status(400).json({
        success: false,
        message: 'Supplier name and code are required'
      });
    }

    // Create supplier with mock data
    const newId = `S${String(mockSuppliers.length + 1).padStart(3, '0')}`;
    const supplier = {
      id: newId,
      ...supplierData,
      status: 'active',
      statusColor: '#ef4444',
      registrationDate: new Date().toISOString().split('T')[0],
      totalOrders: 0,
      totalSpent: 0,
      createdBy: userId
    };

    mockSuppliers.push(supplier);

    return res.status(201).json({
      success: true,
      data: supplier,
      message: 'Supplier created successfully'
    });

  } catch (error: any) {
    console.error('Create supplier error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create supplier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleUpdateSupplier(req: NextApiRequest, res: NextApiResponse, tenantId: string, userId: string) {
  try {
    const { id, ...updateData } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Supplier ID is required'
      });
    }

    // Update mock supplier
    const supplierIndex = mockSuppliers.findIndex(s => s.id === id);
    if (supplierIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found'
      });
    }

    const updatedSupplier = {
      ...mockSuppliers[supplierIndex],
      ...updateData,
      updatedBy: userId
    };

    mockSuppliers[supplierIndex] = updatedSupplier;

    return res.status(200).json({
      success: true,
      data: updatedSupplier,
      message: 'Supplier updated successfully'
    });

  } catch (error: any) {
    console.error('Update supplier error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update supplier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleDeleteSupplier(req: NextApiRequest, res: NextApiResponse, tenantId: string, userId: string) {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Supplier ID is required'
      });
    }

    // Delete mock supplier
    const supplierIndex = mockSuppliers.findIndex(s => s.id === id.toString());
    if (supplierIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found'
      });
    }

    mockSuppliers.splice(supplierIndex, 1);

    return res.status(200).json({
      success: true,
      message: 'Supplier deleted successfully'
    });

  } catch (error: any) {
    console.error('Delete supplier error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete supplier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
