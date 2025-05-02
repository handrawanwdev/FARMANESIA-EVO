# Laporan Keuangan

Modul laporan keuangan Farmanesia EVO menyediakan solusi komprehensif untuk melacak dan menganalisis performa finansial dari bisnis apotek atau klinik. Sistem ini mendukung berbagai jenis laporan dengan kemampuan ekspor untuk analisis lebih lanjut.

## Jenis Laporan Keuangan

### 1. Laporan Pendapatan Harian

Laporan ini memberikan ringkasan lengkap pendapatan harian dengan breakdown berdasarkan:
- Total pendapatan per hari
- Metode pembayaran
- Kategori produk/layanan
- Daftar detail transaksi

**Endpoint API**: `/api/finance/reports/daily-income`  
**Ekspor Excel**: `/api/finance/export/daily-income`

### 2. Laporan Bulanan

Ringkasan pendapatan pada periode bulanan dengan:
- Dashboard grafik tren pendapatan harian
- Perbandingan dengan bulan sebelumnya
- Ringkasan per kategori dan metode pembayaran
- Analisis pertumbuhan

**Endpoint API**: `/api/finance/reports/monthly-income`  
**Ekspor Excel**: `/api/finance/export/monthly-income`

### 3. Laporan Pengeluaran

Sistem melacak semua jenis pengeluaran dengan fitur:
- Kategorisasi pengeluaran
- Status (menunggu, disetujui, dibayar, ditolak)
- Upload bukti pembayaran
- Analisis statistik pengeluaran

**Endpoint API**: 
- GET/POST: `/api/finance/expenses` 
- Ekspor Excel: `/api/finance/export/expenses`

### 4. Laporan Laba-Rugi (P&L)

Analisis komprehensif laba dan rugi dengan:
- Mode tampilan bulanan atau tahunan
- Grafik tren pendapatan vs pengeluaran
- Analisis margin produk dan layanan
- Perbandingan dengan periode sebelumnya

**Endpoint API**: `/api/finance/reports/profit-loss`  
**Ekspor Excel**: `/api/finance/export/profit-loss`

## Fitur Ekspor Laporan

Semua laporan keuangan dapat diekspor ke format Excel dengan fitur:

- Format tabel profesional dengan header dan footer
- Pemformatan otomatis untuk mata uang
- Grafik dan visualisasi data 
- Ringkasan statistik
- Rincian detail transaksi
- Filter berdasarkan periode, kategori, dan status

## Hak Akses

Akses ke laporan keuangan diatur melalui sistem RBAC:

| Role | Tingkat Akses |
|------|--------------|
| ADMIN | Akses penuh ke semua laporan dan ekspor |
| MANAGER | Akses ke semua laporan dan ekspor |
| FINANCE | Akses ke semua laporan dan ekspor |
| CASHIER | Akses terbatas ke laporan pendapatan harian |

## Implementasi Frontend

Laporan keuangan memiliki interface dengan fitur:
- Filter tanggal, kategori, dan status
- Dashboars interaktif dengan grafik
- Tombol ekspor untuk mendapatkan file Excel
- Tampilan tabel dengan paginasi dan pencarian
- Indikator visual status dan tren

## Integrasi dengan Modul Lain

Modul laporan keuangan terintegrasi dengan:
- Sistem POS (Point of Sale)
- Manajemen Inventori
- Modul HR/Staff
- Sistem Pembelian/Purchasing

## Fallback Strategy

Semua endpoint laporan keuangan menerapkan strategi fallback dengan data mock jika terjadi kegagalan koneksi ke database, memastikan UI tetap berfungsi bahkan ketika backend mengalami masalah.
