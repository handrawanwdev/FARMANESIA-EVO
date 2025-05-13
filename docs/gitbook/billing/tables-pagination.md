# Komponen Tabel dan Pagination dalam Modul Billing

## 1. Komponen Pagination

Komponen Pagination digunakan di seluruh modul Billing untuk navigasi halaman pada tabel data. Komponen ini menerapkan skema warna merah-oranye yang konsisten dengan UI lainnya dalam aplikasi FARMANESIA-EVO.

### 1.1 Struktur Komponen

```tsx
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  // Logic untuk menentukan halaman yang ditampilkan
  // ...
  
  return (
    <div className="flex justify-center mt-4 space-x-2">
      {/* Tombol Previous */}
      <button
        onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`px-3 py-1 rounded-md ${
          currentPage === 1
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-white text-red-600 border border-red-200 hover:bg-red-50'
        }`}
      >
        &laquo; Prev
      </button>
      
      {/* Tombol Nomor Halaman */}
      {pageNumbers.map((pageNumber) => (
        <button
          key={pageNumber}
          onClick={() => onPageChange(pageNumber)}
          className={`px-3 py-1 rounded-md ${
            currentPage === pageNumber
              ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-red-50 hover:text-red-600'
          }`}
        >
          {pageNumber}
        </button>
      ))}
      
      {/* Tombol Next */}
      <button
        onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`px-3 py-1 rounded-md ${
          currentPage === totalPages
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-white text-red-600 border border-red-200 hover:bg-red-50'
        }`}
      >
        Next &raquo;
      </button>
    </div>
  );
};
```

### 1.2 Styling Utama

Komponen ini menerapkan skema warna merah-oranye konsisten:

- **Tombol halaman aktif**: Gradient merah-oranye dengan kelas `bg-gradient-to-r from-red-600 to-orange-500` dan teks putih
- **Tombol halaman non-aktif**: Background putih dengan border abu-abu dan hover effect menggunakan `hover:bg-red-50 hover:text-red-600`
- **Tombol Previous/Next**: Styling merah untuk keadaan aktif, dan abu-abu untuk keadaan disabled

### 1.3 Penggunaan

```tsx
<Pagination 
  currentPage={currentPage} 
  totalPages={Math.ceil(totalItems / itemsPerPage)} 
  onPageChange={(page) => {
    setCurrentPage(page);
    // Panggil API untuk memuat data halaman baru
    fetchDataForPage(page);
  }} 
/>
```

## 2. Komponen FreeTrialsTable

FreeTrialsTable adalah komponen khusus untuk menampilkan daftar partner yang sedang dalam masa trial. Komponen ini menerapkan desain yang konsisten dan mendukung beberapa fitur interaktif.

### 2.1 Interface dan Props

```tsx
interface FreeTrialPharmacy {
  id: string;
  partnerId: string;
  partnerName: string;
  planType: string;
  startDate: Date;
  endDate: Date;
  daysLeft: number;
  status: string;
}

interface FreeTrialsTableProps {
  freeTrials: FreeTrialPharmacy[];
  loading: boolean;
  onConvertTrial: (id: string) => void;
  onExtendTrial: (id: string) => void;
  onViewDetails: (id: string) => void;
}
```

### 2.2 Struktur Komponen

```tsx
const FreeTrialsTable: React.FC<FreeTrialsTableProps> = ({
  freeTrials,
  loading,
  onConvertTrial,
  onExtendTrial,
  onViewDetails
}) => {
  // Tampilkan loading state jika data sedang dimuat
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  // Tampilkan pesan jika tidak ada data
  if (freeTrials.length === 0) {
    return (
      <div className="text-center py-10 bg-white">
        <FaStore className="mx-auto h-10 w-10 text-gray-300 mb-2" />
        <p className="text-gray-500">Tidak ada apotek dalam masa uji coba</p>
        <p className="text-sm text-gray-400 mt-1">Coba sesuaikan filter pencarian Anda</p>
      </div>
    );
  }

  // Tampilkan tabel dengan data
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Apotek
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Paket
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Mulai
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Berakhir
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Sisa Hari
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {freeTrials.map((trial) => (
            <tr key={trial.id} className="hover:bg-red-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{trial.partnerName}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                  {trial.planType}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-500">
                  {new Date(trial.startDate).toLocaleDateString('id-ID')}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-500">
                  {new Date(trial.endDate).toLocaleDateString('id-ID')}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className={`text-sm font-semibold ${
                  trial.daysLeft <= 3 
                    ? 'text-red-600' 
                    : trial.daysLeft <= 7 
                      ? 'text-yellow-600' 
                      : 'text-gray-900'
                }`}>
                  {trial.daysLeft} hari
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge status={trial.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex justify-end space-x-2">
                  <button
                    onClick={() => onViewDetails(trial.id)}
                    className="text-gray-600 hover:text-gray-900"
                    title="View Details"
                  >
                    <FaEye className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onConvertTrial(trial.id)}
                    className="text-red-600 hover:text-red-800"
                    title="Convert to Paid"
                  >
                    Convert
                  </button>
                  <button
                    onClick={() => onExtendTrial(trial.id)}
                    className="text-blue-600 hover:text-blue-800"
                    title="Extend Trial Period"
                  >
                    Extend
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

### 2.3 Loading State dan Empty State

Komponen ini menangani beberapa state penting:

- **Loading State**: Menampilkan spinner animasi dengan border merah saat data sedang dimuat
- **Empty State**: Menampilkan pesan informatif dan icon jika tidak ada data yang tersedia

### 2.4 User Interactions

Komponen ini memiliki tiga aksi utama:
- **View Details**: Untuk melihat detail lengkap trial
- **Convert Trial**: Untuk mengkonversi trial menjadi langganan berbayar
- **Extend Trial**: Untuk memperpanjang masa trial

### 2.5 Styling dan Warna

Komponen ini menerapkan skema warna konsisten:
- **Hover state baris**: `hover:bg-red-50` untuk memberikan efek hover yang konsisten
- **Badge status**: Menggunakan StatusBadge component yang mendukung berbagai status
- **Highlight sisa hari**: Warna teks yang berbeda berdasarkan urgency (merah untuk ≤ 3 hari, kuning untuk ≤ 7 hari)

## 3. Integrasi dengan State dan Data Flow

### 3.1 Penerapan Data Mock First

Kedua komponen di atas terintegrasi dengan pendekatan "Data Mock First":

```tsx
// pages/partner-admin/billing/free-trials.tsx
import { useState, useEffect } from 'react';
import FreeTrialsTable from '../components/FreeTrialsTable';
import Pagination from '../components/Pagination';
import { mockFreeTrials } from '../data/mock-data';

const FreeTrialsPage: React.FC = () => {
  // State untuk menyimpan data dan status loading
  const [freeTrials, setFreeTrials] = useState(mockFreeTrials);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // State pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;
  
  // Fetch data dari API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Inisialisasi dengan mock data
        setFreeTrials(mockFreeTrials.slice(0, itemsPerPage));
        setTotalPages(Math.ceil(mockFreeTrials.length / itemsPerPage));
        
        // Fetch data dari API
        const response = await fetch(`/api/billing/free-trials?page=${currentPage}&limit=${itemsPerPage}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch free trial data');
        }
        
        const data = await response.json();
        
        // Update state dengan data dari API
        setFreeTrials(data.freeTrials);
        setTotalPages(data.pagination.totalPages);
      } catch (error) {
        console.error('Error fetching free trials:', error);
        setError('Unable to load free trials data. Using mock data instead.');
        // Mock data tetap digunakan jika API gagal
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [currentPage]);
  
  // Handler untuk aksi tabel
  const handleViewDetails = (id: string) => {
    // Implementasi view details
  };
  
  const handleConvertTrial = (id: string) => {
    // Implementasi convert trial
  };
  
  const handleExtendTrial = (id: string) => {
    // Implementasi extend trial
  };
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-red-100 p-4 mb-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Free Trials Management</h2>
      
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4">
          {error}
        </div>
      )}
      
      <FreeTrialsTable
        freeTrials={freeTrials}
        loading={loading}
        onViewDetails={handleViewDetails}
        onConvertTrial={handleConvertTrial}
        onExtendTrial={handleExtendTrial}
      />
      
      {!loading && freeTrials.length > 0 && (
        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
};

export default FreeTrialsPage;
```

### 3.2 Mock Data Structure

```tsx
// pages/partner-admin/billing/data/mock-data.ts
export const mockFreeTrials = [
  {
    id: "ft-202504-1001",
    partnerId: "7e3f1d9c-4b2a-5c8e-9f7d-6e5d4c3b2a1f",
    partnerName: "Apotek Cepat Sehat",
    planType: "Professional",
    startDate: new Date("2025-04-01"),
    endDate: new Date("2025-05-01"),
    daysLeft: 12,
    status: "active"
  },
  {
    id: "ft-202504-1002",
    partnerId: "8a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p",
    partnerName: "Apotek Bunda Farma",
    planType: "Basic",
    startDate: new Date("2025-04-10"),
    endDate: new Date("2025-05-10"),
    daysLeft: 22,
    status: "active"
  },
  {
    id: "ft-202504-1003",
    partnerId: "2a3b4c5d-6e7f-8g9h-0i1j-2k3l4m5n6o7p",
    partnerName: "Apotek Mulia Jaya",
    planType: "Professional",
    startDate: new Date("2025-03-20"),
    endDate: new Date("2025-04-20"),
    daysLeft: 2,
    status: "expiring"
  },
  // Additional mock data
];
```

## 4. Integrasi dengan Subscription Features

Dengan adanya migrasi untuk subscription features, tabel Free Trials perlu terintegrasi dengan fitur-fitur subscription:

### 4.1 Subscription Features Model

```javascript
// Migrasi subscription features
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('SubscriptionFeatures', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      subscriptionPackageId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'SubscriptionPackages',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      featureName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      featureDescription: {
        type: Sequelize.TEXT
      },
      isEnabled: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      limitValue: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Numeric limit if applicable, null for unlimited or not applicable'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('SubscriptionFeatures');
  }
};
```

### 4.2 Integrasi dengan Detail Trial View

Ketika user mengklik "View Details" pada free trial, fitur-fitur paket subscription juga ditampilkan:

```tsx
// pages/partner-admin/billing/components/TrialDetails.tsx
import React, { useState, useEffect } from 'react';

interface FeatureItem {
  featureName: string;
  featureDescription: string;
  isEnabled: boolean;
  limitValue: number | null;
}

interface TrialDetailsProps {
  trialId: string;
  onClose: () => void;
}

const TrialDetails: React.FC<TrialDetailsProps> = ({ trialId, onClose }) => {
  const [trial, setTrial] = useState<any>(null);
  const [features, setFeatures] = useState<FeatureItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchTrialDetails = async () => {
      try {
        // Fetch trial details
        const trialResponse = await fetch(`/api/billing/free-trials/${trialId}`);
        const trialData = await trialResponse.json();
        
        // Fetch features for the trial's subscription package
        const featuresResponse = await fetch(`/api/billing/subscription-packages/${trialData.subscriptionPackageId}/features`);
        const featuresData = await featuresResponse.json();
        
        setTrial(trialData);
        setFeatures(featuresData.features);
      } catch (error) {
        console.error('Error fetching trial details:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTrialDetails();
  }, [trialId]);
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        {trial?.partnerName} - Free Trial Details
      </h2>
      
      {/* Basic trial information */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <p className="text-sm text-gray-500">Partner</p>
          <p className="font-medium">{trial?.partnerName}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Plan</p>
          <p className="font-medium">{trial?.planType}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Start Date</p>
          <p className="font-medium">{new Date(trial?.startDate).toLocaleDateString('id-ID')}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">End Date</p>
          <p className="font-medium">{new Date(trial?.endDate).toLocaleDateString('id-ID')}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Days Left</p>
          <p className={`font-medium ${
            trial?.daysLeft <= 3 ? 'text-red-600' : trial?.daysLeft <= 7 ? 'text-yellow-600' : 'text-gray-900'
          }`}>
            {trial?.daysLeft} days
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Status</p>
          <p className="font-medium">{trial?.status}</p>
        </div>
      </div>
      
      {/* Features included in the trial */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Included Features</h3>
        <div className="bg-gray-50 p-4 rounded-md">
          {features.length > 0 ? (
            <div className="space-y-4">
              {features.map((feature) => (
                <div key={feature.featureName} className="flex items-start">
                  <div className={`flex-shrink-0 h-5 w-5 rounded-full ${
                    feature.isEnabled ? 'bg-gradient-to-r from-red-600 to-orange-500' : 'bg-gray-300'
                  } flex items-center justify-center mr-3 mt-0.5`}>
                    {feature.isEnabled && (
                      <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{feature.featureName}</p>
                    <p className="text-sm text-gray-500">{feature.featureDescription}</p>
                    {feature.limitValue !== null && (
                      <p className="text-xs text-gray-600 mt-1">
                        Limit: {feature.limitValue}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No feature information available</p>
          )}
        </div>
      </div>
      
      {/* Action buttons */}
      <div className="flex justify-end space-x-3">
        <button 
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          Close
        </button>
        <button 
          className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md hover:from-red-700 hover:to-orange-600"
        >
          Convert to Paid
        </button>
      </div>
    </div>
  );
};

export default TrialDetails;
```

## 5. Best Practices and Guidelines

### 5.1 Konsistensi Visual

- Selalu gunakan skema warna merah-oranye (`from-red-600 to-orange-500`) untuk elemen utama dan highlight
- Container selalu menggunakan `border-red-100` untuk konsistensi dengan modul lain
- Status dan indikator waktu menggunakan warna yang intuitif (merah untuk urgent, kuning untuk warning)

### 5.2 Data Handling

- Selalu terapkan pendekatan "Data Mock First" untuk semua komponen
- Sediakan UI yang informatif untuk loading state dan empty state
- Tangani error dengan fallback ke mock data untuk memastikan UI tidak pernah blank

### 5.3 Responsive Design

- Tabel harus responsive dengan `overflow-x-auto` untuk handling perangkat mobile
- Pertimbangkan kolom mana yang dapat disembunyikan pada tampilan mobile (gunakan `hidden md:table-cell`)
- Pastikan hover effects berfungsi dengan baik pada perangkat touch

### 5.4 Performance

- Implementasikan pagination untuk data yang banyak
- Gunakan useMemo untuk menghitung pageNumbers pada Pagination component
- Pertimbangkan implementasi infinite scroll untuk mobile view sebagai alternatif pagination tradisional
