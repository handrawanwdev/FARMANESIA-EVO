import { Customer, CustomerPurchaseHistory, CustomerSummary, LoyaltyProgram, CustomerSegment } from '../types/customer';

// Mock customers data
export const mockCustomers: Customer[] = [
  {
    id: 'cust-001',
    name: 'Budi Santoso',
    phoneNumber: '081234567890',
    email: 'budi.santoso@gmail.com',
    address: 'Jl. Merdeka No. 123, Jakarta Pusat',
    totalSpent: 5750000,
    loyaltyPoints: 575,
    membershipLevel: 'GOLD',
    registrationDate: '2023-12-15T09:30:00.000Z',
    lastPurchaseDate: '2025-05-03T14:25:00.000Z',
    isActive: true,
    notes: 'Pelanggan rutin, biasanya membeli obat untuk keluarga'
  },
  {
    id: 'cust-002',
    name: 'Siti Nurhaliza',
    phoneNumber: '082145678901',
    email: 'siti@example.com',
    address: 'Jl. Sudirman No. 45, Jakarta Selatan',
    totalSpent: 2450000,
    loyaltyPoints: 245,
    membershipLevel: 'SILVER',
    registrationDate: '2024-01-10T11:15:00.000Z',
    lastPurchaseDate: '2025-04-25T16:40:00.000Z',
    isActive: true,
    notes: null
  },
  {
    id: 'cust-003',
    name: 'Ahmad Wijaya',
    phoneNumber: '083156789012',
    email: null,
    address: 'Jl. Gatot Subroto No. 88, Jakarta Timur',
    totalSpent: 9850000,
    loyaltyPoints: 985,
    membershipLevel: 'PLATINUM',
    registrationDate: '2023-08-05T10:00:00.000Z',
    lastPurchaseDate: '2025-05-07T09:15:00.000Z',
    isActive: true,
    notes: 'Memiliki riwayat alergi obat tertentu'
  },
  {
    id: 'cust-004',
    name: 'Dewi Lestari',
    phoneNumber: '084167890123',
    email: 'dewi.lestari@mail.com',
    address: 'Jl. Asia Afrika No. 15, Bandung',
    totalSpent: 1250000,
    loyaltyPoints: 125,
    membershipLevel: 'BRONZE',
    registrationDate: '2024-02-20T13:45:00.000Z',
    lastPurchaseDate: '2025-03-18T11:30:00.000Z',
    isActive: true,
    notes: null
  },
  {
    id: 'cust-005',
    name: 'Hendra Gunawan',
    phoneNumber: '085178901234',
    email: 'hendra@example.com',
    address: 'Jl. Diponegoro No. 55, Surabaya',
    totalSpent: 3680000,
    loyaltyPoints: 368,
    membershipLevel: 'SILVER',
    registrationDate: '2023-11-12T14:20:00.000Z',
    lastPurchaseDate: '2025-04-30T10:45:00.000Z',
    isActive: true,
    notes: 'Pengusaha lokal, sering membeli dalam jumlah besar'
  },
  {
    id: 'cust-006',
    name: 'Rina Marlina',
    phoneNumber: '086189012345',
    email: 'rina.m@mail.com',
    address: 'Jl. Pahlawan No. 32, Semarang',
    totalSpent: 750000,
    loyaltyPoints: 75,
    membershipLevel: 'BRONZE',
    registrationDate: '2024-03-05T09:10:00.000Z',
    lastPurchaseDate: '2025-04-10T15:20:00.000Z',
    isActive: true,
    notes: null
  },
  {
    id: 'cust-007',
    name: 'Joko Susilo',
    phoneNumber: '087190123456',
    email: 'joko.s@example.com',
    address: 'Jl. Veteran No. 75, Yogyakarta',
    totalSpent: 4250000,
    loyaltyPoints: 425,
    membershipLevel: 'GOLD',
    registrationDate: '2023-09-18T16:30:00.000Z',
    lastPurchaseDate: '2025-05-05T13:10:00.000Z',
    isActive: true,
    notes: 'Dokter di klinik lokal'
  },
  {
    id: 'cust-008',
    name: 'Maya Indah',
    phoneNumber: '088112345678',
    email: 'maya.i@mail.com',
    address: 'Jl. Gajah Mada No. 28, Malang',
    totalSpent: 1850000,
    loyaltyPoints: 185,
    membershipLevel: 'BRONZE',
    registrationDate: '2024-01-25T10:40:00.000Z',
    lastPurchaseDate: '2025-04-15T11:50:00.000Z',
    isActive: false,
    notes: 'Pindah ke luar kota'
  }
];

// Mock purchase history
export const mockPurchaseHistory: CustomerPurchaseHistory[] = [
  {
    id: 'ph-001',
    customerId: 'cust-001',
    date: '2025-05-03T14:25:00.000Z',
    invoiceNumber: 'INV-2025050301',
    totalAmount: 450000,
    items: [
      {
        id: 'item-001',
        productId: 'prod-001',
        productName: 'Paracetamol 500mg',
        quantity: 5,
        unitPrice: 10000,
        discount: 0,
        subtotal: 50000
      },
      {
        id: 'item-002',
        productId: 'prod-015',
        productName: 'Vitamin C 1000mg',
        quantity: 2,
        unitPrice: 150000,
        discount: 0,
        subtotal: 300000
      },
      {
        id: 'item-003',
        productId: 'prod-023',
        productName: 'Antasida 100ml',
        quantity: 1,
        unitPrice: 100000,
        discount: 0,
        subtotal: 100000
      }
    ],
    paymentMethod: 'CASH',
    status: 'COMPLETED'
  },
  {
    id: 'ph-002',
    customerId: 'cust-001',
    date: '2025-04-20T11:15:00.000Z',
    invoiceNumber: 'INV-2025042001',
    totalAmount: 275000,
    items: [
      {
        id: 'item-004',
        productId: 'prod-008',
        productName: 'Amoxicillin 500mg',
        quantity: 10,
        unitPrice: 15000,
        discount: 0,
        subtotal: 150000
      },
      {
        id: 'item-005',
        productId: 'prod-019',
        productName: 'Salep Kulit 25g',
        quantity: 1,
        unitPrice: 125000,
        discount: 0,
        subtotal: 125000
      }
    ],
    paymentMethod: 'DEBIT',
    status: 'COMPLETED'
  },
  {
    id: 'ph-003',
    customerId: 'cust-003',
    date: '2025-05-07T09:15:00.000Z',
    invoiceNumber: 'INV-2025050701',
    totalAmount: 1250000,
    items: [
      {
        id: 'item-006',
        productId: 'prod-031',
        productName: 'Obat Tekanan Darah',
        quantity: 2,
        unitPrice: 350000,
        discount: 0,
        subtotal: 700000
      },
      {
        id: 'item-007',
        productId: 'prod-042',
        productName: 'Suplemen Jantung',
        quantity: 1,
        unitPrice: 550000,
        discount: 0,
        subtotal: 550000
      }
    ],
    paymentMethod: 'CREDIT',
    status: 'COMPLETED'
  }
];

// Mock customer summary
export const mockCustomerSummary: CustomerSummary = {
  totalCustomers: 156,
  activeCustomers: 134,
  newCustomersThisMonth: 18,
  averagePurchaseValue: 350000,
  customerRetentionRate: 87.5,
  topSpenders: mockCustomers.slice(0, 5).sort((a, b) => b.totalSpent - a.totalSpent),
  recentCustomers: mockCustomers.slice(0, 5).sort((a, b) => 
    new Date(b.registrationDate).getTime() - new Date(a.registrationDate).getTime()
  )
};

// Mock loyalty programs
export const mockLoyaltyPrograms: LoyaltyProgram[] = [
  {
    id: 'lp-001',
    name: 'Diskon Akhir Bulan',
    description: 'Diskon 10% untuk semua pembelian di akhir bulan',
    pointsRequired: 200,
    reward: 'Diskon 10%',
    isActive: true,
    expiryDate: '2025-12-31T23:59:59.000Z',
    termsAndConditions: 'Hanya berlaku untuk produk non-resep. Tidak dapat digabungkan dengan promo lain.'
  },
  {
    id: 'lp-002',
    name: 'Gratis Vitamin',
    description: 'Dapatkan 1 botol vitamin C gratis',
    pointsRequired: 500,
    reward: '1 Botol Vitamin C 1000mg',
    isActive: true,
    expiryDate: null,
    termsAndConditions: 'Penukaran poin hanya berlaku di apotek yang sama. Stok terbatas.'
  },
  {
    id: 'lp-003',
    name: 'Pemeriksaan Kesehatan',
    description: 'Pemeriksaan kesehatan dasar gratis',
    pointsRequired: 1000,
    reward: 'Cek kesehatan dasar (gula darah, kolesterol, tekanan darah)',
    isActive: true,
    expiryDate: '2025-06-30T23:59:59.000Z',
    termsAndConditions: 'Harus reservasi minimal 3 hari sebelumnya. Berlaku di cabang tertentu.'
  }
];

// Mock customer segments
export const mockCustomerSegments: CustomerSegment[] = [
  {
    id: 'seg-001',
    name: 'Pelanggan Premium',
    description: 'Pelanggan dengan level GOLD dan PLATINUM',
    criteria: {
      membershipLevels: ['GOLD', 'PLATINUM']
    },
    customerCount: 42,
    isActive: true
  },
  {
    id: 'seg-002',
    name: 'Pelanggan Baru',
    description: 'Pelanggan yang baru terdaftar dalam 3 bulan terakhir',
    criteria: {
      registrationDateStart: '2025-02-01T00:00:00.000Z'
    },
    customerCount: 38,
    isActive: true
  },
  {
    id: 'seg-003',
    name: 'Potensial Upgrade',
    description: 'Pelanggan BRONZE dengan total belanja tinggi',
    criteria: {
      membershipLevels: ['BRONZE'],
      minSpend: 1000000
    },
    customerCount: 23,
    isActive: true
  }
];

// Chart data for customer dashboard
export const mockCustomerChartData = {
  // New customers per month for the last 6 months
  newCustomersChart: {
    months: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'],
    data: [12, 15, 22, 18, 20, 18]
  },
  
  // Purchase frequency distribution
  purchaseFrequencyChart: {
    labels: ['1x', '2-3x', '4-5x', '6-10x', '>10x'],
    data: [42, 35, 28, 15, 36]
  },
  
  // Customer spending distribution
  spendingDistributionChart: {
    labels: ['<500rb', '500rb-1jt', '1jt-3jt', '3jt-5jt', '>5jt'],
    data: [35, 45, 38, 22, 16]
  },
  
  // Membership level distribution
  membershipDistributionChart: {
    labels: ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'],
    data: [62, 48, 30, 16]
  }
};
