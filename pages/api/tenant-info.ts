import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../middleware/auth';

// Sample tenant data with red-orange color scheme for visual elements
const tenantInfo = {
  id: 'TENANT-001',
  name: 'Farmanesia Pusat',
  legalName: 'PT Farmanesia Sejahtera',
  type: 'pharmacy',
  logo: '/images/logo/farmanesia-logo.png',
  address: 'Jl. Kemanggisan Raya No. 42, Jakarta Barat',
  city: 'Jakarta',
  province: 'DKI Jakarta',
  postalCode: '11480',
  country: 'Indonesia',
  phone: '+62 21 5589 7755',
  email: 'info@farmanesia.com',
  website: 'https://www.farmanesia.com',
  taxId: '15.777.821.3-019.000',
  businessLicense: 'SI-124/AP/25/2020',
  pharmacyLicense: 'AP-124/24/2020',
  founded: '2020-05-15',
  owner: 'PT Farmanesia Group',
  branches: [
    {
      id: 'BR-001',
      name: 'Apotek Pusat - Jakarta',
      address: 'Jl. Kemanggisan Raya No. 42, Jakarta Barat',
      city: 'Jakarta',
      status: 'active',
      statusColor: '#ef4444' // Red color for active branch
    },
    {
      id: 'BR-002',
      name: 'Apotek Cabang - Bandung',
      address: 'Jl. Sukajadi No. 78, Bandung',
      city: 'Bandung',
      status: 'active',
      statusColor: '#ef4444' // Red color for active branch
    },
    {
      id: 'BR-003',
      name: 'Apotek Cabang - Surabaya',
      address: 'Jl. Raya Darmo No. 56, Surabaya',
      city: 'Surabaya',
      status: 'maintenance',
      statusColor: '#f97316' // Orange color for maintenance branch
    }
  ],
  subscription: {
    plan: 'Professional',
    status: 'active',
    statusColor: '#ef4444', // Red color for active subscription
    startDate: '2025-01-01',
    endDate: '2026-01-01',
    features: [
      'Unlimited products',
      'Multi-branch support',
      'Advanced analytics',
      'Custom reporting',
      'API integrations',
      'Priority support'
    ],
    pricing: {
      amount: 9800000,
      currency: 'IDR',
      interval: 'yearly',
      discount: 15
    }
  },
  billing: {
    contactName: 'Budi Santoso',
    contactEmail: 'billing@farmanesia.com',
    contactPhone: '+62 21 5589 7756',
    address: 'Jl. Kemanggisan Raya No. 42, Jakarta Barat',
    paymentMethod: 'bank_transfer',
    bank: 'Bank Central Asia (BCA)',
    accountNumber: '********7890',
    taxDetails: {
      taxId: '15.777.821.3-019.000',
      taxName: 'PT Farmanesia Sejahtera',
      taxAddress: 'Jl. Kemanggisan Raya No. 42, Jakarta Barat'
    }
  },
  // Invoices with red-orange status colors to match the theme
  invoices: [
    {
      id: 'INV-2025-001',
      description: 'Farmanesia Professional Plan - Yearly',
      amount: 9800000,
      status: 'paid',
      statusColor: '#16a34a', // Green for paid
      issueDate: '2025-01-01',
      dueDate: '2025-01-15',
      paidDate: '2025-01-10'
    },
    {
      id: 'INV-2024-012',
      description: 'Farmanesia Professional Plan - Yearly',
      amount: 8500000,
      status: 'paid',
      statusColor: '#16a34a', // Green for paid
      issueDate: '2024-01-01',
      dueDate: '2024-01-15',
      paidDate: '2024-01-05'
    },
    {
      id: 'INV-2024-006',
      description: 'Additional Branch Fee - Surabaya',
      amount: 1500000,
      status: 'paid',
      statusColor: '#16a34a', // Green for paid
      issueDate: '2024-06-01',
      dueDate: '2024-06-15',
      paidDate: '2024-06-12'
    }
  ],
  theme: {
    primaryColor: '#ef4444', // Red color
    secondaryColor: '#f97316', // Orange color
    accentColor: '#b91c1c', // Dark red color
    logoBackground: 'gradient-to-r from-red-600 to-orange-500'
  }
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Authenticate user - uncomment for production
    // const user = await authenticateUser(req);
    // if (!isAuthorized(user, ['ADMIN', 'MANAGER'])) {
    //   return res.status(403).json({ message: 'Unauthorized access' });
    // }
    
    // Only support GET requests
    if (req.method !== 'GET') {
      return res.status(405).json({ message: 'Method not allowed' });
    }
    
    // Return tenant information
    return res.status(200).json(tenantInfo);
  } catch (error) {
    console.error('Error retrieving tenant information:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
