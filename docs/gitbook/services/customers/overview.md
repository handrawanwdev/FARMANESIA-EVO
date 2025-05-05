# Customers Service

Customers Service bertanggung jawab untuk manajemen data pelanggan, segmentasi, dan catatan pelanggan. Modul ini terintegrasi dengan Schedules Service untuk manajemen appointment.

## Business Requirements (BRD)

### Tujuan Bisnis
- Menyediakan manajemen data pelanggan yang lengkap
- Memungkinkan segmentasi pelanggan untuk program marketing dan loyalitas
- Memantau dan mencatat interaksi dengan pelanggan
- Mendukung pelanggan dalam membuat janji temu (terintegrasi dengan Schedules Service)

### Kebutuhan Fungsional
1. **Manajemen Pelanggan**
   - Pendaftaran pelanggan baru
   - Pengeditan informasi pelanggan
   - Pencarian dan filter pelanggan
   - Deaktivasi pelanggan

2. **Segmentasi Pelanggan**
   - Pembuatan segment berdasarkan kriteria
   - Penempatan pelanggan pada segment tertentu (manual dan otomatis)
   - Analisis distribusi pelanggan per segment

3. **Catatan Pelanggan**
   - Pencatatan interaksi dan catatan penting
   - Histori transaksi pelanggan
   - Timeline aktivitas

4. **Integrasi dengan Schedules**
   - Melihat janji temu (appointments) pelanggan
   - Konfirmasi ketersediaan pelanggan saat pembuatan janji

## User Flow

### Manajemen Pelanggan

```mermaid
flowchart TD
    A[Mulai] --> B{Cari Pelanggan}
    B -->|Ditemukan| C[Lihat Detail]
    B -->|Tidak Ditemukan| D[Tambah Pelanggan Baru]
    C --> E{Pilih Aksi}
    E -->|Edit| F[Edit Data Pelanggan]
    E -->|Catatan| G[Tambah/Lihat Catatan]
    E -->|Segment| H[Kelola Segment]
    E -->|Appointment| I[Lihat/Tambah Appointment]
    F --> J[Simpan Perubahan]
    G --> K[Simpan Catatan]
    H --> L[Update Membership Segment]
    I --> M[Integrasi dengan Schedules Service]
    J --> N[Selesai]
    K --> N
    L --> N
    M --> N
    D --> O[Isi Formulir Data Pelanggan]
    O --> P[Simpan Data Baru]
    P --> N
```

### Manajemen Segment

```mermaid
flowchart TD
    A[Mulai] --> B[Lihat Daftar Segment]
    B --> C{Pilih Aksi}
    C -->|Buat Baru| D[Isi Form Segment Baru]
    C -->|Edit| E[Edit Segment]
    C -->|Hapus| F[Konfirmasi Penghapusan]
    C -->|Lihat Anggota| G[Lihat Pelanggan dalam Segment]
    D --> H[Tetapkan Kriteria]
    E --> I[Update Segment]
    G --> J{Pilih Aksi}
    J -->|Tambah Anggota| K[Pilih Pelanggan untuk Ditambahkan]
    J -->|Hapus Anggota| L[Hapus Pelanggan dari Segment]
    H --> M[Simpan Segment Baru]
    I --> N[Simpan Perubahan]
    F -->|Konfirmasi| O[Hapus Segment]
    K --> P[Update Keanggotaan]
    L --> P
    M --> Q[Selesai]
    N --> Q
    O --> Q
    P --> Q
```

## Data Flow Diagram (DFD)

### Level 0 DFD - Customers Service

```
+----------------+       +---------------------+       +----------------+
|                |       |                     |       |                |
|     Admin      +------>+  Customers Service  +------>+   Database     |
|                |       |                     |       |                |
+----------------+       +----------+----------+       +----------------+
                                    |
                                    v
                         +----------+----------+
                         |                     |
                         |  Schedules Service  |
                         |                     |
                         +---------------------+
```

### Level 1 DFD - Customers Service

```
                                  +----------------+
                                  |                |
                  +-------------->+  Customer DB   |
                  |               |                |
                  |               +----------------+
                  |
+----------------+|              +----------------+
|                ||              |                |
|  Admin/Staff   +-------------->+  Segment DB    |
|                |               |                |
+-------+--------+               +----------------+
        |
        |                        +----------------+
        |                        |                |
        +----------------------->+  Customer Note |
        |                        |                |
        |                        +----------------+
        |
        |                        +---------------------+
        |                        |                     |
        +----------------------->+  Schedules Service  |
                                 |                     |
                                 +---------------------+
```

## Entity Relationship Diagram (ERD)

```
+-------------+       +-------------------+       +-------------+
|   Customer  |       |  CustomerSegment  |       |   Segment   |
+-------------+       +-------------------+       +-------------+
| id          |       | id                |       | id          |
| tenant_id   |       | customer_id       |       | tenant_id   |
| name        |       | segment_id        |       | name        |
| email       |<----->| created_at        |<----->| description |
| phone       |       | updated_at        |       | criteria    |
| address     |       +-------------------+       | auto_assign |
| birth_date  |                                   | created_at  |
| gender      |                                   | updated_at  |
| notes       |                                   +-------------+
| credit_limit|                                           ^
| created_at  |                                           |
| updated_at  |       +-------------------+               |
+-------------+       |   CustomerNote    |               |
      ^               +-------------------+               |
      |               | id                |               |
      |               | customer_id       |               |
      |               | note              |               |
      +-------------->| created_by        |               |
                      | created_at        |               |
                      | updated_at        |               |
                      +-------------------+               |
                                                          |
        +---------------------------------------------+   |
        |                                             |   |
+-------------+     +---------------+     +---------------+
| Appointment |     | Employee      |     | Service       |
+-------------+     +---------------+     +---------------+
| id          |     | id            |     | id            |
| customer_id |<--->| name          |<--->| name          |
| employee_id |     | role          |     | description   |
| service_id  |     | phone         |     | duration      |
| date_time   |     | email         |     | price         |
| status      |     | address       |     | required_role |
| notes       |     | created_at    |     | is_active     |
| created_at  |     | updated_at    |     | created_at    |
| updated_at  |     +---------------+     | updated_at    |
+-------------+                           +---------------+
```

## Struktur Tabel Database

### Customer Table

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| tenant_id     | INT           | NOT NULL         | ID tenant (apotek)            |
| name          | VARCHAR(255)  | NOT NULL         | Nama pelanggan                |
| email         | VARCHAR(255)  | UNIQUE           | Email pelanggan               |
| phone         | VARCHAR(20)   | NOT NULL, UNIQUE | Nomor telepon                 |
| address       | TEXT          |                  | Alamat lengkap                |
| birth_date    | DATE          |                  | Tanggal lahir                 |
| gender        | ENUM          |                  | Jenis kelamin (male/female/other) |
| notes         | TEXT          |                  | Catatan umum                  |
| credit_limit  | DECIMAL(12,2) | DEFAULT 0        | Batas kredit pelanggan        |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Segment Table

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| tenant_id     | INT           | NOT NULL         | ID tenant (apotek)            |
| name          | VARCHAR(100)  | NOT NULL         | Nama segment                  |
| description   | TEXT          |                  | Deskripsi segment             |
| criteria      | TEXT          |                  | Kriteria untuk auto-assign    |
| auto_assign   | BOOLEAN       | DEFAULT FALSE    | Otomatis assign pelanggan     |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### CustomerSegment Table

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| customer_id   | INT           | FK, NOT NULL     | Foreign key ke Customer       |
| segment_id    | INT           | FK, NOT NULL     | Foreign key ke Segment        |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### CustomerNote Table

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| customer_id   | INT           | FK, NOT NULL     | Foreign key ke Customer       |
| note          | TEXT          | NOT NULL         | Isi catatan                   |
| created_by    | INT           | FK               | User yang membuat catatan     |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

## API Endpoints

### Customers API

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/customers`              | Mendapatkan daftar pelanggan             | -                            | Array of Customer objects     |
| GET    | `/api/customers/:id`          | Mendapatkan detail pelanggan             | -                            | Customer object               |
| POST   | `/api/customers`              | Membuat pelanggan baru                   | Customer data                | Created Customer object       |
| PUT    | `/api/customers/:id`          | Mengupdate data pelanggan                | Updated Customer data        | Updated Customer object       |
| DELETE | `/api/customers/:id`          | Menghapus pelanggan                      | -                            | Success message               |
| GET    | `/api/customers/:id/notes`    | Mendapatkan catatan pelanggan            | -                            | Array of CustomerNote objects |
| POST   | `/api/customers/:id/notes`    | Menambahkan catatan baru                 | Note content                 | Created CustomerNote object   |

### Segments API

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/segments`               | Mendapatkan daftar segment               | -                            | Array of Segment objects      |
| GET    | `/api/segments/:id`           | Mendapatkan detail segment               | -                            | Segment object                |
| POST   | `/api/segments`               | Membuat segment baru                     | Segment data                 | Created Segment object        |
| PUT    | `/api/segments/:id`           | Mengupdate data segment                  | Updated Segment data         | Updated Segment object        |
| DELETE | `/api/segments/:id`           | Menghapus segment                        | -                            | Success message               |
| GET    | `/api/segments/:id/customers` | Mendapatkan pelanggan dalam segment      | -                            | Array of Customer objects     |
| POST   | `/api/segments/:id/customers` | Menambahkan pelanggan ke segment         | Customer IDs                 | Success message               |
| DELETE | `/api/segments/:id/customers/:customerId` | Menghapus pelanggan dari segment | -                        | Success message               |

### Integration API

| Method | Endpoint                                | Description                                        | Request Body | Response                        |
|--------|----------------------------------------|----------------------------------------------------|--------------|---------------------------------|
| GET    | `/api/integrations/customer-data`      | Mendapatkan data pelanggan berdasarkan ID          | -            | Array of Customer objects       |
| GET    | `/api/integrations/customer/:id/with-appointments` | Mendapatkan pelanggan dengan appointments | -         | Customer with appointments      |
| GET    | `/api/integrations/segments/:id/stats` | Mendapatkan statistik segment                      | -            | Segment statistics              |
| GET    | `/api/integrations/customer/:id/check-delete` | Memeriksa apakah pelanggan bisa dihapus     | -            | Deletion eligibility status     |

## UI Components

### Halaman Pelanggan

Halaman Customers mengikuti standar UI FARMANESIA-EVO dengan skema warna merah-oranye:

- Container berupa card dengan `border-red-100`, background putih, dan `shadow-sm`
- Navigasi horizontal dengan highlight gradient `from-red-600 to-orange-500` untuk halaman aktif
- Hover effect dengan `bg-red-50` dan `text-red-600` untuk item lain

![Halaman Customers](../../assets/customers-page.png)

#### Komponen UI Utama

1. **CustomerCard**
   - Menampilkan informasi dasar pelanggan
   - Tombol aksi: Lihat Detail, Edit, Hapus
   - Badge untuk segment pelanggan

2. **SegmentBadge**
   - Menampilkan kategori segment pelanggan
   - Gradient merah-oranye sesuai tema FARMANESIA-EVO

3. **CustomerForm**
   - Form untuk menambah/edit data pelanggan
   - Validasi input dan handling error

4. **CustomerDetail**
   - Tampilan lengkap informasi pelanggan
   - Tabs untuk berbagai kategori informasi:
     - Info Dasar
     - Catatan
     - Segment
     - Appointment

## Integrasi dengan Modul Lain

### Integrasi dengan Schedules Service

1. **Appointments**
   - Menampilkan dan membuat appointment untuk pelanggan tertentu
   - Memeriksa jadwal yang tersedia

2. **Customer Verification**
   - Memverifikasi data pelanggan saat membuat appointment
   - Memeriksa riwayat appointment sebelumnya

### Integrasi dengan POS Service

1. **Informasi Transaksi**
   - Menampilkan riwayat pembelian pelanggan
   - Melihat total belanja dan frekuensi transaksi

2. **Reward Points**
   - Integrasi dengan sistem reward points
   - Menampilkan poin pelanggan dan riwayat penggunaan
