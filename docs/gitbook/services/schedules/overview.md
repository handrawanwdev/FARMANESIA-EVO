# Schedules Service

Schedules Service bertanggung jawab untuk manajemen jadwal karyawan, layanan yang ditawarkan, dan appointment dengan pelanggan. Modul ini terintegrasi dengan Customers Service untuk validasi dan pengambilan data pelanggan.

## Business Requirements (BRD)

### Tujuan Bisnis
- Mengoptimalkan penjadwalan karyawan apotek
- Menyediakan sistem appointment untuk layanan konsultasi dan layanan lainnya
- Memastikan kapasitas layanan yang tepat untuk setiap shift
- Memberikan transparansi jadwal dan ketersediaan layanan bagi pelanggan

### Kebutuhan Fungsional
1. **Manajemen Karyawan**
   - Pendaftaran data karyawan
   - Penetapan peran dan keahlian
   - Pengaturan jadwal kerja

2. **Penjadwalan Karyawan**
   - Pembuatan jadwal shift (Pagi/Siang/Malam/Libur)
   - Pertukaran jadwal antar karyawan
   - Visualisasi jadwal bulanan

3. **Manajemen Layanan**
   - Pendaftaran jenis layanan (konsultasi, pengukuran tekanan darah, dll)
   - Pengaturan durasi dan harga layanan
   - Penetapan kebutuhan peran karyawan per layanan

4. **Sistem Appointment**
   - Pembuatan janji temu pelanggan
   - Konfirmasi dan pembatalan appointment
   - Pengingat appointment untuk karyawan dan pelanggan

5. **Integrasi dengan Customers Service**
   - Validasi data pelanggan saat pembuatan appointment
   - Pengambilan riwayat appointment pelanggan

## User Flow

### Manajemen Jadwal Karyawan

```mermaid
flowchart TD
    A[Mulai] --> B[Akses Halaman Jadwal]
    B --> C[Pilih Bulan dan Tahun]
    C --> D[Lihat Jadwal Bulanan]
    D --> E{Pilih Aksi}
    E -->|Tambah Jadwal| F[Pilih Tanggal dan Karyawan]
    E -->|Edit Jadwal| G[Pilih Jadwal yang Ada]
    E -->|Hapus Jadwal| H[Konfirmasi Penghapusan]
    F --> I[Pilih Shift: Pagi/Siang/Malam/Libur]
    G --> J[Ubah Detail Jadwal]
    H -->|Konfirmasi| K[Hapus Jadwal]
    I --> L[Simpan Jadwal Baru]
    J --> M[Simpan Perubahan]
    K --> N[Selesai]
    L --> N
    M --> N
```

### Proses Pembuatan Appointment

```mermaid
flowchart TD
    A[Mulai] --> B[Akses Halaman Appointment]
    B --> C[Pilih Layanan]
    C --> D[Pilih Tanggal dan Waktu]
    D --> E[Sistem Cek Ketersediaan]
    E -->|Tersedia| F[Masukkan Data Pelanggan]
    E -->|Tidak Tersedia| G[Pilih Waktu Lain]
    F --> H[Validasi Data dengan Customers Service]
    G --> D
    H -->|Valid| I[Konfirmasi Appointment]
    H -->|Tidak Valid| J[Perbaiki Data Pelanggan]
    I --> K[Kirim Notifikasi]
    J --> H
    K --> L[Selesai]
```

## Data Flow Diagram (DFD)

### Level 0 DFD - Schedules Service

```
+----------------+       +---------------------+       +----------------+
|                |       |                     |       |                |
|     Admin      +------>+  Schedules Service  +------>+   Database     |
|                |       |                     |       |                |
+----------------+       +----------+----------+       +----------------+
        ^                            |
        |                            v
        |                 +----------+----------+
        |                 |                     |
        +-----------------+  Customers Service  |
                          |                     |
                          +---------------------+
```

### Level 1 DFD - Schedules Service

```
                                  +----------------+
                                  |                |
                  +-------------->+  Employee DB   |
                  |               |                |
                  |               +----------------+
                  |
+----------------+|              +----------------+
|                ||              |                |
|  Admin/Staff   +-------------->+  Schedule DB   |
|                |               |                |
+-------+--------+               +----------------+
        |
        |                        +----------------+
        |                        |                |
        +----------------------->+  Service DB    |
        |                        |                |
        |                        +----------------+
        |
        |                        +----------------+
        |                        |                |
        +----------------------->+ Appointment DB |
        |                        |                |
        |                        +----------------+
        |
        |                        +---------------------+
        |                        |                     |
        +----------------------->+  Customers Service  |
                                 |                     |
                                 +---------------------+
```

## Entity Relationship Diagram (ERD)

```
+---------------+       +--------------------+
|   Employee    |       |  EmployeeSchedule  |
+---------------+       +--------------------+
| id            |       | id                 |
| tenant_id     |       | employee_id        |
| name          |<----->| date               |
| role          |       | shift              |
| email         |       | start_time         |
| phone         |       | end_time           |
| address       |       | created_at         |
| user_id       |       | updated_at         |
| status        |       +--------------------+
| created_at    |                ^
| updated_at    |                |
+---------------+                |
                                 |
+---------------+       +--------------------+
|   Service     |       |  ScheduleExchange  |
+---------------+       +--------------------+
| id            |       | id                 |
| tenant_id     |       | requested_by       |
| name          |       | requested_to       |
| description   |       | original_schedule  |
| duration      |       | target_schedule    |
| price         |<------| status             |
| required_role |       | reason             |
| is_active     |       | response_note      |
| created_at    |       | created_at         |
| updated_at    |       | updated_at         |
+------^--------+       +--------------------+
       |
       |
+------+---------+
|   Appointment  |
+----------------+
| id             |
| tenant_id      |
| customer_id    |
| employee_id    |
| service_id     |
| scheduled_date |
| duration       |
| status         |
| notes          |
| created_by     |
| created_at     |
| updated_at     |
+----------------+
        |
        v
+----------------+
|    Customer    |
+----------------+
| id             |
| name           |
| email          |
| phone          |
| ...            |
+----------------+
```

## Struktur Tabel Database

### Employee Table

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| tenant_id     | INT           | NOT NULL         | ID tenant (apotek)            |
| name          | VARCHAR(255)  | NOT NULL         | Nama karyawan                 |
| role          | ENUM          | NOT NULL         | Peran (PHARMACIST, CASHIER, etc.) |
| email         | VARCHAR(255)  | UNIQUE           | Email karyawan                |
| phone         | VARCHAR(20)   | NOT NULL         | Nomor telepon                 |
| address       | TEXT          |                  | Alamat lengkap                |
| user_id       | INT           | FK               | User ID untuk login           |
| status        | ENUM          | DEFAULT 'active' | Status (active, inactive, on_leave) |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### EmployeeSchedule Table

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| employee_id   | INT           | FK, NOT NULL     | Foreign key ke Employee       |
| date          | DATE          | NOT NULL         | Tanggal jadwal                |
| shift         | ENUM          | NOT NULL         | Shift (Pagi, Siang, Malam, Libur) |
| start_time    | TIME          | NOT NULL         | Waktu mulai                   |
| end_time      | TIME          | NOT NULL         | Waktu selesai                 |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Service Table

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| tenant_id     | INT           | NOT NULL         | ID tenant (apotek)            |
| name          | VARCHAR(255)  | NOT NULL         | Nama layanan                  |
| description   | TEXT          |                  | Deskripsi layanan             |
| duration      | INT           | NOT NULL         | Durasi dalam menit            |
| price         | DECIMAL(12,2) | NOT NULL         | Harga layanan                 |
| required_role | ENUM          | NOT NULL         | Peran yang dibutuhkan         |
| is_active     | BOOLEAN       | DEFAULT TRUE     | Status aktif                  |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Appointment Table

| Field          | Type          | Constraints      | Description                    |
|----------------|---------------|------------------|--------------------------------|
| id             | INT           | PK, AUTO_INCREMENT | Primary key                  |
| tenant_id      | INT           | NOT NULL         | ID tenant (apotek)            |
| customer_id    | INT           | FK, NOT NULL     | Foreign key ke Customer       |
| employee_id    | INT           | FK, NOT NULL     | Foreign key ke Employee       |
| service_id     | INT           | FK, NOT NULL     | Foreign key ke Service        |
| scheduled_date | DATETIME      | NOT NULL         | Waktu appointment             |
| duration       | INT           | NOT NULL         | Durasi dalam menit            |
| status         | ENUM          | NOT NULL         | Status (pending, confirmed, cancelled, completed) |
| notes          | TEXT          |                  | Catatan tambahan              |
| created_by     | INT           | FK               | User yang membuat             |
| created_at     | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at     | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### ScheduleExchange Table

| Field            | Type          | Constraints      | Description                    |
|------------------|---------------|------------------|--------------------------------|
| id               | INT           | PK, AUTO_INCREMENT | Primary key                  |
| requested_by     | INT           | FK, NOT NULL     | Karyawan yang request         |
| requested_to     | INT           | FK, NOT NULL     | Karyawan yang diminta         |
| original_schedule| INT           | FK, NOT NULL     | Jadwal asli                   |
| target_schedule  | INT           | FK, NOT NULL     | Jadwal target                 |
| status           | ENUM          | DEFAULT 'pending'| Status (pending, approved, rejected) |
| reason           | TEXT          | NOT NULL         | Alasan pertukaran             |
| response_note    | TEXT          |                  | Catatan respon                |
| created_at       | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at       | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

## API Endpoints

### Employees API

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/employees`              | Mendapatkan daftar karyawan              | -                            | Array of Employee objects     |
| GET    | `/api/employees/:id`          | Mendapatkan detail karyawan              | -                            | Employee object               |
| POST   | `/api/employees`              | Membuat karyawan baru                    | Employee data                | Created Employee object       |
| PUT    | `/api/employees/:id`          | Mengupdate data karyawan                 | Updated Employee data        | Updated Employee object       |
| DELETE | `/api/employees/:id`          | Menghapus karyawan                       | -                            | Success message               |

### Schedules API

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/schedules`              | Mendapatkan jadwal (dengan filter)       | -                            | Array of Schedule objects     |
| GET    | `/api/schedules/:id`          | Mendapatkan detail jadwal                | -                            | Schedule object               |
| POST   | `/api/schedules`              | Membuat jadwal baru                      | Schedule data                | Created Schedule object       |
| PUT    | `/api/schedules/:id`          | Mengupdate jadwal                        | Updated Schedule data        | Updated Schedule object       |
| DELETE | `/api/schedules/:id`          | Menghapus jadwal                         | -                            | Success message               |
| POST   | `/api/schedules/exchange`     | Mengajukan pertukaran jadwal             | Exchange request data        | Created Exchange object       |
| PUT    | `/api/schedules/exchange/:id` | Merespon pertukaran jadwal               | Response data                | Updated Exchange object       |

### Services API

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/services`               | Mendapatkan daftar layanan               | -                            | Array of Service objects      |
| GET    | `/api/services/:id`           | Mendapatkan detail layanan               | -                            | Service object                |
| POST   | `/api/services`               | Membuat layanan baru                     | Service data                 | Created Service object        |
| PUT    | `/api/services/:id`           | Mengupdate layanan                       | Updated Service data         | Updated Service object        |
| DELETE | `/api/services/:id`           | Menghapus layanan                        | -                            | Success message               |

### Appointments API

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/appointments`           | Mendapatkan daftar appointment           | -                            | Array of Appointment objects  |
| GET    | `/api/appointments/:id`       | Mendapatkan detail appointment           | -                            | Appointment object            |
| POST   | `/api/appointments`           | Membuat appointment baru                 | Appointment data             | Created Appointment object    |
| PUT    | `/api/appointments/:id`       | Mengupdate appointment                   | Updated Appointment data     | Updated Appointment object    |
| DELETE | `/api/appointments/:id`       | Menghapus appointment                    | -                            | Success message               |
| PUT    | `/api/appointments/:id/status`| Mengubah status appointment              | Status data                  | Updated Appointment object    |

### Integration API

| Method | Endpoint                                | Description                                        | Request Body | Response                        |
|--------|----------------------------------------|----------------------------------------------------|--------------|---------------------------------|
| GET    | `/api/integrations/customer/:id/appointments` | Mendapatkan appointment untuk customer tertentu | -          | Array of Appointment objects    |
| GET    | `/api/integrations/customer/:id/check` | Memeriksa keberadaan appointment customer          | -            | Appointment check result        |
| GET    | `/api/integrations/customer-data`      | Mendapatkan data customers dari Customer Service   | -            | Array of Customer objects       |
| GET    | `/api/integrations/most-active-customers` | Mendapatkan pelanggan paling aktif              | -            | Array of Customer with counts   |

## UI Components

### Halaman Schedules

Halaman Schedules mengikuti standar UI FARMANESIA-EVO dengan skema warna merah-oranye:

- Container berupa card dengan `border-red-100`, background putih, dan `shadow-sm`
- Navigasi horizontal dengan highlight gradient `from-red-600 to-orange-500` untuk halaman aktif
- Hover effect dengan `bg-red-50` dan `text-red-600` untuk item lain

![Halaman Schedules](../../assets/schedules-page.png)

#### Komponen UI Utama

1. **MonthlySchedule**
   - Tampilan kalender bulanan dengan jadwal karyawan
   - Kode warna berbeda untuk shift: Pagi (biru), Siang (oranye), Malam (ungu), Libur (abu-abu)
   - Interaksi untuk menambah/edit jadwal langsung dari kalender

2. **AppointmentCard**
   - Menampilkan informasi appointment
   - Badge status: pending, confirmed, cancelled, completed
   - Tombol aksi sesuai status

3. **ScheduleForm**
   - Form untuk menambah/edit jadwal karyawan
   - Validasi untuk mencegah konflik jadwal

4. **AppointmentForm**
   - Form untuk membuat/edit appointment
   - Integrasi dengan data pelanggan
   - Pemilihan layanan dan karyawan yang tersedia

## Integrasi dengan Modul Lain

### Integrasi dengan Customers Service

1. **Data Pelanggan**
   - Mencari dan memvalidasi data pelanggan saat pembuatan appointment
   - Mendapatkan detail pelanggan untuk appointment

2. **Verifikasi Ketersediaan**
   - Memeriksa apakah pelanggan memiliki appointment lain yang bertabrakan
   - Mengelola pembatalan appointment pelanggan

### Integrasi dengan POS Service

1. **Pembayaran Layanan**
   - Mengirim data appointment yang telah selesai ke POS untuk diproses pembayarannya
   - Integrasi status pembayaran dengan status appointment
