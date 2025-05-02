# Daftar Endpoint API FARMANESIA-EVO

Berikut adalah daftar lengkap API endpoint yang tersedia di aplikasi FARMANESIA-EVO, dikelompokkan berdasarkan modul.

## Modul Finance

### Currency
- `GET /api/finance/currency` - Mendapatkan daftar mata uang
- `GET /api/finance/currency/[id]` - Mendapatkan detail mata uang berdasarkan ID
- `POST /api/finance/currency/convert` - Melakukan konversi antar mata uang

### Payment Methods
- `GET /api/finance/payment-methods` - Mendapatkan daftar metode pembayaran
- `GET /api/finance/payment-methods/[id]` - Mendapatkan detail metode pembayaran
- `PUT /api/finance/payment-methods/toggle` - Mengaktifkan/menonaktifkan metode pembayaran

### Summary & Dashboard
- `GET /api/finance/summary` - Mendapatkan ringkasan keuangan
- `GET /api/finance/summary-real` - Mendapatkan ringkasan keuangan real-time (dari database)
- `GET /api/finance/summary-fallback` - Fallback untuk ringkasan keuangan
- `GET /api/finance/summary-static` - Mendapatkan ringkasan keuangan statis
- `GET /api/finance/summary-fix` - Mendapatkan ringkasan keuangan yang sudah diperbaiki
- `GET /api/finance/summary-real-fixed` - Mendapatkan ringkasan keuangan real-time yang diperbaiki

### Transaksi Keuangan
- `GET /api/finance/expenses` - Mendapatkan daftar pengeluaran
- `GET /api/finance/revenue` - Mendapatkan daftar pendapatan
- `GET /api/finance/transfers` - Mendapatkan daftar transfer dana
- `GET /api/finance/transactions` - Mendapatkan daftar transaksi keuangan
- `GET /api/finance/ledger` - Mendapatkan catatan buku besar
- `GET /api/finance/invoices` - Mendapatkan daftar invoice

### Laporan
- `GET /api/finance/reports` - Mendapatkan laporan keuangan
- `GET /api/finance/reports/export` - Mengekspor laporan keuangan
- `GET /api/finance/reports/daily-income` - Mendapatkan laporan pendapatan harian
- `GET /api/finance/reports/monthly-income` - Mendapatkan laporan pendapatan bulanan
- `GET /api/finance/reports/profit-loss` - Mendapatkan laporan laba rugi

### Ekspor Laporan
- `GET /api/finance/export/daily-income` - Mengekspor laporan pendapatan harian ke Excel
- `GET /api/finance/export/monthly-income` - Mengekspor laporan pendapatan bulanan ke Excel
- `GET /api/finance/export/expenses` - Mengekspor laporan pengeluaran ke Excel
- `GET /api/finance/export/profit-loss` - Mengekspor laporan laba rugi ke Excel

### Pengeluaran
- `GET /api/finance/expenses` - Mendapatkan daftar pengeluaran dengan filter
- `POST /api/finance/expenses` - Menambahkan pengeluaran baru

### Pajak
- `GET /api/finance/tax/summary` - Mendapatkan ringkasan pajak
- `GET /api/finance/tax/transactions` - Mendapatkan transaksi terkait pajak
- `GET /api/finance/tax/payments` - Mendapatkan pembayaran pajak
- `GET /api/finance/tax/employees` - Mendapatkan pajak karyawan

## Modul Inventory

- `GET /api/inventory/products` - Mendapatkan daftar produk
- `GET /api/inventory/products-updated` - Mendapatkan daftar produk yang diperbarui
- `GET /api/inventory/movements` - Mendapatkan pergerakan stok
- `GET /api/inventory/stock-movements` - Mendapatkan riwayat pergerakan stok
- `/api/inventory/batch/operations` - POST untuk operasi batch pada inventory:
  - STOCK_ADJUSTMENT: Menyesuaikan stok produk dalam jumlah besar
  - STATUS_CHANGE: Mengubah status produk dalam jumlah besar
  - PRICE_UPDATE: Memperbarui harga produk dalam jumlah besar

## Modul POS (Point of Sale)

### Shifts
- `POST /api/pos/shifts/start` - Memulai shift baru
- `GET /api/pos/shifts/status` - Mendapatkan status shift saat ini

### Stock
- `GET /api/pos/stock` - Mendapatkan informasi stok untuk POS
- `PUT /api/pos/stock/update` - Memperbarui stok dari POS

### Transactions
- `GET /api/pos/transactions` - Mendapatkan daftar transaksi POS

## Modul Purchasing

### Orders
- `GET /api/purchasing/orders` - Mendapatkan daftar pesanan pembelian
- `GET /api/purchasing/orders/[id]` - Mendapatkan detail pesanan pembelian
- `POST /api/purchasing/orders/approve/[id]` - Menyetujui pesanan pembelian
- `POST /api/purchasing/orders/reject/[id]` - Menolak pesanan pembelian
- `POST /api/purchasing/orders/receive/[id]` - Menerima barang dari pesanan

### Suppliers
- `GET /api/purchasing/suppliers` - Mendapatkan daftar supplier
- `GET /api/purchasing/analytics/suppliers` - Mendapatkan analitik supplier

### Defecta
- `GET /api/purchasing/defecta` - Mendapatkan daftar defecta

### Reports
- `GET /api/purchasing/reports` - Mendapatkan laporan pembelian

## Modul Promotion

- `GET /api/promotion/promotions` - Mendapatkan daftar promosi
- `GET /api/promotion/statistics` - Mendapatkan statistik promosi
- `GET /api/promotion/vouchers` - Mendapatkan daftar voucher

## Modul Invoices

- `GET /api/invoices` - Mendapatkan daftar invoice

## Modul Customers

- `GET /api/customers` - Mendapatkan daftar pelanggan

## Modul Suppliers

- `GET /api/suppliers` - Mendapatkan daftar supplier

## Modul Approvals

- `GET /api/approvals` - Mendapatkan daftar permintaan persetujuan

## Modul Integration

### Settings
- `GET /api/integration/settings` - Mendapatkan pengaturan integrasi
- `GET /api/integration/settings/[id]` - Mendapatkan detail pengaturan integrasi
- `POST /api/integration/settings/sync` - Sinkronisasi dengan sistem eksternal
- `PUT /api/integration/settings/toggle` - Mengaktifkan/menonaktifkan integrasi

## Modul Partner Admin

- `POST /api/partner-admin/applications/approve` - Menyetujui aplikasi mitra

## Modul Notifications

- `/api/notifications` - GET, POST, PUT untuk manajemen notifikasi, mendukung fitur:
  - GET: Mendapatkan notifikasi untuk pengguna saat ini
  - POST: Membuat notifikasi baru (Admin & Manager)
  - PUT: Menandai notifikasi sebagai telah dibaca

## Modul Admin

### Staff Management
- `GET /api/admin/staff` - Mendapatkan daftar staff dengan filter lokasi kerja
- `POST /api/admin/staff` - Menambahkan staff baru dengan lokasi kerja
- `GET /api/admin/staff/[id]` - Mendapatkan detail staff berdasarkan ID
- `PUT /api/admin/staff/[id]` - Memperbarui informasi staff termasuk lokasi kerja
- `DELETE /api/admin/staff/[id]` - Menghapus staff berdasarkan ID

### Services (Layanan)
- `GET /api/admin/services` - Mendapatkan daftar layanan/jasa
- `POST /api/admin/services` - Menambahkan layanan/jasa baru
- `GET /api/admin/services/[id]` - Mendapatkan detail layanan/jasa berdasarkan ID
- `PUT /api/admin/services/[id]` - Memperbarui informasi layanan/jasa
- `DELETE /api/admin/services/[id]` - Menghapus layanan/jasa berdasarkan ID

## Endpoint Lainnya

- `GET /api/activities/recent` - Mendapatkan aktivitas terbaru
- `GET /api/branch/info` - Mendapatkan informasi cabang
- `GET /api/tenant-info` - Mendapatkan informasi tenant
- `GET /api/transactions/chart-data` - Mendapatkan data grafik transaksi
- `GET /api/transactions` - Mendapatkan daftar transaksi
- `GET /api/scheduler/shifts` - Mendapatkan jadwal shift
- `POST /api/dummy/generate` - Generate data dummy untuk pengujian
- `/api/export/pos/sales-report` - GET untuk mendapatkan laporan penjualan dengan fitur:
  - Support format JSON dan CSV
  - Filter berdasarkan tanggal, kasir, metode pembayaran, kategori
  - Analitik lengkap per kategori, metode pembayaran, tren harian
  - Data detail transaksi dan summary performance
- `/api/export/partner/performance-report` - GET untuk laporan kinerja partner:
  - Support format JSON dan CSV
  - Filter berdasarkan tipe partner, wilayah, status
  - Analitik mitra berdasarkan tipe, wilayah, tren bulanan
  - Data rinci masing-masing mitra dan produk terlaris

## Serverless Functions Netlify

- `GET /.netlify/functions/health-check` - Endpoint untuk memeriksa status deployment

---

**Catatan:**
- Semua endpoint API memerlukan autentikasi melalui NextAuth
- Semua endpoint memiliki fallback ke mock data jika database tidak tersedia
- Semua modul menggunakan skema warna merah-oranye yang konsisten
