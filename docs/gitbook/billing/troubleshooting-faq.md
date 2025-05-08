# Troubleshooting FAQ Modul Billing

## 1. Masalah Payment Gateway

### Q: Gateway timeout saat mencoba melakukan pembayaran

**Masalah**: Timeout terjadi saat menghubungi Midtrans API.

**Solusi**:
1. Periksa status Midtrans di [https://status.midtrans.com](https://status.midtrans.com)
2. Tingkatkan timeout pada HTTP client:
```javascript
// Tingkatkan timeout ke 15 detik
const timeout = 15000;
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), timeout);

try {
  const response = await fetch(midtransUrl, {
    method: 'POST', 
    headers,
    body,
    signal: controller.signal
  });
  // proses response
} catch (error) {
  if (error.name === 'AbortError') {
    // Handle timeout
    console.error('Midtrans API timeout');
  }
} finally {
  clearTimeout(timeoutId);
}
```

3. Implementasikan mekanisme retry dengan backoff eksponensial:
```javascript
async function fetchWithRetry(url, options, retries = 3, backoff = 300) {
  try {
    return await fetch(url, options);
  } catch (err) {
    if (retries <= 1) throw err;
    await new Promise(resolve => setTimeout(resolve, backoff));
    return fetchWithRetry(url, options, retries - 1, backoff * 2);
  }
}
```

### Q: Status pembayaran di dashboard tidak sinkron dengan Midtrans

**Masalah**: Status pembayaran di dashboard berbeda dengan status di Midtrans.

**Solusi**:
1. Periksa konfigurasi webhook Midtrans di file `.env`:
```
MIDTRANS_WEBHOOK_URL=https://farmanesia-evo.com/api/billing/payment/notification
```

2. Verifikasi endpoint webhook menerima notifikasi dengan log debugging:
```javascript
// pages/api/billing/payment/notification.js
console.log('Webhook received:', JSON.stringify(req.body));
```

3. Buat endpoint manual untuk sinkronisasi:
```javascript
// pages/api/billing/payment/sync/[transactionId].js
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import createMidtransClient from "@/lib/midtrans";
import { Invoice } from "@/server/sequelize/models";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session || !session.user.roles.includes('ADMIN')) {
    return res.status(403).json({ error: "Not authorized" });
  }
  
  const { transactionId } = req.query;
  
  try {
    // Get invoice
    const invoice = await Invoice.findOne({
      where: { externalTransactionId: transactionId }
    });
    
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }
    
    // Get transaction status from Midtrans
    const midtransClient = createMidtransClient();
    const transaction = await midtransClient.transaction.status(transactionId);
    
    // Update invoice status
    if (transaction.transaction_status === 'settlement' || 
        transaction.transaction_status === 'capture') {
      await invoice.update({
        status: 'paid',
        paidDate: new Date()
      });
    }
    
    return res.status(200).json({
      success: true,
      midtransStatus: transaction.transaction_status,
      invoiceStatus: invoice.status
    });
  } catch (error) {
    console.error('Error syncing payment status:', error);
    return res.status(500).json({ error: "Failed to sync payment status" });
  }
}
```

## 2. Masalah Invoice

### Q: Invoice baru gagal dibuat

**Masalah**: Proses pembuatan invoice baru gagal dengan error 500.

**Solusi**:
1. Periksa log server untuk detail error:
```bash
grep -r "Failed to create invoice" /var/log/farmanesia-evo-api.log
```

2. Validasi data input dengan Zod schema:
```javascript
import { z } from 'zod';

const invoiceSchema = z.object({
  partnerId: z.string().uuid(),
  subscriptionPackageId: z.string().uuid(),
  amount: z.number().positive(),
  period: z.enum(['1 Bulan', '1 Tahun'])
});

// Validasi input
try {
  const validatedData = invoiceSchema.parse(req.body);
  // Buat invoice dengan data tervalidasi
} catch (error) {
  console.error('Validation error:', error);
  return res.status(400).json({ error: error.errors });
}
```

3. Periksa foreign key constraints dengan menambahkan cek partner dan paket:
```javascript
const partner = await Partner.findByPk(partnerId);
if (!partner) {
  return res.status(404).json({ error: "Partner not found" });
}

const subscriptionPackage = await SubscriptionPackage.findByPk(subscriptionPackageId);
if (!subscriptionPackage) {
  return res.status(404).json({ error: "Subscription package not found" });
}
```

### Q: Duplicate invoice number

**Masalah**: Terjadi duplikasi invoice number.

**Solusi**:
1. Modifikasi generator invoice number untuk mencegah duplikasi:
```javascript
async function generateUniqueInvoiceNumber() {
  const today = new Date();
  const datePrefix = `INV-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
  
  // Loop until we find a unique number
  let isUnique = false;
  let invoiceNumber;
  
  while (!isUnique) {
    const random = Math.floor(1000 + Math.random() * 9000);
    invoiceNumber = `${datePrefix}-${random}`;
    
    // Check if this number already exists
    const existingInvoice = await Invoice.findOne({
      where: { invoiceNumber }
    });
    
    isUnique = !existingInvoice;
  }
  
  return invoiceNumber;
}
```

2. Tambahkan indeks unik di database:
```javascript
// Di file migrasi
await queryInterface.addConstraint('Invoices', {
  fields: ['invoiceNumber'],
  type: 'unique',
  name: 'unique_invoice_number'
});
```

## 3. Masalah Subscription

### Q: Subscription tidak diperbarui setelah invoice dibayar

**Masalah**: Status subscription tidak berubah menjadi active setelah invoice dibayar.

**Solusi**:
1. Pastikan semua operasi database dalam satu transaction:
```javascript
const transaction = await sequelize.transaction();

try {
  // Update invoice status
  await invoice.update({
    status: 'paid',
    paidDate: new Date()
  }, { transaction });
  
  // Update subscription
  await subscription.update({
    status: 'active',
    endDate: newEndDate
  }, { transaction });
  
  await transaction.commit();
} catch (error) {
  await transaction.rollback();
  throw error;
}
```

2. Buat job scheduler untuk sync status subscription:
```javascript
// cron/sync-subscriptions.js
import cron from 'node-cron';
import { Invoice, PartnerSubscription } from '@/server/sequelize/models';

// Run every day at midnight
cron.schedule('0 0 * * *', async () => {
  try {
    console.log('Running subscription sync job');
    
    // Find paid invoices without active subscriptions
    const invoices = await Invoice.findAll({
      where: {
        status: 'paid',
        paidDate: { [Op.not]: null }
      },
      include: [{
        model: PartnerSubscription,
        as: 'subscription',
        required: false,
        where: {
          status: { [Op.not]: 'active' }
        }
      }]
    });
    
    for (const invoice of invoices) {
      // Update or create subscription
      // ...
    }
    
    console.log(`Synced ${invoices.length} subscriptions`);
  } catch (error) {
    console.error('Subscription sync error:', error);
  }
});
```

### Q: Partner melihat paket berbeda dari yang seharusnya

**Masalah**: Partner melihat fitur atau paket yang tidak sesuai dengan langganan.

**Solusi**:
1. Implementasikan caching yang benar:
```javascript
// hooks/useSubscription.js
import useSWR from 'swr';

export function useSubscription(partnerId) {
  const { data, error, mutate } = useSWR(
    `/api/partners/${partnerId}/subscription`,
    async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch subscription');
      return res.json();
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 60000 // 1 minute
    }
  );
  
  return {
    subscription: data?.subscription,
    features: data?.features,
    isLoading: !error && !data,
    isError: error,
    refreshSubscription: mutate
  };
}
```

2. Tambahkan debugging API:
```javascript
// pages/api/debug/subscriptions/[partnerId].js
export default async function handler(req, res) {
  const { partnerId } = req.query;
  
  // ONLY for debugging, disable in production
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: "Not available in production" });
  }
  
  try {
    const subscription = await PartnerSubscription.findOne({
      where: { partnerId },
      include: [
        { model: SubscriptionPackage, as: 'package' },
        { model: SubscriptionFeature, as: 'features' }
      ]
    });
    
    return res.status(200).json({ subscription });
  } catch (error) {
    console.error('Debug error:', error);
    return res.status(500).json({ error: error.message });
  }
}
```

## 4. Masalah Free Trial

### Q: Free trial tidak otomatis berakhir pada endDate

**Masalah**: Status free trial tidak berubah menjadi expired pada tanggal berakhir.

**Solusi**:
1. Implementasikan cron job harian:
```javascript
// cron/expire-trials.js
import cron from 'node-cron';
import { FreeTrial } from '@/server/sequelize/models';
import { Op } from 'sequelize';

// Run daily at 1 AM
cron.schedule('0 1 * * *', async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  try {
    // Find active trials with endDate before today
    const expiredTrials = await FreeTrial.findAll({
      where: {
        status: 'active',
        endDate: { [Op.lt]: today }
      }
    });
    
    // Update status to 'expired'
    for (const trial of expiredTrials) {
      await trial.update({ status: 'expired' });
      
      // Optional: Send notification
      await sendEmail({
        to: trial.partnerEmail,
        subject: 'Trial Anda telah berakhir',
        template: 'trial-expired',
        data: { partnerName: trial.partnerName }
      });
    }
    
    console.log(`Expired ${expiredTrials.length} trials`);
  } catch (error) {
    console.error('Error expiring trials:', error);
  }
});
```

2. Add middleware to check trial status on each request:
```javascript
// middleware/checkTrialStatus.js
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { FreeTrial } from "@/server/sequelize/models";

export default async function checkTrialStatus(req, res, next) {
  const session = await getServerSession(req, res, authOptions);
  
  if (session?.user?.partnerId) {
    const today = new Date();
    
    const trial = await FreeTrial.findOne({
      where: {
        partnerId: session.user.partnerId,
        status: 'active'
      }
    });
    
    if (trial && trial.endDate < today) {
      await trial.update({ status: 'expired' });
    }
  }
  
  next();
}
```

### Q: Konversi trial ke paid subscription gagal

**Masalah**: Konversi dari free trial ke paid subscription gagal.

**Solusi**:
1. Implementasikan atomic transaction:
```javascript
// api/billing/free-trials/convert.js
const transaction = await sequelize.transaction();

try {
  // 1. Update trial status
  await freeTrial.update({
    status: 'converted',
    convertedAt: new Date()
  }, { transaction });
  
  // 2. Create invoice
  const invoice = await Invoice.create({
    partnerId: freeTrial.partnerId,
    subscriptionPackageId: freeTrial.subscriptionPackageId,
    amount: subscriptionPackage.price,
    status: 'pending',
    // ...other fields
  }, { transaction });
  
  // 3. Create subscription (but still inactive until paid)
  await PartnerSubscription.create({
    partnerId: freeTrial.partnerId,
    subscriptionPackageId: freeTrial.subscriptionPackageId,
    status: 'pending_payment',
    // ...other fields
  }, { transaction });
  
  await transaction.commit();
  
  return res.status(200).json({ 
    success: true, 
    invoiceId: invoice.id 
  });
} catch (error) {
  await transaction.rollback();
  throw error;
}
```

2. Tambahkan fungsi untuk retry konversi:
```javascript
// pages/partner-admin/billing/components/RetryConversionButton.js
const RetryConversionButton = ({ trialId }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const handleRetry = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/billing/free-trials/${trialId}/retry-conversion`, {
        method: 'POST'
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Conversion failed');
      }
      
      // Show success message
      toast.success('Konversi berhasil diulang');
      
      // Refresh data
      router.reload();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <>
      <button
        onClick={handleRetry}
        disabled={loading}
        className="px-3 py-1 text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md text-sm"
      >
        {loading ? 'Processing...' : 'Retry Conversion'}
      </button>
      
      {error && (
        <p className="text-red-600 text-xs mt-1">{error}</p>
      )}
    </>
  );
};
```

## 5. Masalah Database

### Q: Migrasi Sequelize gagal dijalankan

**Masalah**: Error saat menjalankan migrasi Sequelize.

**Solusi**:
1. Rollback migrasi terakhir dan periksa file:
```bash
npx sequelize-cli db:migrate:undo
```

2. Perbaiki error common di migrasi:
   - Kesalahan tipe data (mis. UUID vs STRING)
   - Foreign key constraints
   - Duplikasi nama indeks

3. Untuk recovery masalah yang lebih kompleks, gunakan query langsung:
```javascript
// Migrasi manual
await queryInterface.sequelize.query(`
  ALTER TABLE "SubscriptionFeatures" 
  ADD CONSTRAINT "fk_subscription_features_package" 
  FOREIGN KEY ("subscriptionPackageId") 
  REFERENCES "SubscriptionPackages" (id) 
  ON DELETE CASCADE
`);
```

### Q: Error "SequelizeUniqueConstraintError"

**Masalah**: Error unique constraint saat menyimpan data.

**Solusi**:
1. Implementasikan handler untuk unique constraint:
```javascript
try {
  await SubscriptionPackage.create({
    name: packageName,
    // other fields
  });
} catch (error) {
  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      error: 'A package with this name already exists'
    });
  }
  throw error;
}
```

2. Gunakan fungsi upsert untuk menghindari error:
```javascript
const [subscriptionPackage, created] = await SubscriptionPackage.upsert({
  id: packageId, // Jika sudah ada id
  name: packageName,
  // other fields
}, {
  returning: true
});
```

## 6. Masalah UI

### Q: Tombol "Konversi ke Berbayar" tidak muncul

**Masalah**: Tombol untuk mengkonversi free trial tidak muncul di UI.

**Solusi**:
1. Periksa role-based rendering:
```jsx
{(session?.user?.role === 'ADMIN' || session?.user?.role === 'PARTNER_ADMIN') && (
  <button 
    onClick={() => onConvertTrial(trial.id)}
    className="px-3 py-1 text-sm text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md"
  >
    Convert to Paid
  </button>
)}
```

2. Periksa kondisi status:
```jsx
{trial.status === 'active' && trial.daysLeft <= 7 && (
  <button 
    onClick={() => onConvertTrial(trial.id)}
    className="px-3 py-1 text-sm text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md"
  >
    Convert to Paid
  </button>
)}
```

3. Tambahkan debugger komponen:
```jsx
const FreeTrialsTable = (props) => {
  console.log('FreeTrialsTable props:', props);
  
  // Rest of component
};
```

### Q: Loading state tidak hilang

**Masalah**: Loading state tetap tampil meskipun data sudah dimuat.

**Solusi**:
1. Gunakan `useEffect` cleanup:
```jsx
useEffect(() => {
  let isMounted = true;
  
  const fetchData = async () => {
    try {
      const response = await fetch('/api/billing/free-trials');
      const data = await response.json();
      
      if (isMounted) {
        setFreeTrials(data.freeTrials);
        setLoading(false);
      }
    } catch (error) {
      if (isMounted) {
        setError(error.message);
        setLoading(false);
      }
    }
  };
  
  fetchData();
  
  return () => {
    isMounted = false;
  };
}, []);
```

2. Terapkan timeout fallback:
```jsx
useEffect(() => {
  const fetchData = async () => {
    // ... fetch logic
  };
  
  fetchData();
  
  // Fallback: force loading state to false after 10 seconds
  const timeoutId = setTimeout(() => {
    setLoading(false);
  }, 10000);
  
  return () => clearTimeout(timeoutId);
}, []);
```

## 7. Masalah Performance

### Q: Pagination lambat dengan data banyak

**Masalah**: Pagination pada tabel invoice lambat saat data banyak.

**Solusi**:
1. Implementasikan keyset pagination:
```javascript
// API endpoint
const limit = parseInt(req.query.limit) || 10;
const cursor = req.query.cursor; // ID dari item terakhir di halaman sebelumnya

let query = {
  limit: limit + 1, // Ambil satu lebih untuk tahu apakah ada halaman berikutnya
  order: [['createdAt', 'DESC']],
  where: {}
};

// Filter berdasarkan cursor
if (cursor) {
  const cursorInvoice = await Invoice.findByPk(cursor);
  if (cursorInvoice) {
    query.where = {
      createdAt: {
        [Op.lt]: cursorInvoice.createdAt
      }
    };
  }
}

const invoices = await Invoice.findAll(query);

// Cek apakah ada halaman berikutnya
const hasNextPage = invoices.length > limit;
if (hasNextPage) {
  invoices.pop(); // Buang item tambahan
}

// Buat cursor berikutnya
const nextCursor = hasNextPage ? invoices[invoices.length - 1].id : null;

return res.status(200).json({
  invoices,
  pagination: {
    hasNextPage,
    nextCursor
  }
});
```

2. Tambahkan indeks database:
```javascript
// Dalam file migrasi
await queryInterface.addIndex('Invoices', ['createdAt'], {
  name: 'invoices_created_at_idx'
});
```

3. Gunakan virtualisasi untuk tabel besar:
```jsx
import { useVirtual } from 'react-virtual';

const InvoiceTable = ({ invoices }) => {
  const parentRef = useRef();
  
  const rowVirtualizer = useVirtual({
    size: invoices.length,
    parentRef,
    estimateSize: useCallback(() => 50, []), // Estimasi tinggi baris
    overscan: 10
  });
  
  return (
    <div ref={parentRef} className="h-[500px] overflow-auto">
      <div
        className="relative w-full"
        style={{ height: `${rowVirtualizer.totalSize}px` }}
      >
        {rowVirtualizer.virtualItems.map(virtualRow => (
          <div
            key={virtualRow.index}
            className="absolute top-0 left-0 w-full"
            style={{
              height: `${virtualRow.size}px`,
              transform: `translateY(${virtualRow.start}px)`
            }}
          >
            <div className="flex items-center p-3 border-b">
              {/* Invoice row data */}
              {invoices[virtualRow.index].invoiceNumber}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
```

## 8. Deployment Checklist

Gunakan checklist ini setelah deployment update modul Billing:

- [ ] Pastikan semua migrasi Sequelize berhasil dijalankan
- [ ] Verifikasi webhook Midtrans terkonfigurasi ke URL yang benar
- [ ] Test pembayaran dengan kartu kredit di sandbox
- [ ] Verifikasi proses free trial berjalan normal
- [ ] Test notifikasi email ke partner
- [ ] Verifikasi pencatatan transaksi di Modul Finance
- [ ] Periksa konsistensi UI dengan skema warna merah-oranye
- [ ] Test proses upgrade dan downgrade subscription
- [ ] Verifikasi role-based access control berjalan dengan benar
- [ ] Periksa performa dengan load test sederhana
