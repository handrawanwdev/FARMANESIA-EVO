# Integrasi UI Modul Billing dengan Sistem FARMANESIA-EVO

## 1. Skema Warna dan Desain Konsisten

### 1.1 Palet Warna
Modul Billing harus mengikuti standar skema warna merah-oranye yang konsisten di seluruh aplikasi FARMANESIA-EVO:

| Elemen UI | Kelas Tailwind | Contoh Penggunaan |
|-----------|----------------|-------------------|
| Gradient Primary | `bg-gradient-to-r from-red-600 to-orange-500` | Header, tombol utama, highlight elemen aktif |
| Text Accent | `text-red-600` | Link, teks yang perlu emphasis |
| Border Container | `border-red-100` | Card container, input field focus |
| Hover State | `hover:bg-red-50` | Item yang dapat diklik |
| Subtle Background | `bg-red-50` | Background item yang disorot |

### 1.2 Container Style
Semua komponen dalam modul Billing harus dibungkus dalam container dengan format berikut:

```html
<div class="bg-white rounded-lg shadow-sm border border-red-100 p-4 mb-4">
  <h2 class="text-lg font-semibold text-gray-800 mb-3">Judul Container</h2>
  <!-- Konten komponen -->
</div>
```

### 1.3 Konsistensi dengan Modul Lain
Perhatikan kesamaan desain dengan:
- Modul Inventory: Container card dengan `border-red-100`
- Modul Finance: Gradient merah-oranye untuk header dan tombol
- Modul POS: Skema warna yang sama (from-red-500 to-orange-400)
- Admin Dashboard: Elemen UI dengan highlight merah-oranye

## 2. Navigasi Horizontal

### 2.1 Struktur Navigasi Tab
Navigasi modul Billing menggunakan komponen tab horizontal yang konsisten:

```jsx
<div className="border-b border-gray-200 mb-6">
  <nav className="-mb-px flex space-x-8">
    <button
      onClick={() => setActiveTab('invoices')}
      className={`pb-4 px-1 border-b-2 font-medium text-sm ${
        activeTab === 'invoices'
          ? 'border-gradient-to-r from-red-600 to-orange-500 text-red-600'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
      }`}
    >
      Invoices
    </button>
    
    <button
      onClick={() => setActiveTab('free-trials')}
      className={`pb-4 px-1 border-b-2 font-medium text-sm ${
        activeTab === 'free-trials'
          ? 'border-gradient-to-r from-red-600 to-orange-500 text-red-600'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
      }`}
    >
      Free Trials
    </button>
    
    <button
      onClick={() => setActiveTab('subscription-plans')}
      className={`pb-4 px-1 border-b-2 font-medium text-sm ${
        activeTab === 'subscription-plans'
          ? 'border-gradient-to-r from-red-600 to-orange-500 text-red-600'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
      }`}
    >
      Subscription Plans
    </button>
  </nav>
</div>
```

### 2.2 Integrasi dengan Layout Utama
Modul Billing diintegrasikan ke dalam layout utama aplikasi:

1. **Super Admin (ADMIN)**: Tersedia di `/admins/dashboard/billing`
2. **Manager (MANAGER)**: Tersedia di `/admin/dashboard/billing` dengan izin akses terbatas
3. **Partner Admin**: Tersedia di `/partner-admin/billing` untuk akses pengelolaan langganan

## 3. Strategi "Data Mock First"

### 3.1 Implementasi Data Fallback
Setiap komponen harus menerapkan strategi "Data Mock First" untuk memastikan UI tidak pernah blank:

```jsx
// Contoh menggunakan React Hooks
const BillingStats = () => {
  // Inisialisasi dengan mock data
  const [stats, setStats] = useState({
    totalPaid: 2985000,
    countPaid: 12,
    totalPending: 747000,
    countPending: 5,
    totalOverdue: 449000,
    countOverdue: 3,
    activeTrials: 8
  });
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/billing/stats');
        
        if (!response.ok) {
          throw new Error('Failed to fetch billing stats');
        }
        
        const data = await response.json();
        setStats(data); // Ganti mock data dengan data sebenarnya
      } catch (error) {
        console.error('Error fetching billing stats:', error);
        setError('Failed to load statistics. Using fallback data.');
        // Tetap menggunakan mock data yang sudah diset awal
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchStats();
  }, []);
  
  // Render dengan data yang tersedia (mock atau real)
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Render stats cards */}
    </div>
  );
};
```

### 3.2 Mock Data Structure
Struktur mock data harus sama persis dengan format response API:

```javascript
// /pages/partner-admin/billing/data.ts
export const mockBillingStats = {
  totalPaid: 2985000,
  countPaid: 12,
  totalPending: 747000,
  countPending: 5,
  totalOverdue: 449000,
  countOverdue: 3,
  activeTrials: 8
};

export const mockInvoices = [
  {
    id: "INV-202504-1001",
    partnerId: "5f9d7a3b-8c14-42b5-9de3-832a35c5b814",
    partnerName: "Apotek Sehat Sentosa",
    subscriptionPackage: "Basic",
    amount: 149000,
    status: "paid",
    issueDate: "2025-04-01",
    dueDate: "2025-04-15",
    paidDate: "2025-04-10",
    paymentMethod: "bank_transfer",
    period: "1 Bulan",
    createdAt: "2025-04-01T00:00:00.000Z",
    updatedAt: "2025-04-10T00:00:00.000Z"
  },
  // ... more mock invoices
];

export const mockFreeTrials = [
  {
    id: "ft-202504-1001",
    partnerId: "7e3f1d9c-4b2a-5c8e-9f7d-6e5d4c3b2a1f",
    partnerName: "Apotek Cepat Sehat",
    planType: "Professional",
    startDate: "2025-04-01",
    endDate: "2025-05-01",
    daysLeft: 12,
    status: "active"
  },
  // ... more mock free trials
];
```

## 4. Error Handling & Loading States

### 4.1 Loading States dengan Skema Warna
Loading states harus konsisten dengan skema warna:

```jsx
// Contoh loading state untuk card
{isLoading ? (
  <div className="animate-pulse">
    <div className="h-4 bg-red-100 rounded w-1/3 mb-2"></div>
    <div className="h-8 bg-red-100 rounded w-2/3 mb-2"></div>
    <div className="h-4 bg-red-100 rounded w-1/2"></div>
  </div>
) : (
  // Konten sebenarnya
)}
```

### 4.2 Error Handling
Tampilan error harus informatif dan memberikan opsi retry:

```jsx
{error ? (
  <div className="bg-white rounded-lg shadow-sm border border-red-100 p-4">
    <div className="flex items-center">
      <ExclamationCircleIcon className="h-5 w-5 text-red-600 mr-2" />
      <span className="text-red-600 font-medium">Error loading data</span>
    </div>
    <p className="text-sm text-gray-600 mt-1">{error}</p>
    <button 
      onClick={fetchData} 
      className="mt-2 px-3 py-1 text-sm text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md"
    >
      Try Again
    </button>
  </div>
) : (
  // Konten sebenarnya
)}
```

## 5. Integrasi dengan Role-Based Access Control

### 5.1 Akses Berdasarkan Role
Akses ke fitur-fitur modul Billing diatur berdasarkan role:

| Role | Path | Permission |
|------|------|------------|
| ADMIN | /admins/dashboard/billing | Full access to all features |
| FINANCE_MANAGER | /admin/dashboard/billing | Full access to invoices and payments, read-only for plans |
| SALES_MANAGER | /admin/dashboard/billing | Full access to free trials and plans, read-only for invoices |
| PARTNER_ADMIN | /partner-admin/billing | View own invoices, make payments, manage subscription |

### 5.2 Implementasi UI untuk Role Berbeda

```jsx
// Contoh conditional rendering berdasarkan role
const BillingActions = ({ invoice, userRole }) => {
  return (
    <div className="flex space-x-2">
      {/* View detail akses untuk semua role */}
      <button className="px-3 py-1 text-sm text-red-600 border border-red-200 rounded-md hover:bg-red-50">
        View Details
      </button>
      
      {/* Payment recording hanya untuk ADMIN dan FINANCE_MANAGER */}
      {(userRole === 'ADMIN' || userRole === 'FINANCE_MANAGER') && (
        <button className="px-3 py-1 text-sm text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md">
          Record Payment
        </button>
      )}
      
      {/* Cancel access hanya untuk ADMIN */}
      {userRole === 'ADMIN' && (
        <button className="px-3 py-1 text-sm text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50">
          Cancel Invoice
        </button>
      )}
    </div>
  );
};
```

## 6. Integrasi dengan Modul Finance

### 6.1 Shared Components
Komponen yang digunakan bersama antara modul Billing dan Finance:

1. **CurrencyFormatter**
```jsx
// components/shared/CurrencyFormatter.tsx
const CurrencyFormatter = ({ amount, currency = 'IDR' }) => {
  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
  }).format(amount);
  
  return <span>{formatted}</span>;
};

export default CurrencyFormatter;
```

2. **StatusBadge**
```jsx
// components/shared/StatusBadge.tsx
import { CheckCircleIcon, ClockIcon, ExclamationCircleIcon, XCircleIcon } from '@heroicons/react/solid';

const StatusBadge = ({ status, type = 'default' }) => {
  const getConfig = () => {
    switch (status) {
      case 'paid':
      case 'completed':
      case 'active':
        return {
          bg: 'bg-green-100',
          text: 'text-green-800',
          icon: <CheckCircleIcon className="h-4 w-4 text-green-500" />
        };
      case 'pending':
      case 'processing':
      case 'expiring':
        return {
          bg: 'bg-yellow-100',
          text: 'text-yellow-800',
          icon: <ClockIcon className="h-4 w-4 text-yellow-500" />
        };
      case 'overdue':
      case 'failed':
        return {
          bg: 'bg-red-100',
          text: 'text-red-800',
          icon: <ExclamationCircleIcon className="h-4 w-4 text-red-600" />
        };
      case 'canceled':
      case 'expired':
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-800',
          icon: <XCircleIcon className="h-4 w-4 text-gray-500" />
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-800',
          icon: null
        };
    }
  };
  
  const config = getConfig();
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {config.icon && <span className="mr-1">{config.icon}</span>}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export default StatusBadge;
```

### 6.2 Link Integration dengan Finance Dashboard
Finance Dashboard menampilkan data subscription revenue yang terintegrasi dengan modul Billing:

```jsx
// pages/admin/dashboard/finance/index.tsx
// ...existing imports

import { getRevenueBySource } from '@/lib/financeUtils';

const FinanceDashboard = () => {
  // ... existing code
  
  return (
    <div>
      {/* ... other finance components */}
      
      <div className="bg-white rounded-lg shadow-sm border border-red-100 p-4 mb-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Revenue by Source</h2>
        <div className="flex items-center justify-between mb-4">
          <div>
            <PieChart data={revenueBySource} />
          </div>
          <div className="space-y-2">
            {revenueBySource.map(item => (
              <div key={item.source} className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2`} style={{ backgroundColor: item.color }}></div>
                <div className="flex justify-between w-full">
                  <span className="text-sm text-gray-600">{item.source}</span>
                  <span className="text-sm font-medium">
                    <CurrencyFormatter amount={item.value} />
                    {' '}
                    <span className="text-xs text-gray-500">
                      ({(item.percentage * 100).toFixed(1)}%)
                    </span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Link to Billing Module */}
        <div className="flex justify-end">
          <Link href="/admin/dashboard/billing">
            <a className="inline-flex items-center text-sm text-red-600 hover:text-red-800">
              View Subscription Details
              <ArrowRightIcon className="ml-1 h-4 w-4" />
            </a>
          </Link>
        </div>
      </div>
      
      {/* ... other finance components */}
    </div>
  );
};

export default FinanceDashboard;
```

## 7. Responsive Design

### 7.1 Mobile-Friendly Tables
Tabel untuk invoice dan free trials dibuat responsive:

```jsx
// Contoh table yang responsive
<div className="overflow-x-auto -mx-4 sm:-mx-6 lg:-mx-8">
  <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
    <div className="overflow-hidden border border-gray-200 rounded-lg">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Invoice #
            </th>
            <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Partner
            </th>
            {/* Kolom yang akan disembunyikan di mobile */}
            <th scope="col" className="hidden md:table-cell px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Package
            </th>
            <th scope="col" className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Amount
            </th>
            <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            {/* Kolom yang akan disembunyikan di mobile */}
            <th scope="col" className="hidden md:table-cell px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Due Date
            </th>
            <th scope="col" className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {invoices.map(invoice => (
            <tr key={invoice.id} className="hover:bg-red-50">
              <td className="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {invoice.invoiceNumber}
              </td>
              <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                {invoice.partnerName}
              </td>
              {/* Kolom yang akan disembunyikan di mobile */}
              <td className="hidden md:table-cell px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                {invoice.subscriptionPackage}
              </td>
              <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                <CurrencyFormatter amount={invoice.amount} />
              </td>
              <td className="px-3 py-4 whitespace-nowrap text-sm">
                <StatusBadge status={invoice.status} />
              </td>
              {/* Kolom yang akan disembunyikan di mobile */}
              <td className="hidden md:table-cell px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatDate(invoice.dueDate)}
              </td>
              <td className="px-3 py-4 whitespace-nowrap text-sm text-right">
                <BillingActions invoice={invoice} userRole={userRole} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
</div>
```

### 7.2 Responsive Card Layout untuk Stats
Card stats pada dashboard menggunakan grid responsive:

```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
  <div className="bg-white rounded-lg shadow-sm border border-red-100 p-4">
    <h3 className="text-sm font-medium text-gray-500">Total Paid</h3>
    <p className="text-2xl font-bold text-gray-800">
      <CurrencyFormatter amount={stats.totalPaid} />
    </p>
    <p className="text-sm text-gray-600">{stats.countPaid} invoices</p>
  </div>
  
  {/* Additional stat cards */}
</div>
```

## 8. Integrasi dengan Netlify Deployment

### 8.1 Environment Variables
Modul Billing menggunakan environment variables yang dikonfigurasi di Netlify:

```
# Billing Module Environment Variables
PAYMENT_GATEWAY_API_KEY=your-payment-gateway-key
PAYMENT_GATEWAY_SECRET=your-payment-gateway-secret
NOTIFICATION_API_KEY=your-notification-service-key
```

### 8.2 Konfigurasi Build untuk Netlify
File `netlify.toml` dikonfigurasi untuk mendukung modul Billing:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "16.13.1"
  
[[plugins]]
  package = "@netlify/plugin-nextjs"

[[redirects]]
  from = "/api/billing/*"
  to = "/.netlify/functions/api/:splat"
  status = 200
```

## 9. Testing dan Integrasi

### 9.1 Component Testing
Contoh testing untuk komponen Billing:

```jsx
// __tests__/components/billing/StatusBadge.test.jsx
import { render, screen } from '@testing-library/react';
import StatusBadge from '@/components/shared/StatusBadge';

describe('StatusBadge Component', () => {
  test('renders paid status with green styling', () => {
    render(<StatusBadge status="paid" />);
    
    const badge = screen.getByText('Paid');
    expect(badge).toBeInTheDocument();
    expect(badge.parentElement).toHaveClass('bg-green-100');
    expect(badge.parentElement).toHaveClass('text-green-800');
  });
  
  test('renders pending status with yellow styling', () => {
    render(<StatusBadge status="pending" />);
    
    const badge = screen.getByText('Pending');
    expect(badge).toBeInTheDocument();
    expect(badge.parentElement).toHaveClass('bg-yellow-100');
    expect(badge.parentElement).toHaveClass('text-yellow-800');
  });
  
  // Additional tests for other statuses
});
```

### 9.2 Visual Regression Testing dengan Storybook
Storybook setup untuk UI Components:

```jsx
// stories/billing/InvoiceCard.stories.jsx
import React from 'react';
import InvoiceCard from '@/components/billing/InvoiceCard';

export default {
  title: 'Billing/InvoiceCard',
  component: InvoiceCard,
  parameters: {
    layout: 'centered',
  },
};

const Template = (args) => <InvoiceCard {...args} />;

export const Paid = Template.bind({});
Paid.args = {
  invoice: {
    id: "INV-202504-1001",
    invoiceNumber: "INV-202504-1001",
    partnerName: "Apotek Sehat Sentosa",
    subscriptionPackage: "Basic",
    amount: 149000,
    status: "paid",
    issueDate: "2025-04-01",
    dueDate: "2025-04-15",
    paidDate: "2025-04-10",
  }
};

export const Pending = Template.bind({});
Pending.args = {
  invoice: {
    id: "INV-202504-1002",
    invoiceNumber: "INV-202504-1002", 
    partnerName: "Apotek Cepat Sehat",
    subscriptionPackage: "Professional",
    amount: 299000,
    status: "pending",
    issueDate: "2025-04-05",
    dueDate: "2025-04-19",
  }
};

export const Overdue = Template.bind({});
Overdue.args = {
  invoice: {
    id: "INV-202504-1003",
    invoiceNumber: "INV-202504-1003",
    partnerName: "Apotek Sejahtera",
    subscriptionPackage: "Enterprise",
    amount: 499000,
    status: "overdue",
    issueDate: "2025-03-15",
    dueDate: "2025-03-29",
  }
};
```

## 10. Pedoman Pemeliharaan UI Billing

### 10.1 Checklist Untuk Pengembangan Fitur Baru

✅ Konsisten dengan skema warna merah-oranye  
✅ Menggunakan container card dengan border-red-100  
✅ Implementasi strategi "Data Mock First"  
✅ Fallback ke mock data jika API gagal  
✅ Loading state yang informatif  
✅ Error handling yang elegant  
✅ Responsive di semua ukuran layar  
✅ Akses terkontrol berdasarkan role  
✅ Integrasi dengan module terkait (Finance, Admin)
