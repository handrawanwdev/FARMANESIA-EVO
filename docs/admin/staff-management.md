# Manajemen Staff dengan Lokasi Kerja

Modul Manajemen Staff di Farmanesia EVO dilengkapi dengan fitur lokasi kerja yang memungkinkan penempatan pegawai secara efisien di berbagai area operasional apotek dan klinik.

## Fitur Lokasi Kerja

Dengan fitur ini, administrator dapat:

- Menentukan lokasi kerja spesifik untuk setiap pegawai
- Memfilter daftar staff berdasarkan lokasi kerja
- Mengatur penempatan pegawai sesuai kebutuhan operasional
- Memantau distribusi staff di seluruh lokasi

## Lokasi Kerja yang Tersedia

Sistem menyediakan beberapa lokasi kerja standar:

| Kode Lokasi | Nama Lokasi | Deskripsi |
|-------------|-------------|-----------|
| MAIN_PHARMACY | Apotek Utama | Area utama penjualan dan pelayanan obat |
| CLINIC_PHARMACY | Apotek Klinik | Area penyediaan obat di dalam klinik |
| CASHIER_FRONT | Kasir Depan | Lokasi kasir di bagian depan apotek |
| CASHIER_PHARMACY | Kasir Apotek | Lokasi kasir khusus untuk area apotek |
| GENERAL_CLINIC | Klinik Umum | Area pelayanan dokter umum |
| SPECIALIST_CLINIC | Klinik Spesialis | Area pelayanan dokter spesialis |
| FRONT_DESK | Resepsionis Utama | Area penerimaan tamu dan pendaftaran awal |
| REGISTRATION | Pendaftaran Pasien | Area khusus pendaftaran pasien |
| LAB_SECTION | Laboratorium | Area pengujian laboratorium |
| INVENTORY | Gudang Inventori | Area penyimpanan stok dan inventori |
| ADMIN_OFFICE | Kantor Administrasi | Area untuk staff administrasi |
| FINANCE_DEPT | Bagian Keuangan | Area khusus untuk staff keuangan |
| MULTIPLE | Beberapa Lokasi | Untuk staff yang bekerja di lebih dari satu lokasi |

## Implementasi di Interface Pengguna

### Halaman Daftar Staff

Pada halaman `/admin/staff/index.tsx`:
- Kolom lokasi kerja ditampilkan di tabel staff
- Filter berdasarkan lokasi kerja tersedia di panel filter
- Ikon khusus untuk setiap lokasi kerja (opsional)

### Form Tambah/Edit Staff

Pada halaman `/admin/staff/[id].tsx`:
- Field dropdown untuk memilih lokasi kerja
- Validasi wajib isi untuk field lokasi kerja
- Opsi lokasi kerja disesuaikan dengan role staff

## Implementasi di API

### API Staff List (Index)

Endpoint: `/api/admin/staff/index.ts`

Mendukung:
- Query dengan filter lokasi kerja
- Response yang menyertakan field workLocation
- Validasi data input untuk field workLocation pada POST request

### API Staff Detail

Endpoint: `/api/admin/staff/[id].ts`

Mendukung:
- Response data staff dengan field workLocation
- Update lokasi kerja pada PUT request
- Validasi data untuk field workLocation

## Integrasi dengan Modul Lain

Fitur lokasi kerja terintegrasi dengan:
- Manajemen jadwal kerja
- Penugasan staff per lokasi
- Akses ke modul aplikasi berdasarkan lokasi
- Pelaporan performa per lokasi

## Hak Akses

| Role | Tingkat Akses | Dashboard URL |
|------|--------------|---------------|
| ADMIN (Super Admin) | Akses penuh untuk mengelola lokasi kerja semua staff | `/admins/dashboard` |
| MANAGER | Akses untuk melihat dan mengedit lokasi kerja staff | `/admin/dashboard` |
| HR | Akses untuk mengatur dan memonitor lokasi kerja | `/admin/dashboard` |
| PHARMACIST | Hanya bisa melihat lokasi kerja terkait farmasi | `/inventory` |
| CASHIER | Hanya bisa melihat lokasi kerja terkait kasir | `/pos/kasir` |
| Staff lain | Hanya bisa melihat lokasi kerja mereka sendiri | `/dashboard` |

## Penting untuk Diperhatikan

- Pastikan untuk memberikan lokasi kerja yang tepat saat menambahkan staff baru
- Jika seorang staff bekerja di beberapa lokasi, gunakan opsi "MULTIPLE"
- Lokasi kerja berpengaruh pada hak akses ke beberapa fitur sistem
- Perubahan lokasi kerja mungkin memerlukan konfigurasi ulang akses staff tersebut
