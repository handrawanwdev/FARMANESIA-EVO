# Proses Free Trial (Dokumentasi Terperinci)

## 1. Struktur Model Data FreeTrial

```javascript
FreeTrial {
  id: UUID Primary Key,
  partnerId: UUID Foreign Key,
  subscriptionPackageId: UUID Foreign Key,
  startDate: Date,
  endDate: Date,
  status: Enum ('active', 'expiring', 'expired', 'converted'),
  convertedToSubscription: Boolean (default: false),
  conversionDate: Date (nullable),
  notes: Text (nullable),
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

## 2. Aturan Bisnis untuk Free Trial

### 2.1 Durasi Free Trial
- Durasi standard: 30 hari dari tanggal registrasi
- Durasi maksimum: 45 hari (untuk kasus khusus dengan persetujuan admin)
- Durasi minimum: 7 hari
- Perpanjangan tidak diperbolehkan kecuali dengan persetujuan direktur

### 2.2 Aturan Status Free Trial
- **Active**: Free trial sedang berjalan dan masih lebih dari 5 hari tersisa
- **Expiring**: Free trial akan berakhir dalam 5 hari atau kurang
- **Expired**: Tanggal akhir free trial sudah terlewati
- **Converted**: Free trial telah dikonversi menjadi langganan berbayar

### 2.3 Pembatasan Free Trial
- Satu partner hanya boleh mendapatkan satu kali free trial
- Verifikasi dilakukan berdasarkan:
  - Email domain (untuk mencegah penggunaan multiple email dari domain yang sama)
  - Nomor telepon (untuk mencegah penggunaan multiple account dengan telepon yang sama)
  - Alamat farmasi (untuk mencegah pendaftaran ulang farmasi yang sama)

## 3. Proses Lengkap Siklus Free Trial

### 3.1 Pendaftaran Free Trial

```
STEP 1: Validasi data pendaftaran
  1.1. Validasi kelengkapan data partner (nama, email, telepon, alamat)
  1.2. Validasi apakah partner sudah ada di sistem
  1.3. Cek apakah partner pernah mendaftar free trial sebelumnya
       - Query FreeTrial WHERE partner.email domain = domain yang sama
       - Query FreeTrial WHERE partner.phone = phone yang sama
       - Query FreeTrial WHERE SIMILARITY(partner.address, address baru) > 0.8
  1.4. Validasi subscriptionPackageId valid

STEP 2: Persiapkan data free trial baru
  2.1. Set startDate = tanggal hari ini
  2.2. Hitung endDate = startDate + 30 hari
  2.3. Set status = 'active'
  2.4. Set convertedToSubscription = false

STEP 3: Buat akun partner dan free trial
  3.1. Begin transaction
  3.2. Buat record baru di tabel Partners
  3.3. Buat record baru di tabel FreeTrials
  3.4. Commit transaction jika berhasil

STEP 4: Siapkan akses sistem
  4.1. Generate credentials user baru
  4.2. Set role = 'PARTNER_ADMIN'
  4.3. Aktifkan akses ke modul-modul sistem sesuai package free trial
  4.4. Generate API keys jika diperlukan

STEP 5: Notifikasi dan onboarding
  5.1. Kirim email selamat datang dengan detail akses
  5.2. Kirim notifikasi ke tim onboarding untuk follow-up
  5.3. Jadwalkan email reminder untuk konversi:
       - H+7: Email pengenalan fitur premium
       - H+15: Email pengingat setengah periode trial
       - H+25: Email pengingat 5 hari sebelum berakhir
       - H+30: Email pengingat trial berakhir
```

### 3.2 Update Status Free Trial (Otomatis)

```
STEP 1: Jalankan cron job harian
  1.1. Schedule cron job untuk berjalan setiap pukul 00:05 WIB
  1.2. Fungsi updateFreeTrialStatuses() dieksekusi

STEP 2: Identifikasi free trials yang perlu diupdate
  2.1. Query free trials dengan status='active' atau status='expiring'
  2.2. Hitung daysLeft untuk setiap free trial

STEP 3: Update status berdasarkan daysLeft
  3.1. Begin batch transaction
  3.2. Untuk setiap free trial:
       - Jika daysLeft <= 0, update status='expired'
       - Jika daysLeft <= 5, update status='expiring'
       - Jika daysLeft > 5, status tetap 'active'
  3.3. Commit batch transaction jika berhasil

STEP 4: Kirim notifikasi
  4.1. Untuk free trials yang baru menjadi 'expiring':
       - Kirim email pengingat masa trial akan segera berakhir
       - Kirim notifikasi ke tim sales untuk follow-up konversi
  4.2. Untuk free trials yang baru menjadi 'expired':
       - Kirim email notifikasi trial berakhir
       - Kirim info penawaran diskon konversi
       - Tambahkan ke daftar follow-up tim sales
```

### 3.3 Konversi Free Trial ke Langganan Berbayar

```
STEP 1: Validasi status free trial
  1.1. Pastikan free trial dalam status 'active', 'expiring', atau 'expired'
  1.2. Pastikan free trial belum dikonversi (convertedToSubscription = false)
  1.3. Validasi partnerId valid dan aktif

STEP 2: Validasi data konversi
  2.1. Pastikan subscriptionPackageId valid
  2.2. Validasi billingCycle ('monthly' atau 'yearly')
  2.3. Validasi paymentMethod valid
  2.4. Hitung amount berdasarkan package dan billingCycle

STEP 3: Buat invoice untuk langganan
  3.1. Begin transaction
  3.2. Buat invoice baru dengan status='pending'
  3.3. Set periodStart = hari setelah trial.endDate atau tanggal hari ini (mana yang lebih akhir)
  3.4. Hitung periodEnd berdasarkan billingCycle
  3.5. Generate invoiceNumber
  
STEP 4: Update status free trial
  4.1. Update free trial status='converted'
  4.2. Set convertedToSubscription = true
  4.3. Set conversionDate = tanggal hari ini
  4.4. Commit transaction jika berhasil

STEP 5: Notifikasi dan tindak lanjut
  5.1. Kirim invoice ke partner melalui email
  5.2. Kirim instruksi pembayaran sesuai paymentMethod
  5.3. Notifikasi tim finance tentang konversi
  5.4. Update dashboard admin dengan konversi baru
```

## 4. API Endpoints Detail untuk Free Trial

### 4.1 GET /api/billing/free-trials

**Request**:
```
Query Parameters:
- page: number (default: 1)
- limit: number (default: 10)
- status: string (optional) - Filter berdasarkan status
- partnerId: string (optional) - Filter berdasarkan partner
- sort: string (optional) - Field untuk pengurutan (default: 'startDate')
- order: string (optional) - Urutan ('asc' atau 'desc', default: 'desc')
```

**Authentication**:
```
- Metode: getServerSession (NextAuth)
- Role yang diizinkan: ['ADMIN', 'SALES_MANAGER']
```

**Response Success (200)**:
```json
{
  "freeTrials": [
    {
      "id": "ft-uuid",
      "partnerId": "partner-uuid",
      "partnerName": "Apotek Sehat Sejahtera",
      "planType": "Professional",
      "startDate": "2025-04-08",
      "endDate": "2025-05-08",
      "daysLeft": 12,
      "status": "active",
      "createdAt": "2025-04-08T10:15:30Z",
      "updatedAt": "2025-04-08T10:15:30Z"
    },
    // Additional free trials...
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalItems": 23,
    "itemsPerPage": 10
  },
  "statistics": {
    "activeTrials": 18,
    "expiringTrials": 3,
    "expiredTrials": 2,
    "convertedTrials": 15,
    "conversionRate": 68
  }
}
```

**Response Error (401)**:
```json
{
  "error": "Unauthorized",
  "message": "Authentication required to access this resource",
  "code": "UNAUTHORIZED"
}
```

### 4.2 POST /api/billing/free-trials/:id/convert

**Request**:
```
Path Parameters:
- id: string (required) - ID free trial yang akan dikonversi

Request Body:
{
  "subscriptionPackageId": string (required) - ID paket langganan yang dipilih
  "billingCycle": string (required) - Siklus penagihan ('monthly' atau 'yearly')
  "paymentMethod": string (required) - Metode pembayaran
  "promoCode": string (optional) - Kode promo jika ada
}
```

**Authentication**:
```
- Metode: getServerSession (NextAuth)
- Role yang diizinkan: ['ADMIN', 'SALES_MANAGER', 'PARTNER_ADMIN']
```

**Response Success (200)**:
```json
{
  "success": true,
  "message": "Free trial converted to paid subscription successfully",
  "freeTrial": {
    "id": "ft-uuid",
    "status": "converted",
    "convertedToSubscription": true,
    "conversionDate": "2025-05-08T13:45:22Z"
  },
  "invoice": {
    "id": "invoice-uuid",
    "invoiceNumber": "INV-20250508-5678",
    "partnerId": "partner-uuid",
    "partnerName": "Apotek Sehat Sejahtera",
    "subscriptionPackage": "Professional",
    "amount": 299000,
    "status": "pending",
    "dueDate": "2025-05-22T00:00:00Z"
  }
}
```

**Response Error (400)**:
```json
{
  "error": "Bad Request",
  "message": "Free trial has already been converted",
  "code": "TRIAL_ALREADY_CONVERTED"
}
```

## 5. Implementasi Monitoring Free Trial

### 5.1 Dashboard Monitoring

Dashboard khusus untuk monitoring free trial harus mencakup:

1. **Metrik Agregat**:
   - Total free trials aktif
   - Jumlah trial yang akan berakhir dalam 5 hari
   - Jumlah trial yang berakhir minggu ini
   - Tingkat konversi (conversion rate)

2. **Tabel Monitoring**:
   - Daftar semua free trials dengan status dan jumlah hari tersisa
   - Informasi kontak partner untuk follow-up
   - Tombol action untuk konversi langsung

3. **Grafik Visualisasi**:
   - Trend konversi mingguan/bulanan
   - Distribusi free trials berdasarkan status
   - Distribusi berdasarkan paket langganan yang dipilih

4. **Sistem Notifikasi**:
   - Alert untuk trial yang akan berakhir dalam 48 jam
   - Notifikasi saat status trial berubah
   - Laporan konversi harian dikirim ke tim sales

### 5.2 Strategi Follow-up Konversi

1. **Timeline Follow-up**:
   - **Hari ke-7**: Email pengenalan fitur premium dengan testimoni
   - **Hari ke-15**: Panggilan telepon untuk review penggunaan dan feedback
   - **Hari ke-20**: Email dengan penawaran khusus untuk early conversion
   - **Hari ke-25**: Email pengingat 5 hari sebelum berakhir, highlight fitur premium
   - **Hari ke-28**: Panggilan telepon follow-up terakhir
   - **Hari ke-30**: Email pengingat hari terakhir dengan final offer
   - **Hari ke-35**: Email re-engagement untuk trial yang expired

2. **Penawaran Konversi**:
   - Diskon 10% untuk konversi sebelum hari ke-20
   - Free training/onboarding untuk konversi yearly billing
   - Bundle package dengan fitur premium tambahan
   - Garansi kepuasan 30 hari untuk langganan tahunan

3. **Talking Points untuk Tim Sales**:
   - ROI berdasarkan ukuran dan jenis apotek
   - Perbandingan dengan solusi kompetitor
   - Success stories dari partner yang sudah berlangganan
   - Demo fitur premium yang tidak tersedia di free trial

### 5.3 Indikator Kinerja Utama (KPI)

1. **Trial Conversion Rate**:
   - Target minimum: 50%
   - Target optimal: 65% - 70%
   - Segmentasi berdasarkan sumber pendaftaran, ukuran apotek, dan paket

2. **Time to Conversion**:
   - Rata-rata hari dari pendaftaran hingga konversi
   - Target: Kurang dari 25 hari (sebelum status "expiring")

3. **Churn Prevention**:
   - Follow-up rate untuk trial expired (min. 90%)
   - Re-engagement rate untuk trial expired (target: 20%)

4. **Upsell Metrics**:
   - Persentase konversi ke paket yang lebih tinggi dari free trial
   - Persentase konversi ke yearly billing vs monthly billing
