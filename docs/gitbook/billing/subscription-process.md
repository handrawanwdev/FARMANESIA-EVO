# Proses Subscription Package (Dokumentasi Terperinci)

## 1. Struktur Model Data SubscriptionPackage

```javascript
SubscriptionPackage {
  id: UUID Primary Key,
  name: String,
  description: Text,
  monthlyPrice: Decimal(12,2),
  annualPrice: Decimal(12,2),
  features: JSON, // Array of feature IDs
  isActive: Boolean,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

```javascript
SubscriptionFeature {
  id: UUID Primary Key,
  name: String,
  description: Text,
  category: String, // 'core', 'advanced', 'premium', etc.
  isActive: Boolean,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

## 2. Aturan Bisnis untuk Subscription Package

### 2.1 Tipe Paket Langganan
- **Basic**: Fitur dasar manajemen apotek (Rp 149.000/bulan)
- **Professional**: Fitur lengkap untuk apotek menengah (Rp 299.000/bulan)
- **Enterprise**: Solusi komprehensif untuk jaringan apotek (Rp 499.000/bulan)
- **Custom**: Paket khusus dengan harga negosiasi untuk kebutuhan spesifik

### 2.2 Aturan Harga dan Diskon
- Harga tahunan memberikan diskon 15% dari total harga bulanan
- Pembayaran untuk 2 tahun memberikan diskon 20%
- Penambahan cabang: Rp 50.000/bulan per cabang tambahan
- Diskon khusus untuk:
  - Apotek akademik/pendidikan: 25%
  - Apotek rumah sakit pemerintah: 20%
  - Pelanggan lama (>2 tahun): 10% loyalty discount

### 2.3 Aturan Fitur dan Akses
- Setiap paket memiliki set fitur tertentu yang termasuk
- Fitur dikategorikan menjadi: 'core', 'advanced', 'premium', 'enterprise'
- Pengguna dibatasi berdasarkan paket:
  - Basic: Maksimum 3 pengguna
  - Professional: Maksimum 10 pengguna
  - Enterprise: Tidak terbatas

### 2.4 Aturan Migrasi dan Upgrade
- Upgrade paket dapat dilakukan kapan saja
  - Pembayaran pro-rata untuk sisa periode langganan
- Downgrade paket hanya dapat dilakukan saat perpanjangan
- Data dari fitur premium tidak tersedia saat downgrade, tapi tidak dihapus
  - Data dapat diakses kembali jika upgrade di masa depan (dalam 6 bulan)

## 3. Proses Lengkap Manajemen Paket Langganan

### 3.1 Pembuatan Paket Langganan Baru

```
STEP 1: Validasi data paket
  1.1. Validasi kelengkapan data (name, description, prices)
  1.2. Validasi monthlyPrice dan annualPrice > 0
  1.3. Validasi annualPrice <= (monthlyPrice * 12 * 0.85) // minimal 15% discount
  1.4. Validasi array features berisi feature IDs yang valid

STEP 2: Persiapkan data paket baru
  2.1. Generate package ID
  2.2. Format dan sanitasi input (strip HTML, validasi angka, dll)
  2.3. Default isActive = true jika tidak dispesifikasikan

STEP 3: Simpan paket ke database
  3.1. Begin transaction
  3.2. Insert record baru ke tabel SubscriptionPackages
  3.3. Untuk setiap feature ID, validasi feature exists
  3.4. Commit transaction jika berhasil

STEP 4: Buat dokumentasi dan notifikasi
  4.1. Generate dokumentasi teks dan visual untuk paket
  4.2. Notifikasi tim sales tentang paket baru
  4.3. Update katalog paket di situs web dan marketing materials
```

### 3.2 Modifikasi Paket Langganan

```
STEP 1: Validasi perubahan
  1.1. Pastikan packageId valid dan paket ditemukan
  1.2. Validasi perubahan sama seperti pembuatan paket
  1.3. Cek dampak ke pelanggan yang sudah berlangganan paket ini

STEP 2: Analisis perubahan
  2.1. Identifikasi tipe perubahan:
       - Perubahan harga (price change)
       - Penambahan/pengurangan fitur (feature change)
       - Perubahan deskripsi/nama saja (metadata change)
  2.2. Evaluasi dampak terhadap pelanggan yang ada:
       - Hitung jumlah pelanggan aktif yang menggunakan paket ini
       - Tentukan apakah perubahan backward compatible

STEP 3: Implementasi perubahan
  3.1. Begin transaction
  3.2. Untuk perubahan major (harga/fitur):
       - Buat versi baru dari paket (clone) dengan suffix versi
       - Set paket lama isActive = false
       - Buat rencana migrasi untuk pelanggan
  3.3. Untuk perubahan minor (deskripsi/nama):
       - Update record yang ada
  3.4. Commit transaction jika berhasil

STEP 4: Notifikasi dan komunikasi
  4.1. Untuk perubahan major:
       - Notifikasi pelanggan yang terpengaruh (min. 30 hari sebelum efektif)
       - Berikan opsi untuk bertahan di paket lama atau migrasi
  4.2. Untuk semua perubahan:
       - Update dokumentasi dan marketing materials
       - Beri tahu tim sales dan support tentang perubahan
```

### 3.3 Upgrade Paket Langganan (Customer Journey)

```
STEP 1: Request upgrade dari pelanggan
  1.1. Pelanggan memilih paket baru dari dashboard atau via sales
  1.2. Sistem menampilkan perbandingan paket sekarang vs paket baru
  1.3. Sistem menghitung prorated amount untuk upgrade:
       prorated = ((newPackagePrice - currentPackagePrice) / 30) * daysRemaining

STEP 2: Konfirmasi dan pembayaran
  2.1. Pelanggan konfirmasi upgrade dan metode pembayaran
  2.2. Sistem membuat invoice untuk selisih prorated amount
  2.3. Pelanggan melakukan pembayaran invoice upgrade

STEP 3: Proses upgrade
  3.1. Begin transaction
  3.2. Update subscription.packageId = newPackageId
  3.3. Log perubahan di SubscriptionHistory
  3.4. Aktifkan fitur-fitur baru untuk akun pelanggan
  3.5. Commit transaction jika berhasil

STEP 4: Onboarding dan notifikasi
  4.1. Kirim email konfirmasi upgrade berhasil
  4.2. Berikan tutorial/guide fitur baru yang tersedia
  4.3. Schedule follow-up dari tim customer success (H+3, H+7)
  4.4. Update next billing amount untuk invoice berikutnya
```

## 4. API Endpoints Detail untuk Subscription Package

### 4.1 GET /api/billing/plans

**Request**:
```
Query Parameters:
- active: boolean (optional) - Filter active/inactive plans
- includeFeatures: boolean (optional) - Include full feature details in response
```

**Authentication**:
```
- Metode: getServerSession (NextAuth)
- Role yang diizinkan: ['ADMIN', 'SALES_MANAGER', 'PARTNER_ADMIN']
```

**Response Success (200)**:
```json
{
  "plans": [
    {
      "id": "package-uuid-1",
      "name": "Basic",
      "description": "Basic pharmacy management features",
      "monthlyPrice": 149000,
      "annualPrice": 1490000,
      "features": [
        "feat-001", "feat-002", "feat-003"
      ],
      "isActive": true,
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    },
    {
      "id": "package-uuid-2",
      "name": "Professional",
      "description": "Advanced features for growing pharmacies",
      "monthlyPrice": 299000,
      "annualPrice": 2990000,
      "features": [
        "feat-001", "feat-002", "feat-003", "feat-004", "feat-005"
      ],
      "isActive": true,
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    },
    {
      "id": "package-uuid-3",
      "name": "Enterprise",
      "description": "Complete solution for pharmacy chains",
      "monthlyPrice": 499000,
      "annualPrice": 4990000,
      "features": [
        "feat-001", "feat-002", "feat-003", "feat-004", "feat-005",
        "feat-006", "feat-007", "feat-008"
      ],
      "isActive": true,
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    }
  ]
}
```

**Response with Features Included (includeFeatures=true)**:
```json
{
  "plans": [
    {
      "id": "package-uuid-1",
      "name": "Basic",
      "description": "Basic pharmacy management features",
      "monthlyPrice": 149000,
      "annualPrice": 1490000,
      "features": [
        {
          "id": "feat-001",
          "name": "Inventory Management",
          "description": "Basic inventory tracking and management",
          "category": "core"
        },
        {
          "id": "feat-002",
          "name": "POS System",
          "description": "Point of sale system for pharmacy",
          "category": "core"
        },
        {
          "id": "feat-003",
          "name": "Basic Reporting",
          "description": "Essential reports for pharmacy operations",
          "category": "core"
        }
      ],
      "isActive": true,
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    },
    // Additional plans with features...
  ]
}
```

### 4.2 POST /api/billing/subscriptions/calculate-upgrade

**Request**:
```
Request Body:
{
  "currentPackageId": string (required) - ID paket langganan saat ini
  "newPackageId": string (required) - ID paket langganan yang diinginkan
  "currentEndDate": string (format: YYYY-MM-DD) (required) - Tanggal berakhir langganan saat ini
  "billingCycle": string (required) - Siklus penagihan ('monthly' atau 'yearly')
}
```

**Authentication**:
```
- Metode: getServerSession (NextAuth)
- Role yang diizinkan: ['ADMIN', 'SALES_MANAGER', 'PARTNER_ADMIN']
```

**Response Success (200)**:
```json
{
  "calculation": {
    "currentPackage": {
      "id": "package-uuid-1",
      "name": "Basic",
      "monthlyPrice": 149000,
      "annualPrice": 1490000
    },
    "newPackage": {
      "id": "package-uuid-2",
      "name": "Professional",
      "monthlyPrice": 299000,
      "annualPrice": 2990000
    },
    "daysRemaining": 18,
    "proratedAmount": 90000,
    "nextBillingDate": "2025-06-08",
    "nextBillingAmount": 299000
  }
}
```

## 5. Model Data pada Frontend

### 5.1 Interface untuk SubscriptionPackage

```typescript
interface SubscriptionPackage {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[] | SubscriptionFeature[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface SubscriptionFeature {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'advanced' | 'premium' | 'enterprise';
  isActive: boolean;
}

interface UpgradeCalculation {
  currentPackage: {
    id: string;
    name: string;
    monthlyPrice: number;
    annualPrice: number;
  };
  newPackage: {
    id: string;
    name: string;
    monthlyPrice: number;
    annualPrice: number;
  };
  daysRemaining: number;
  proratedAmount: number;
  nextBillingDate: string;
  nextBillingAmount: number;
}
```

### 5.2 Component untuk Package Comparison

```tsx
// PackageComparisonTable.tsx
import React from 'react';
import { SubscriptionPackage, SubscriptionFeature } from '../types';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/solid';

interface PackageComparisonTableProps {
  packages: SubscriptionPackage[];
  features: SubscriptionFeature[];
  currentPackageId?: string;
  onSelectPackage: (packageId: string) => void;
}

const PackageComparisonTable: React.FC<PackageComparisonTableProps> = ({
  packages,
  features,
  currentPackageId,
  onSelectPackage
}) => {
  // Group features by category
  const featuresByCategory = features.reduce((acc, feature) => {
    if (!acc[feature.category]) {
      acc[feature.category] = [];
    }
    acc[feature.category].push(feature);
    return acc;
  }, {} as Record<string, SubscriptionFeature[]>);
  
  // Get list of categories in display order
  const categories = ['core', 'advanced', 'premium', 'enterprise'];
  
  // Helper to check if feature is included in package
  const isFeatureIncluded = (packageItem: SubscriptionPackage, featureId: string) => {
    return packageItem.features.includes(featureId);
  };
  
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Features
            </th>
            {packages.map(pkg => (
              <th key={pkg.id} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="text-sm font-bold text-gray-900">{pkg.name}</div>
                <div className="mt-1 text-lg font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                  {pkg.monthlyPrice.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })}/bulan
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  or {pkg.annualPrice.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })}/tahun
                </div>
                <div className="mt-2">
                  <button
                    onClick={() => onSelectPackage(pkg.id)}
                    className={`px-4 py-2 text-sm font-medium rounded-md ${
                      currentPackageId === pkg.id
                        ? 'border border-red-500 text-red-600'
                        : 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                    }`}
                  >
                    {currentPackageId === pkg.id ? 'Current Plan' : 'Select Plan'}
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {categories.map(category => (
            <React.Fragment key={category}>
              <tr className="bg-gray-50">
                <td colSpan={packages.length + 1} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {category.charAt(0).toUpperCase() + category.slice(1)} Features
                </td>
              </tr>
              {featuresByCategory[category]?.map(feature => (
                <tr key={feature.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {feature.name}
                    <div className="text-xs text-gray-500">{feature.description}</div>
                  </td>
                  {packages.map(pkg => (
                    <td key={`${pkg.id}-${feature.id}`} className="px-6 py-4 whitespace-nowrap text-sm text-center">
                      {isFeatureIncluded(pkg, feature.id) ? (
                        <CheckCircleIcon className="h-6 w-6 text-green-500 mx-auto" />
                      ) : (
                        <XCircleIcon className="h-6 w-6 text-gray-300 mx-auto" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PackageComparisonTable;
```

## 6. Integrasi dengan Sistem Lain

### 6.1 Integrasi dengan Sistem Manajemen Pengguna
- Saat upgrade/downgrade, system harus:
  - Mengupdate peran dan izin pengguna sesuai fitur yang tersedia
  - Mengelola batasan jumlah pengguna yang diizinkan
  - Mengirim notifikasi ke pengguna tentang perubahan akses

### 6.2 Integrasi dengan Sistem Penagihan
- Invoice untuk upgrade/downgrade dibuat melalui API Billing
- Data perubahan paket dicatat di Finance module untuk analisis revenue
- Perubahan paket mempengaruhi recurring billing di masa mendatang

### 6.3 Integrasi dengan Sistem Analitik dan Pelaporan
- Perubahan paket dicatat untuk analisis trend upgrade/downgrade
- Data penggunaan fitur membantu decision making untuk perubahan paket
- Dashboard khusus untuk tim sales menunjukkan:
  - Distribusi pelanggan di setiap paket
  - Trend upgrade/downgrade per periode
  - Fitur yang paling memicu upgrade

## 7. Best Practices untuk Manajemen Paket Langganan

### 7.1 Pricing Strategy
- Review harga setiap 6 bulan berdasarkan:
  - Data penggunaan fitur
  - Feedback pelanggan
  - Analisis kompetitor
  - Biaya operasional
- Penerapan strategi grandfathering untuk perubahan harga:
  - Pelanggan yang sudah ada tetap mendapatkan harga lama selama 1 tahun
  - Kenaikan harga diumumkan minimal 3 bulan sebelum efektif

### 7.2 Feature Management
- Pendekatan modular untuk penambahan fitur baru:
  - Feature flagging untuk fitur yang masih dalam beta
  - A/B testing untuk fitur premium
  - Deployment bertahap untuk fitur kompleks
- Dokumentasi lengkap untuk setiap fitur, mencakup:
  - User guide dengan screenshot dan video tutorial
  - Comparison matrix dengan solusi lain
  - ROI calculator untuk fitur berbayar

### 7.3 Migrasi dan Pengelolaan Perubahan
- Checklist untuk implementasi perubahan paket:
  - Assessment dampak ke pelanggan yang ada
  - Komunikasi proaktif sebelum perubahan
  - Pengelolaan exception untuk kasus khusus
  - Monitoring sistem pasca perubahan
- Timeline communication plan:
  - H-90: Internal announcement ke tim sales/support
  - H-60: Soft announcement ke pelanggan terpilih
  - H-30: Official announcement ke semua pelanggan
  - H-7: Reminder perubahan akan berlaku
  - H+1: Follow-up pasca implementasi
