// Comprehensive task data for all FARMANESIA-EVO modules
export interface DetailedTask {
  id: string;
  module: string;
  category: string;
  mainTask: string;
  subTasks: SubTask[];
  priority: 'high' | 'medium' | 'low';
  complexity: 'easy' | 'medium' | 'hard';
  estimatedHours: string;
  team: string[];
  status: 'pending' | 'in_progress' | 'completed';
  dependencies?: string[];
  notes?: string;
}

export interface SubTask {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  estimatedHours: string;
  team: string[];
  status: 'pending' | 'in_progress' | 'completed';
  technicalDetails?: string;
}

export const comprehensiveTaskData: DetailedTask[] = [
  // POS MODULE
  {
    id: 'pos-001',
    module: 'POS',
    category: 'Checkout Process',
    mainTask: 'Implementasi Barcode Scanning',
    priority: 'high',
    complexity: 'medium',
    estimatedHours: '16-24 jam',
    team: ['Frontend', 'Backend'],
    status: 'pending',
    subTasks: [
      {
        id: 'pos-001-1',
        title: 'Implementasi kamera barcode scanning',
        description: 'Integrasi dengan library kamera untuk scan barcode real-time',
        priority: 'high',
        estimatedHours: '8 jam',
        team: ['Frontend'],
        status: 'pending',
        technicalDetails: 'Gunakan react-qr-barcode-scanner atau zxing-js'
      },
      {
        id: 'pos-001-2',
        title: 'Validasi format barcode',
        description: 'Support multiple format: EAN-13, Code 128, QR Code',
        priority: 'high',
        estimatedHours: '4 jam',
        team: ['Frontend', 'Backend'],
        status: 'pending',
        technicalDetails: 'Validasi di frontend dan backend dengan regex patterns'
      },
      {
        id: 'pos-001-3',
        title: 'Auto-focus dan flash control',
        description: 'Kontrol otomatis untuk kondisi cahaya rendah',
        priority: 'medium',
        estimatedHours: '4 jam',
        team: ['Frontend'],
        status: 'pending',
        technicalDetails: 'MediaDevices API untuk torch/flash control'
      },
      {
        id: 'pos-001-4',
        title: 'Manual barcode entry fallback',
        description: 'Input manual jika scanning gagal',
        priority: 'medium',
        estimatedHours: '2 jam',
        team: ['Frontend'],
        status: 'pending',
        technicalDetails: 'Input field dengan validasi format barcode'
      }
    ]
  },
  {
    id: 'pos-002',
    module: 'POS',
    category: 'Payment Processing',
    mainTask: 'Multiple Payment Methods',
    priority: 'high',
    complexity: 'hard',
    estimatedHours: '32-40 jam',
    team: ['Frontend', 'Backend'],
    status: 'pending',
    subTasks: [
      {
        id: 'pos-002-1',
        title: 'Integrasi payment gateway',
        description: 'Integrasi dengan Midtrans, Xendit untuk kartu kredit/debit',
        priority: 'high',
        estimatedHours: '12 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'REST API integration dengan webhook handling'
      },
      {
        id: 'pos-002-2',
        title: 'E-wallet integration',
        description: 'Support DANA, OVO, GoPay, ShopeePay',
        priority: 'high',
        estimatedHours: '16 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Deep link integration dan callback handling'
      },
      {
        id: 'pos-002-3',
        title: 'Split payment support',
        description: 'Pembayaran dengan multiple metode dalam satu transaksi',
        priority: 'medium',
        estimatedHours: '8 jam',
        team: ['Frontend', 'Backend'],
        status: 'pending',
        technicalDetails: 'State management untuk multiple payment sessions'
      },
      {
        id: 'pos-002-4',
        title: 'Receipt printing',
        description: 'Template struk yang bisa disesuaikan dengan printer thermal',
        priority: 'high',
        estimatedHours: '6 jam',
        team: ['Frontend'],
        status: 'pending',
        technicalDetails: 'ESC/POS commands untuk thermal printer'
      }
    ]
  },

  // INVENTORY MODULE
  {
    id: 'inv-001',
    module: 'Inventory',
    category: 'Stock Management',
    mainTask: 'Stock Opname Enhancement',
    priority: 'high',
    complexity: 'medium',
    estimatedHours: '20-28 jam',
    team: ['Frontend', 'Backend'],
    status: 'in_progress',
    subTasks: [
      {
        id: 'inv-001-1',
        title: 'Barcode scanning untuk stock opname',
        description: 'Integrasi barcode scanner dengan stocktake form',
        priority: 'high',
        estimatedHours: '8 jam',
        team: ['Frontend'],
        status: 'in_progress',
        technicalDetails: 'Extend existing StocktakeProductSelector component'
      },
      {
        id: 'inv-001-2',
        title: 'Batch/lot tracking system',
        description: 'Tracking nomor batch dan tanggal kadaluarsa per item',
        priority: 'high',
        estimatedHours: '12 jam',
        team: ['Backend', 'Database'],
        status: 'pending',
        technicalDetails: 'Extend inventory_batches table dengan tracking fields'
      },
      {
        id: 'inv-001-3',
        title: 'Discrepancy reporting',
        description: 'Laporan otomatis untuk selisih stok sistem vs fisik',
        priority: 'medium',
        estimatedHours: '6 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Automated report generation dengan email notification'
      },
      {
        id: 'inv-001-4',
        title: 'Multi-location stocktake',
        description: 'Support stocktake untuk multiple lokasi/gudang',
        priority: 'medium',
        estimatedHours: '8 jam',
        team: ['Frontend', 'Backend'],
        status: 'pending',
        technicalDetails: 'Location-based filtering dan bulk operations'
      }
    ]
  },
  {
    id: 'inv-002',
    module: 'Inventory',
    category: 'Product Management',
    mainTask: 'Advanced Product Features',
    priority: 'medium',
    complexity: 'medium',
    estimatedHours: '24-32 jam',
    team: ['Frontend', 'Backend'],
    status: 'pending',
    subTasks: [
      {
        id: 'inv-002-1',
        title: 'Product variants support',
        description: 'Support untuk varian produk (ukuran, kemasan, dll)',
        priority: 'medium',
        estimatedHours: '12 jam',
        team: ['Backend', 'Database'],
        status: 'pending',
        technicalDetails: 'Product variants table dengan parent-child relationship'
      },
      {
        id: 'inv-002-2',
        title: 'Barcode generation',
        description: 'Generate barcode otomatis untuk produk baru',
        priority: 'low',
        estimatedHours: '4 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'JsBarcode library untuk generate EAN-13'
      },
      {
        id: 'inv-002-3',
        title: 'Product image management',
        description: 'Upload dan manage multiple images per produk',
        priority: 'low',
        estimatedHours: '8 jam',
        team: ['Frontend', 'Backend'],
        status: 'pending',
        technicalDetails: 'Cloudinary integration untuk image storage'
      },
      {
        id: 'inv-002-4',
        title: 'Advanced categorization',
        description: 'Nested categories dan tag system',
        priority: 'medium',
        estimatedHours: '8 jam',
        team: ['Backend', 'Frontend'],
        status: 'pending',
        technicalDetails: 'Hierarchical category structure dengan tagging'
      }
    ]
  },

  // PURCHASING MODULE
  {
    id: 'pur-001',
    module: 'Purchasing',
    category: 'Purchase Orders',
    mainTask: 'Advanced PO Management',
    priority: 'high',
    complexity: 'hard',
    estimatedHours: '28-36 jam',
    team: ['Frontend', 'Backend'],
    status: 'pending',
    subTasks: [
      {
        id: 'pur-001-1',
        title: 'Multi-level approval workflow',
        description: 'Workflow approval berdasarkan nilai PO dan hierarki',
        priority: 'high',
        estimatedHours: '16 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'State machine untuk approval workflow dengan role-based rules'
      },
      {
        id: 'pur-001-2',
        title: 'Budget checking integration',
        description: 'Validasi budget sebelum approve PO',
        priority: 'high',
        estimatedHours: '8 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Integration dengan finance module untuk budget validation'
      },
      {
        id: 'pur-001-3',
        title: 'Automated reorder points',
        description: 'Generate PO otomatis berdasarkan minimum stock',
        priority: 'medium',
        estimatedHours: '12 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Cron job untuk monitoring stock levels dan auto-generate PO'
      },
      {
        id: 'pur-001-4',
        title: 'Vendor performance tracking',
        description: 'Track delivery time, quality, pricing dari supplier',
        priority: 'medium',
        estimatedHours: '8 jam',
        team: ['Backend', 'Frontend'],
        status: 'pending',
        technicalDetails: 'Vendor scoring system dengan historical data analysis'
      }
    ]
  },

  // FINANCE MODULE
  {
    id: 'fin-001',
    module: 'Finance',
    category: 'Accounting',
    mainTask: 'General Ledger Enhancement',
    priority: 'high',
    complexity: 'hard',
    estimatedHours: '40-48 jam',
    team: ['Backend', 'Frontend'],
    status: 'pending',
    subTasks: [
      {
        id: 'fin-001-1',
        title: 'Chart of accounts management',
        description: 'Flexible chart of accounts dengan custom numbering',
        priority: 'high',
        estimatedHours: '16 jam',
        team: ['Backend', 'Database'],
        status: 'pending',
        technicalDetails: 'Hierarchical account structure dengan custom codes'
      },
      {
        id: 'fin-001-2',
        title: 'Automated journal entries',
        description: 'Auto-generate journal dari transaksi POS dan purchasing',
        priority: 'high',
        estimatedHours: '20 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Event-driven journal creation dengan mapping rules'
      },
      {
        id: 'fin-001-3',
        title: 'Financial statements generation',
        description: 'Auto-generate P&L, Balance Sheet, Cash Flow',
        priority: 'high',
        estimatedHours: '16 jam',
        team: ['Backend', 'Frontend'],
        status: 'pending',
        technicalDetails: 'Template-based report generation dengan drill-down capability'
      },
      {
        id: 'fin-001-4',
        title: 'Bank reconciliation',
        description: 'Automated bank statement reconciliation',
        priority: 'medium',
        estimatedHours: '12 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Bank API integration atau file import untuk reconciliation'
      }
    ]
  },

  // CUSTOMER MODULE
  {
    id: 'cus-001',
    module: 'Customer',
    category: 'Customer Management',
    mainTask: 'Advanced Customer Features',
    priority: 'medium',
    complexity: 'medium',
    estimatedHours: '20-28 jam',
    team: ['Frontend', 'Backend'],
    status: 'pending',
    subTasks: [
      {
        id: 'cus-001-1',
        title: 'Customer segmentation',
        description: 'Segmentasi customer berdasarkan behavior dan value',
        priority: 'medium',
        estimatedHours: '8 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'RFM analysis untuk customer segmentation'
      },
      {
        id: 'cus-001-2',
        title: 'Loyalty program engine',
        description: 'Flexible loyalty program dengan multiple reward types',
        priority: 'medium',
        estimatedHours: '16 jam',
        team: ['Backend', 'Frontend'],
        status: 'pending',
        technicalDetails: 'Point system dengan tier-based rewards dan expiration'
      },
      {
        id: 'cus-001-3',
        title: 'Communication automation',
        description: 'Automated email/SMS untuk birthday, reminder, promo',
        priority: 'low',
        estimatedHours: '12 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Queue-based messaging dengan template system'
      },
      {
        id: 'cus-001-4',
        title: 'Customer analytics dashboard',
        description: 'Dashboard untuk customer insights dan trends',
        priority: 'low',
        estimatedHours: '8 jam',
        team: ['Frontend'],
        status: 'pending',
        technicalDetails: 'Charts dan metrics untuk customer behavior analysis'
      }
    ]
  },

  // SCHEDULE MODULE
  {
    id: 'sch-001',
    module: 'Schedule',
    category: 'Appointment Management',
    mainTask: 'Advanced Scheduling System',
    priority: 'medium',
    complexity: 'medium',
    estimatedHours: '24-32 jam',
    team: ['Frontend', 'Backend'],
    status: 'pending',
    subTasks: [
      {
        id: 'sch-001-1',
        title: 'Resource allocation system',
        description: 'Alokasi dokter, ruangan, peralatan untuk appointment',
        priority: 'high',
        estimatedHours: '12 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Resource booking system dengan conflict detection'
      },
      {
        id: 'sch-001-2',
        title: 'Automated reminders',
        description: 'SMS/Email reminder otomatis untuk appointment',
        priority: 'medium',
        estimatedHours: '8 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Scheduled job untuk reminder notifications'
      },
      {
        id: 'sch-001-3',
        title: 'Waitlist management',
        description: 'Sistem antrian dan waitlist untuk slot penuh',
        priority: 'medium',
        estimatedHours: '8 jam',
        team: ['Frontend', 'Backend'],
        status: 'pending',
        technicalDetails: 'Queue management dengan automatic slot assignment'
      },
      {
        id: 'sch-001-4',
        title: 'Calendar integration',
        description: 'Sync dengan Google Calendar, Outlook',
        priority: 'low',
        estimatedHours: '6 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'CalDAV/CardDAV integration untuk calendar sync'
      }
    ]
  },

  // INTEGRATION & API
  {
    id: 'int-001',
    module: 'Integration',
    category: 'API Development',
    mainTask: 'Comprehensive API Suite',
    priority: 'high',
    complexity: 'hard',
    estimatedHours: '32-40 jam',
    team: ['Backend'],
    status: 'pending',
    subTasks: [
      {
        id: 'int-001-1',
        title: 'RESTful API standardization',
        description: 'Standardisasi semua API endpoints dengan OpenAPI spec',
        priority: 'high',
        estimatedHours: '16 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'OpenAPI 3.0 specification dengan auto-generated docs'
      },
      {
        id: 'int-001-2',
        title: 'API rate limiting',
        description: 'Implementasi rate limiting untuk semua endpoints',
        priority: 'high',
        estimatedHours: '8 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Redis-based rate limiting dengan sliding window'
      },
      {
        id: 'int-001-3',
        title: 'Third-party integrations',
        description: 'Integration dengan BPJS, e-commerce platforms',
        priority: 'medium',
        estimatedHours: '20 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Adapter pattern untuk multiple third-party APIs'
      },
      {
        id: 'int-001-4',
        title: 'Webhook system',
        description: 'Webhook untuk real-time notifications ke external systems',
        priority: 'medium',
        estimatedHours: '8 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Event-driven webhook dengan retry mechanism'
      }
    ]
  },

  // SECURITY & COMPLIANCE
  {
    id: 'sec-001',
    module: 'Security',
    category: 'Access Control',
    mainTask: 'Enhanced Security Framework',
    priority: 'high',
    complexity: 'hard',
    estimatedHours: '28-36 jam',
    team: ['Backend', 'Frontend'],
    status: 'pending',
    subTasks: [
      {
        id: 'sec-001-1',
        title: 'Multi-factor authentication',
        description: 'MFA dengan SMS, email, authenticator app',
        priority: 'high',
        estimatedHours: '12 jam',
        team: ['Backend', 'Frontend'],
        status: 'pending',
        technicalDetails: 'TOTP implementation dengan backup codes'
      },
      {
        id: 'sec-001-2',
        title: 'Role-based access control',
        description: 'Granular permissions berdasarkan role dan resource',
        priority: 'high',
        estimatedHours: '16 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'RBAC dengan permission inheritance dan dynamic roles'
      },
      {
        id: 'sec-001-3',
        title: 'Audit logging',
        description: 'Comprehensive audit trail untuk semua user actions',
        priority: 'high',
        estimatedHours: '8 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'Structured logging dengan tamper-proof audit trail'
      },
      {
        id: 'sec-001-4',
        title: 'Data encryption',
        description: 'Encryption untuk sensitive data at rest dan in transit',
        priority: 'high',
        estimatedHours: '8 jam',
        team: ['Backend'],
        status: 'pending',
        technicalDetails: 'AES-256 encryption dengan key rotation'
      }
    ]
  },

  // TESTING & QA
  {
    id: 'test-001',
    module: 'Testing',
    category: 'Test Automation',
    mainTask: 'Comprehensive Testing Suite',
    priority: 'high',
    complexity: 'medium',
    estimatedHours: '24-32 jam',
    team: ['QA', 'Backend', 'Frontend'],
    status: 'pending',
    subTasks: [
      {
        id: 'test-001-1',
        title: 'Unit test coverage',
        description: 'Minimum 80% code coverage untuk semua modules',
        priority: 'high',
        estimatedHours: '20 jam',
        team: ['Backend', 'Frontend'],
        status: 'pending',
        technicalDetails: 'Jest untuk unit tests dengan coverage reporting'
      },
      {
        id: 'test-001-2',
        title: 'Integration testing',
        description: 'End-to-end testing untuk critical user flows',
        priority: 'high',
        estimatedHours: '16 jam',
        team: ['QA'],
        status: 'pending',
        technicalDetails: 'Cypress untuk E2E testing dengan CI/CD integration'
      },
      {
        id: 'test-001-3',
        title: 'Performance testing',
        description: 'Load testing dan performance benchmarking',
        priority: 'medium',
        estimatedHours: '8 jam',
        team: ['QA', 'Backend'],
        status: 'pending',
        technicalDetails: 'Artillery.io untuk load testing dengan metrics collection'
      },
      {
        id: 'test-001-4',
        title: 'Security testing',
        description: 'Vulnerability scanning dan penetration testing',
        priority: 'high',
        estimatedHours: '12 jam',
        team: ['QA', 'Security'],
        status: 'pending',
        technicalDetails: 'OWASP ZAP untuk automated security testing'
      }
    ]
  }
];

// Export summary statistics
export const getTaskSummary = () => {
  const totalTasks = comprehensiveTaskData.length;
  const totalSubTasks = comprehensiveTaskData.reduce((sum, task) => sum + task.subTasks.length, 0);
  const moduleBreakdown = comprehensiveTaskData.reduce((acc, task) => {
    acc[task.module] = (acc[task.module] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const priorityBreakdown = comprehensiveTaskData.reduce((acc, task) => {
    acc[task.priority] = (acc[task.priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    totalTasks,
    totalSubTasks,
    moduleBreakdown,
    priorityBreakdown
  };
};
