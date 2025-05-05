# Pedoman Menghindari Duplikasi Kode di FARMANESIA-EVO

Dokumen ini memberikan panduan untuk menghindari duplikasi kode di proyek FARMANESIA-EVO, sehingga kode menjadi lebih mudah dipelihara, lebih efisien, dan lebih mudah dimengerti.

## Prinsip Dasar

1. **DRY (Don't Repeat Yourself)**: Setiap pengetahuan harus memiliki representasi tunggal, tidak ambigu, dan otoritatif dalam sistem.
2. **Single Source of Truth**: Untuk setiap fitur atau fungsionalitas, harus ada satu tempat dalam kode yang bertanggung jawab untuk itu.
3. **Separation of Concerns**: Pisahkan kode berdasarkan fungsinya untuk mengurangi duplikasi dan meningkatkan reusabilitas.

## Struktur API Endpoint

### Pattern Redirect/Wrapper

Untuk API dengan implementasi berbeda (mockup, Prisma, Sequelize), gunakan pattern redirect/wrapper:

```typescript
// File: /pages/api/modul/fitur.ts (Main endpoint)
import type { NextApiRequest, NextApiResponse } from 'next';
import handler from './fitur-sequelize';

export default async function fiturHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await handler(req, res);
}
```

Ini memungkinkan kita untuk:
- Memiliki implementasi yang konsisten
- Dengan mudah beralih antara implementasi berbeda
- Menghindari duplikasi logika bisnis

### Penanganan Mock Data

Untuk data mock, ikuti pendekatan berikut:

1. Pindahkan semua data mock ke direktori terpisah:
   ```
   /mock-data/modul/fitur-mock.ts
   ```

2. Import dari lokasi tersebut:
   ```typescript
   import { mockFiturData } from '@/mock-data/modul/fitur-mock';
   ```

## Penamaan File dan Direktori

### Konvensi Penamaan API Endpoint

- `index.ts`: API endpoint utama (wrapper)
- `[feature]-sequelize.ts`: Implementasi Sequelize
- `[feature]-prisma.ts`: Implementasi Prisma (jika ada)
- `[feature]-mock.ts`: Implementasi mock data

### Ekstensi File

- Konsisten menggunakan ekstensi `.ts` untuk TypeScript, hindari mencampurkan `.js` dan `.ts`
- Gunakan `.tsx` hanya untuk file yang berisi komponen React

## Shared Utilities dan Services

### Shared Service Pattern

Untuk fungsi atau layanan yang digunakan di beberapa modul:

1. Buat service class dengan method statis:

```typescript
// /services/shared/DateFormattingService.ts
export class DateFormattingService {
  static formatDateForUI(date: Date | string): string {
    // formatting logic
  }
  
  static formatCurrency(amount: number): string {
    // currency formatting logic
  }
}
```

2. Import dan gunakan di seluruh aplikasi:

```typescript
import { DateFormattingService } from '@/services/shared/DateFormattingService';

const formattedDate = DateFormattingService.formatDateForUI(date);
```

## Integrasi Modul

### Integrasi Billing dengan Finance

Untuk integrasi antar modul:

1. Gunakan service khusus sebagai jembatan:
   ```typescript
   // /services/billing/BillingNotificationService.ts
   import { NotificationService } from '@/services/NotificationService';
   
   export class BillingNotificationService {
     static async sendInvoiceDueNotification(invoiceId, dueDate) { 
       // Implementation 
     }
   }
   ```

2. Hindari duplikasi logika bisnis dengan abstraksi yang tepat.

## Tools dan Praktik

### Deteksi Duplikasi

- Jalankan script deteksi duplikasi secara berkala:
  ```
  npm run detect:duplicates
  ```

- Script ini dijalankan otomatis sebelum build:
  ```
  npm run prebuild
  ```

### Praktik Code Review

- Periksa kode yang identik atau sangat mirip saat melakukan code review
- Pertimbangkan refaktor kode yang mirip menjadi fungsi bersama
- Gunakan scan tools untuk menemukan duplikasi saat PR

## Pedoman Khusus Modul

### Finance dan Billing

- Untuk integrasi billing dengan finance, gunakan pattern yang ditetapkan dalam `/services/billing/BillingNotificationService`
- Pastikan konversi model data antara kedua modul dilakukan melalui adapter, bukan duplikasi model

### API dan Endpoints

- Gunakan strategi fallback ke mock data untuk resiliensi, tapi jangan duplikasi mock data di banyak file
- Gunakan wrapper pattern untuk endpoint dengan implementasi berbeda

## Alur Kerja yang Direkomendasikan

1. Cari fungsionalitas serupa sebelum mengimplementasikan yang baru
2. Refaktor kode yang telah ada daripada membuat implementasi baru
3. Jalankan tool deteksi duplikasi secara berkala
4. Implementasikan pattern dan praktik dalam dokumen ini
