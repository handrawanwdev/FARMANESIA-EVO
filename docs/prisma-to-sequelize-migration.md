# Dokumentasi Migrasi Prisma ke Sequelize

Dokumen ini menjelaskan perbedaan struktur data dan pendekatan antara Prisma dan Sequelize dalam konteks aplikasi Farmanesia-EVO.

## Perbedaan Struktur Data

### 1. Format Response

| Aspek | Prisma | Sequelize | Catatan |
|-------|--------|-----------|---------|
| Nested Objects | Objek terkait langsung di-include sebagai objek bersarang | Menggunakan relasi melalui model associations | Sequelize memerlukan definisi eksplisit `include` |
| Case Style | camelCase | snake_case pada kolom DB, camelCase pada model | Sequelize dapat dikonfigurasi dengan `underscored: true` |
| Timestamps | `createdAt` & `updatedAt` | `createdAt` & `updatedAt` | Keduanya mirip tetapi mungkin berbeda format timezone |
| ID | Format UUID string | Format UUID string | Sequelize menggunakan DataTypes.UUID |
| Metadata | Tidak menyertakan metadata tabel | Menyertakan metadata tabel | Sequelize menambahkan metadata seperti tableName |

### 2. Agregasi & Query

| Operasi | Prisma | Sequelize | Catatan |
|---------|--------|-----------|---------|
| Agregasi | Menggunakan `_sum`, `_avg`, dll | Menggunakan method `sum()`, `avg()` | Prisma mengembalikan objek dengan property agregasi |
| Filtering | `{ field: { operator: value } }` | `{ field: { [Op.operator]: value } }` | Sequelize memerlukan import `Op` dari sequelize |
| Relasi | `include: { relasi: true }` | `include: [{ model: Model }]` | Sequelize lebih verbose |
| Skip/Take | `skip`, `take` | `offset`, `limit` | Perbedaan penamaan |
| Ordering | `orderBy: { field: 'asc' }` | `order: [['field', 'ASC']]` | Sequelize menggunakan array nested |

### 3. Tipe Data & Default Value

| Aspek | Prisma | Sequelize | Catatan |
|-------|--------|-----------|---------|
| Date | ISO string | Instance Date JavaScript | Mungkin perlu konversi saat membandingkan |
| Enum | Native Enum | String dengan validasi | Prisma mendukung enum native, Sequelize menggunakan string |
| Default Values | Didefinisikan dalam schema | Didefinisikan dalam model & migrasi | Sequelize memerlukan definisi di kedua tempat |
| UUID | Generate otomatis | Perlu definisi defaultValue | Sequelize: `defaultValue: DataTypes.UUIDV4` |

## Pola Adaptasi yang Diimplementasikan

Untuk menjembatani perbedaan ini, aplikasi menggunakan beberapa pola:

### 1. Adapter Pattern

```javascript
// Contoh implementasi adapter pattern
const getTransactions = async (tenantId, limit, offset, filters) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Prisma-specific query
    },
    
    // Sequelize implementation
    async () => {
      // Sequelize-specific query
    }
  );
};
```

### 2. Response Formatter

```javascript
// Contoh formatter Sequelize response ke format yang konsisten
const formatSequelizeResponse = (data) => {
  if (!data) return null;
  
  // Hilangkan atribut metadata dari Sequelize
  const plainObject = data.get ? data.get({ plain: true }) : data;
  
  // Convert snake_case menjadi camelCase jika diperlukan
  // Format dates ke ISO string jika diperlukan
  // dll.
  
  return plainObject;
};
```

### 3. Bridge Pattern di API Endpoints

```javascript
// Contoh implementasi bridge pattern
export default async function handler(req, res) {
  const useSequelize = process.env.USE_SEQUELIZE === 'true';
  
  if (useSequelize) {
    // Gunakan implementasi Sequelize
    return sequelizeHandler(req, res);
  } else {
    // Gunakan implementasi Prisma
    return prismaHandler(req, res);
  }
}
```

## Modul yang Sudah Dimigrasi

- ✅ Inventory
- ✅ Finance
- ✅ POS
- ✅ Purchasing
- ✅ Customers
- ✅ Schedule

## Detail Implementasi Purchasing

Modul Purchasing telah berhasil dimigrasi dari Prisma ke Sequelize dengan mempertahankan UI dan fungsionalitas yang konsisten.

### Model Sequelize
- `Supplier`: Data pemasok/supplier
- `PurchaseOrder`: Data pemesanan barang
- `PurchaseOrderItem`: Item-item dalam pemesanan
- `GoodsReceipt`: Penerimaan barang
- `GoodsReceiptItem`: Item-item dalam penerimaan barang

### Struktur Adapter dan Bridge
Modul Purchasing menggunakan pola adapter dan bridge untuk memungkinkan migrasi bertahap:

- **Adapter Pattern**: `purchasing-adapter.js` menyediakan fungsi-fungsi yang mengakses data baik melalui Prisma maupun Sequelize
- **Bridge Pattern**: API endpoints mengimplementasikan bridge untuk memilih antara Prisma dan Sequelize berdasarkan flag `USE_SEQUELIZE`

### Integrasi dengan Modul Lain
- Terintegrasi dengan **Inventory** melalui inventory transactions saat penerimaan barang
- Terintegrasi dengan **Finance** untuk pemrosesan pembayaran
- Menggunakan skema warna **merah-oranye** (`from-red-600 to-orange-500`) yang konsisten dengan modul lain
- UI menggunakan card container dengan `border-red-100` dan background putih

### Pengujian
- Script `test-purchasing-migration.js` untuk memverifikasi konsistensi data antara Prisma dan Sequelize
- Dashboard migrasi untuk memantau performa dan stabilitas selama proses migrasi

## Detail Implementasi Schedule

Modul Schedule telah berhasil dimigrasi dari Prisma ke Sequelize dengan mempertahankan UI dan fungsionalitas yang konsisten sesuai dengan standar UI aplikasi.

### Model Sequelize
- `Schedule`: Data jadwal/kegiatan
- `Appointment`: Data janji temu
- `ScheduleParticipant`: Peserta dalam sebuah jadwal

### Struktur Adapter dan Bridge
Modul Schedule menggunakan pola adapter dan bridge untuk memungkinkan migrasi bertahap:

- **Adapter Pattern**: `schedule-adapter.js` menyediakan fungsi-fungsi yang mengakses data baik melalui Prisma maupun Sequelize
- **Bridge Pattern**: API endpoint `/api/schedule/bridge.ts` mengimplementasikan bridge untuk memilih antara Prisma dan Sequelize berdasarkan flag `USE_SEQUELIZE`

### Fitur Utama
- Kalender jadwal dengan tampilan interaktif
- Manajemen janji temu (appointments)
- Jadwal dokter dan staff
- Integrasi dengan pelanggan (customers)
- Peserta jadwal dengan status kehadiran
- Statistik dan laporan jadwal

### UI dan Integrasi
- Menggunakan skema warna **merah-oranye** (`from-red-600 to-orange-500`) yang konsisten dengan modul lain
- Navigasi horizontal dengan tab menggunakan `ScheduleNavigation` component
- UI menggunakan card container dengan `border-red-100` dan background putih
- Terintegrasi dengan modul Customer untuk detail pasien dalam appointment

### Pengujian
- Script `test-schedule-migration.js` untuk memverifikasi konsistensi data antara Prisma dan Sequelize
- Validasi kesamaan data untuk semua fungsi utama (getSchedules, createSchedule, updateSchedule, deleteSchedule)

## Pengujian Konsistensi Data

Untuk memastikan konsistensi data antara Prisma dan Sequelize, jalankan:

```
node scripts/test-sequelize-migration.js
```

Script ini akan membandingkan respons dari endpoint Prisma dan Sequelize untuk memastikan:
1. Struktur data konsisten
2. Format data konsisten
3. Fitur berfungsi serupa

## Debugging Perbedaan Umum

### 1. Missing Associations

Jika data relasi tidak muncul di Sequelize, pastikan:
- Association didefinisikan di model
- Query menyertakan `include` yang tepat
- Nama model sesuai dengan yang diharapkan

### 2. Format Date yang Berbeda

Jika format date berbeda:
- Prisma: Mengembalikan ISO string (`2025-05-04T09:46:43Z`)
- Sequelize: Mengembalikan instance Date JavaScript

Solusi: Tambahkan serializer di layer adapter.

### 3. Nama Kolom yang Berbeda

Kolom dikonversi otomatis antara snake_case dan camelCase:
- DB: `created_at` (snake_case)
- Prisma: `createdAt` (camelCase)
- Sequelize: Tergantung setting `underscored` (default camelCase)

## Best Practices untuk Development Masa Depan

1. **Gunakan adapter pattern untuk semua akses data:**
   ```javascript
   import { dbAdapter } from '../adapters';
   
   const getData = () => dbAdapter(
     // Prisma implementation
     () => { /* ... */ },
     // Sequelize implementation
     () => { /* ... */ }
   );
   ```

2. **Hindari akses langsung ke models Prisma atau Sequelize dari controllers:**
   ```javascript
   // Hindari:
   const data = await prisma.model.findMany();
   // atau
   const data = await db.Model.findAll();
   
   // Lebih baik:
   const data = await dataService.getAll();
   ```

3. **Validasi endpoint bridge secara reguler:**
   ```bash
   # Jalankan pengujian secara reguler
   npm run test:migration
   ```

4. **Dokumentasikan perbedaan kecil:**
   - Catat perbedaan perilaku yang tidak dapat diseragamkan
   - Update dokumen ini saat menemukan perbedaan baru
