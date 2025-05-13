# FARMANESIA-EVO API Documentation

Dokumentasi API lengkap untuk aplikasi FARMANESIA-EVO yang sudah dimigrasi dari Prisma ke Sequelize.

## Cara Menggunakan Koleksi Postman

1. **Impor ke Postman**:
   - Buka aplikasi Postman
   - Klik tombol "Import" di pojok kiri atas
   - Pilih tab "File" dan upload file koleksi JSON
   - Impor file koleksi utama:
     - `FARMANESIA-EVO_API_Collection.json` - Kumpulan semua API FARMANESIA-EVO

2. **Buat Environment**:
   - Klik ikon "Environment" (gear) di pojok atas
   - Buat environment baru, misalnya "FARMANESIA-EVO Local"
   - Tambahkan variabel berikut:
     - `base_url`: `http://localhost:3000`
     - `auth_token`: `<token JWT setelah login>`
     - `currency_id`: `curr_001` (contoh ID mata uang)
     - `expense_id`: `exp_001` (contoh ID pengeluaran)

3. **Mendapatkan Token Autentikasi**:
   - Gunakan API Login di aplikasi atau dapatkan token dari browser
   - Simpan token ke variabel environment `auth_token`

## Modul API yang Tersedia

Berikut adalah daftar modul API yang tersedia dalam koleksi FARMANESIA-EVO:

1. **POS (Point of Sale)**
   - Transactions: Manajemen transaksi penjualan
   - Invoices: Manajemen invoice dan pembayaran
   - Shifts: Manajemen shift kasir
   - Analytics: Analisis performa penjualan

2. **Purchasing**
   - Purchase Orders: Manajemen pesanan pembelian
   - Suppliers: Manajemen supplier dan vendor
   - Defecta: Daftar kebutuhan barang
   - Analytics: Analisis performa supplier

3. **Inventory**
   - Products: Manajemen produk dan stok
   - Stock Operations: Pergerakan dan penyesuaian stok
   - Expired Products: Manajemen barang kadaluarsa
   - Stock Opname: Penghitungan ulang stok berkala
   - Analytics: Analisis performa stok dan produk

4. **Customers**
   - Customer Management: CRUD operasi untuk pelanggan
   - Customer Statistics: Ringkasan dan statistik pelanggan
   - Purchase History: Riwayat pembelian pelanggan
   - Loyalty Programs: Program dan poin loyalitas

5. **Finance**
   - Currency: Manajemen mata uang
   - Tax: Manajemen pajak karyawan dan pembayaran pajak
   - Expenses: Manajemen pengeluaran
   - Ledger: Buku besar keuangan

6. **Auth**
   - Login/Logout: Autentikasi pengguna
   - User Management: Manajemen akun pengguna

## Skema Warna dan Desain

Semua modul mengikuti skema warna merah-oranye (from-red-600 to-orange-500) yang konsisten dengan pendekatan "Data Mock First" untuk menjamin UI stabil bahkan saat API gagal.

## Struktur Koleksi

### 1. FARMANESIA-EVO API Finance

Koleksi ini berisi endpoint API yang sudah dimigrasi dari Prisma ke Sequelize:

- **Currency API** - Manajemen mata uang
  - GET `/api/finance/currency` - Daftar mata uang
  - POST `/api/finance/currency` - Buat mata uang baru
  - GET `/api/finance/currency/{id}` - Detail mata uang
  - PUT `/api/finance/currency/{id}` - Update mata uang
  - DELETE `/api/finance/currency/{id}` - Hapus mata uang

- **Tax API** - Manajemen pajak
  - Tax Employees
    - GET `/api/finance/tax/employees` - Daftar pajak karyawan
    - POST `/api/finance/tax/employees` - Buat pajak karyawan baru
  - Tax Payments
    - GET `/api/finance/tax/payments` - Daftar pembayaran pajak
    - POST `/api/finance/tax/payments` - Buat pembayaran pajak baru
  - GET `/api/finance/tax/summary` - Ringkasan pajak

- **Expenses API** - Manajemen pengeluaran
  - GET `/api/finance/expenses` - Daftar pengeluaran
  - POST `/api/finance/expenses` - Buat pengeluaran baru
  - GET `/api/finance/expenses?categories=true` - Daftar kategori pengeluaran
  - POST `/api/finance/expenses?categories=true` - Buat kategori pengeluaran baru
  - GET `/api/finance/expenses/{id}` - Detail pengeluaran
  - PUT `/api/finance/expenses/{id}` - Update pengeluaran
  - DELETE `/api/finance/expenses/{id}` - Hapus pengeluaran

### 2. FARMANESIA-EVO API DevTest

Koleksi ini berisi endpoint pengujian yang tidak memerlukan autentikasi (hanya tersedia di mode development):

- **Test Currency API**
  - GET `/api/dev/test-currency` - Data mata uang untuk pengujian
  - GET `/api/dev/test-currency/{id}` - Detail mata uang untuk pengujian

- **Test Tax API**
  - GET `/api/dev/test-tax` - Informasi endpoint pengujian pajak
  - GET `/api/dev/test-tax/employees` - Data pajak karyawan untuk pengujian
  - GET `/api/dev/test-tax/payments` - Data pembayaran pajak untuk pengujian
  - GET `/api/dev/test-tax/transactions` - Data transaksi pajak untuk pengujian
  - GET `/api/dev/test-tax/summary` - Ringkasan pajak untuk pengujian

- **Test Expenses API**
  - GET `/api/dev/test-expenses` - Informasi endpoint pengujian pengeluaran
  - GET `/api/dev/test-expenses/list` - Data pengeluaran untuk pengujian
  - GET `/api/dev/test-expenses/categories` - Data kategori pengeluaran untuk pengujian
  - POST `/api/dev/test-expenses/create` - Buat pengeluaran baru untuk pengujian

## Migrasi dari Prisma ke Sequelize

Dalam migrasi dari Prisma ke Sequelize, kami menggunakan pola adapter dan bridge:

1. **Bridge Pattern** - Menjembatani API lama dengan implementasi Sequelize baru
2. **Mock Data Fallback** - Menyediakan data dummy ketika database tidak tersedia
3. **Backward Compatibility** - Mempertahankan format response yang sama

Semua endpoint pada koleksi ini telah dimigrasi ke Sequelize dan memiliki test endpoint yang bisa diakses tanpa autentikasi untuk mempermudah pengujian.

3. **Model yang Dimigrasi**:
   - Product
   - Transaction & TransactionItem
   - BankAccount
   - FinanceLedgerEntry
   - Customer

4. **Error Handling**: Implementasi robust error handling dan logging di semua endpoint untuk memudahkan debugging.

## Pengujian API

Ketika menggunakan koleksi ini, pastikan untuk memperhatikan:

1. **Base URL**: Server development biasanya berjalan di `http://localhost:7072` (bukan port default 3000)

2. **Autentikasi**: Semua API kecuali yang ada di folder "Development Test" membutuhkan autentikasi dengan token JWT

3. **Logging**: Periksa log server untuk debugging jika terjadi kesalahan pada API calls

4. **Skema Warna**: Semua UI mengikuti skema warna merah-oranye (bg-gradient-to-r from-red-600 to-orange-500) sesuai preferensi pengguna

## Konvensi Response

Semua response API mengikuti format standar:

```json
{
  "success": true,
  "data": { ... },
  "isFromMock": false,
  "message": "Optional message"
}
```

- `success` - Status keberhasilan request (boolean)
- `data` - Data utama response
- `isFromMock` - Flag apakah data berasal dari mock (fallback) atau database asli
- `message` - Pesan tambahan (opsional)

## Interaksi Backend

Backend menggunakan arsitektur berikut:
- **Framework**: Next.js API Routes
- **Database**: PostgreSQL melalui Sequelize
- **Autentikasi**: NextAuth.js
- **Logger**: Custom logger di server/monitoring

Flow request:
1. **Client** → Mengirim request ke API route Next.js
2. **API Route** → Menyediakan endpoint HTTP
3. **Bridge** → Menentukan implementasi yang digunakan
4. **Sequelize Adapter** → Berinteraksi dengan database
5. **Response** → Mengembalikan hasil ke client dengan format standar

Dengan pendekatan ini, kita bisa secara bertahap memigrasi dari Prisma ke Sequelize sambil mempertahankan API publik yang sama.
