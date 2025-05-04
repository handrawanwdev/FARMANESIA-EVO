# Migrasi Finance Module ke Sequelize

## Deskripsi
Dokumen ini mencatat proses migrasi Finance Module di Farmanesia EVO dari ORM Prisma ke Sequelize. Migrasi ini adalah bagian dari upaya untuk standarisasi ORM yang digunakan di seluruh aplikasi.

## Struktur Direktori

### Model Sequelize
Model-model Sequelize untuk Finance Module berada di direktori berikut:
```
/server/sequelize/models/
```

Model yang relevan untuk Finance Module:
- `transaction.js` - Model untuk finance transactions
- `transaction-category.js` - Model untuk kategori transaksi
- `bank-account.js` - Model untuk akun bank
- `tax.js` - Model untuk pajak
- `tax-transaction.js` - Model untuk transaksi pajak
- `finance-setting.js` - Model untuk pengaturan keuangan
- `currency.js` - Model untuk mata uang

### File Migrasi
File migrasi Sequelize untuk membuat tabel-tabel database berada di:
```
/server/sequelize/migrations/
```

Migrasi yang relevan untuk Finance Module:
- `20250505000001-create-tax-tables.js` - Membuat tabel untuk pajak
- `20250505000002-create-finance-settings-table.js` - Membuat tabel untuk pengaturan keuangan

### Adapter
Adapter untuk Finance Module berada di:
```
/server/sequelize/adapters/
```

Adapter yang relevan:
- `finance-adapter.js` - Adapter untuk fungsi umum keuangan
- `tax-adapter.js` - Adapter untuk fungsi yang berhubungan dengan pajak
- `finance-settings-adapter.js` - Adapter untuk pengaturan keuangan

## Bridge Pattern

Aplikasi menggunakan "Bridge Pattern" untuk transisi dari Prisma ke Sequelize. Pola ini memungkinkan aplikasi untuk secara transparan beralih antara implementasi Prisma dan Sequelize.

Struktur Bridge:
1. File `*-bridge.ts` - Menentukan implementasi mana yang akan digunakan
2. File `*-sequelize.ts` - Implementasi endpoint menggunakan Sequelize
3. File tanpa suffix - Implementasi asli menggunakan Prisma

Pada migrasi Finance Module, semua bridge file sudah dikonfigurasi untuk selalu menggunakan implementasi Sequelize.

## Endpoint API Finance

### Tax Endpoints
- `/api/finance/tax/summary-bridge` - Ringkasan pajak
- `/api/finance/tax/transactions-bridge` - Transaksi pajak
- `/api/finance/tax/employees-bridge` - Pajak karyawan
- `/api/finance/tax/payments-bridge` - Pembayaran pajak

### Finance Settings
- `/api/finance/settings/settings-bridge` - Pengaturan keuangan
- `/api/finance/settings/currency-bridge` - Manajemen mata uang

### Finance Transactions
- `/api/finance/expenses-bridge` - Pengeluaran
- `/api/finance/revenue-bridge` - Pendapatan
- `/api/finance/summary-bridge` - Ringkasan keuangan
- `/api/finance/invoices-bridge` - Faktur

## Masalah dan Solusi

### Migrasi Database
- **Masalah**: Terjadi konflik saat migrasi karena tabel sudah ada tetapi dengan struktur yang berbeda.
- **Solusi**: 
  1. Menggunakan opsi `ifNotExists: true` pada pembuatan tabel
  2. Menambahkan blok try-catch pada pembuatan indeks
  3. Menggunakan pendekatan bertahap untuk migrasi daripada mencoba migrasi sekaligus

### Dependensi Prisma
- **Masalah**: Masih terdapat dependensi pada Prisma di beberapa bagian kode.
- **Solusi**:
  1. Memperbarui semua adapter untuk menggunakan Sequelize secara eksklusif
  2. Memastikan semua bridge file menggunakan implementasi Sequelize
  3. Menghapus semua kode dan dependensi Prisma yang tidak diperlukan

## Status Migrasi

### Selesai
- [x] Model Sequelize untuk Tax
- [x] Model Sequelize untuk Finance Settings
- [x] Adapter untuk Tax
- [x] Adapter untuk Finance Settings
- [x] Bridge untuk Tax endpoints
- [x] Bridge untuk Finance Settings endpoints

### Dalam Proses
- [ ] Migrasi database untuk tabel Finance
- [ ] Pengujian menyeluruh untuk semua API endpoint

### Belum Dimulai
- [ ] Penghapusan kode Prisma
- [ ] Pembaruan dokumentasi API

## Pengujian

Sebelum menghapus kode Prisma, pastikan untuk menguji semua endpoint API. Gunakan curl atau Postman dengan contoh berikut:

```bash
# Pengujian API Tax Summary
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3050/api/finance/tax/summary-bridge

# Pengujian API Finance Settings
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3050/api/finance/settings/settings-bridge
```

## Pelajaran yang Didapat

1. **Migrasi Bertahap** - Migrasi ORM sebaiknya dilakukan secara bertahap, modul per modul, untuk menghindari gangguan yang signifikan pada sistem.

2. **Pola Bridge** - Penggunaan pattern bridge sangat membantu untuk transisi antara dua ORM yang berbeda.

3. **Memastikan Skema yang Konsisten** - Migrasi database sangat bergantung pada skema yang konsisten antara model dan database yang ada.

4. **Desain Skema** - Sequelize menggunakan nama kolom dalam format snake_case (contoh: created_at), sementara model menggunakan camelCase (contoh: createdAt). Pastikan ada konsistensi dalam pendekatan ini.

## Kontributor
Migrasi Finance Module ke Sequelize dikerjakan oleh tim Farmanesia EVO.

## Tanggal Implementasi
Migrasi dimulai: Mei 2025
