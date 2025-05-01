# Strategi Fallback

FARMANESIA-EVO menggunakan strategi "Data Mock First" dengan fallback ke mock data untuk memastikan keandalan UI dan pengalaman pengguna yang konsisten.

## Prinsip Utama

1. **UI Tidak Pernah Blank** - Sistem dirancang agar UI selalu menampilkan data meskipun backend atau database tidak tersedia
2. **Graceful Degradation** - Aplikasi mendeteksi kegagalan dan beralih ke mock data secara mulus
3. **Data Mock Realistis** - Mock data dirancang untuk menyerupai data produksi yang sebenarnya
4. **Indikator Status** - UI secara halus menginformasikan pengguna tentang status koneksi data

## Implementasi di API Endpoints

Semua API endpoint di FARMANESIA-EVO mengimplementasikan pola berikut:

```typescript
import { mockData } from '../mocks/data';

export default async function handler(req, res) {
  try {
    // Set timeout untuk menangani koneksi database yang lambat
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database timeout')), 5000);
    });
    
    // Coba ambil data dari database
    const dataPromise = prisma.getData();
    
    // Gunakan Promise.race untuk menerapkan timeout
    const data = await Promise.race([dataPromise, timeoutPromise]);
    
    // Data berhasil diambil dari database
    return res.status(200).json(data);
  } catch (error) {
    console.error("Error accessing database:", error);
    
    // Fallback ke mock data
    return res.status(200).json(mockData);
  }
}
```

## Contoh Implementasi Nyata

### Finance Dashboard

Endpoint `/api/finance/summary-real.ts` mengimplementasikan strategi fallback:

```typescript
try {
  // Ambil data dari database dengan Prisma
  const incomeVsExpense = await getIncomeVsExpenseMonthlyFromDatabase();
  const latestTransactions = await getLatestTransactionsFromDatabase();
  const cashFlow = await getCashFlowFromDatabase();
  
  // Kembalikan data real-time
  return res.status(200).json({
    incomeVsExpense,
    latestTransactions,
    cashFlow,
    isLive: true  // Flag untuk menunjukkan data dari database
  });
} catch (error) {
  console.error("Error accessing finance data:", error);
  
  // Fallback ke mock data statis
  return res.status(200).json({
    ...mockFinanceData,
    isLive: false  // Flag untuk menunjukkan data mock
  });
}
```

### Purchasing Module

Endpoint supplier analytics menggunakan pendekatan serupa:

```typescript
try {
  const suppliers = await prisma.suppliers.findMany({
    include: {
      orders: true,
      products: true
    }
  });
  
  const analytics = calculateSupplierAnalytics(suppliers);
  return res.status(200).json(analytics);
} catch (error) {
  // Fallback ke analytics statis
  return res.status(200).json(mockSupplierAnalytics);
}
```

## UI Implementation

Di sisi frontend, komponen React meng-handle fallback dengan cara berikut:

```jsx
const [data, setData] = useState(initialMockData);  // Mulai dengan mock data
const [isLive, setIsLive] = useState(false);        // Status koneksi ke database

useEffect(() => {
  const fetchData = async () => {
    try {
      const response = await fetch('/api/endpoint');
      const result = await response.json();
      
      setData(result);
      setIsLive(result.isLive);
    } catch (error) {
      console.error("Error fetching data:", error);
      // Tetap menggunakan initialMockData jika fetch gagal
    }
  };
  
  fetchData();
}, []);

// Render komponen dengan indikator halus untuk status data
return (
  <div className="relative">
    {!isLive && (
      <div className="absolute top-2 right-2 text-xs text-gray-500 flex items-center">
        <span className="w-2 h-2 bg-yellow-400 rounded-full mr-1"></span>
        Offline Mode
      </div>
    )}
    
    {/* Render data - sama untuk data real atau mock */}
    <DataDisplay data={data} />
  </div>
);
```

## Mock Data Structure

Mock data disimpan di direktori `/mocks` dan distrukturkan sesuai dengan skema database:

```
/mocks
  /finance
    currency.ts
    expenses.ts
    revenue.ts
    summary.ts
  /inventory
    products.ts
    movements.ts
  /purchasing
    suppliers.ts
    orders.ts
  ...
```

## Best Practices

1. **Selalu Inisialisasi dengan Mock Data** - UI harus seketika menampilkan mock data sebelum API call selesai
2. **Jangan Block UI dengan Loading State** - Gunakan teknik skeleton loading jika diperlukan
3. **Update UI Bertahap** - Perbarui bagian UI secara bertahap saat data asli tersedia
4. **Jaga Konsistensi Structure** - Pastikan struktur mock data identik dengan data real
5. **Latency Simulation** - Saat development, simulasikan latency untuk tes fallback

## Manfaat Pendekatan Ini

- **Reliability** - Aplikasi tetap fungsional meskipun terjadi masalah backend
- **Developer Experience** - Pengembang dapat bekerja secara offline
- **User Experience** - Pengguna mendapatkan UI responsif tanpa loading spinner yang lama
- **Testing** - Memudahkan pengujian dengan mock data yang konsisten
