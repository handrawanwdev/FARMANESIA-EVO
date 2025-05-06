# Sistem Peringkat Kredit Apotek FARMANESIA-EVO

## Ringkasan

Sistem Peringkat Kredit Apotek adalah modul terintegrasi dalam FARMANESIA-EVO yang dirancang untuk menilai kesehatan finansial apotek dan memberikan rekomendasi kredit berbasis data. Sistem ini menganalisis berbagai metrik keuangan, menghasilkan skor kredit, grade, dan rekomendasi pembiayaan untuk mendukung keputusan pemberian pinjaman P2P dan pembiayaan inventaris.

## Fitur Utama

### Frontend

1. **Visualisasi Skor Kredit**
   - Tampilan visual skor kredit dengan skala 0-100
   - Indikator grade (A+, A, B+, B, C+, C, D+, D)
   - Kode warna berdasarkan tingkat risiko (rendah, sedang, tinggi)

2. **Analisis Metrik Finansial**
   - Detail 7 metrik keuangan utama dengan skor dan bobot
   - Indikator tren untuk setiap metrik (naik, stabil, turun)
   - Status kualitas untuk setiap metrik (excellent, good, fair, poor, critical)

3. **Mesin Rekomendasi Pinjaman**
   - Batas maksimum pinjaman yang disarankan
   - Rentang suku bunga yang direkomendasikan
   - Rekomendasi tertulis berdasarkan profil risiko

4. **Pelacakan Skor Historis**
   - Grafik tren skor kredit selama 6 bulan terakhir
   - Analisis perubahan skor dari waktu ke waktu

5. **Panduan Penilaian**
   - Penjelasan metodologi penilaian
   - Faktor-faktor yang mempengaruhi skor
   - Saran untuk meningkatkan peringkat kredit

6. **Fungsi Penghitungan Ulang**
   - Tombol untuk memaksa penghitungan ulang peringkat kredit
   - Pembaruan data secara real-time

### Backend

1. **API Endpoint**
   - GET untuk mengambil data peringkat kredit
   - POST untuk memicu penghitungan ulang peringkat kredit
   - Otentikasi dan otorisasi untuk keamanan data

2. **Engine Perhitungan Kredit**
   - Algoritma penilaian berdasarkan standar perbankan dan multifinance
   - Bobot berbeda untuk berbagai metrik keuangan
   - Kalibrasi model berdasarkan karakteristik bisnis apotek

3. **Integrasi Database**
   - Model data untuk menyimpan skor, metrik, dan riwayat
   - Relasi antar entitas untuk analisis komprehensif
   - Migrasi untuk pembuatan struktur database

4. **Mekanisme Fallback**
   - Pendekatan "Data Mock First" untuk ketahanan sistem
   - Sistem tetap berfungsi bahkan jika database bermasalah

## Arsitektur Teknis

### Frontend Architecture

```
Components/
├── partner-admin/
│   ├── PharmacyCreditRating.tsx  # Komponen utama sistem peringkat kredit
│   └── PharmacyAnalytics.tsx     # Komponen analitik terkait
├── ...
pages/
├── partner-admin/
│   ├── partners/
│   │   └── [id].tsx              # Halaman detail partner dengan tab Keuangan
│   └── ...
```

#### Alur Data di Frontend

1. User membuka halaman detail partner dan mengklik tab "Keuangan"
2. Komponen `PharmacyCreditRating` dipanggil dengan parameter pharmacyId
3. Komponen melakukan fetch data dari API dengan credentials
4. Data ditampilkan dalam format visual dan tekstual
5. Jika API gagal, sistem menggunakan data mock sebagai fallback
6. User dapat memicu penghitungan ulang menggunakan tombol "Hitung Ulang"

### Backend Architecture

```
pages/api/
├── partner-admin/
│   ├── pharmacy-credit-rating.ts  # API endpoint untuk sistem kredit
│   └── ...
server/sequelize/
├── models/
│   ├── pharmacy-credit-rating.js  # Model data utama rating kredit
│   ├── credit-metric.js           # Model untuk metrik kredit
│   ├── credit-rating-history.js   # Model untuk riwayat skor kredit
│   └── pharmacy.js                # Model data apotek dengan metrik finansial
├── migrations/
│   ├── 20250506110000-create-pharmacy-credit-rating.js
│   ├── 20250506110100-create-credit-metrics.js
│   └── 20250506110200-create-credit-rating-history.js
```

#### Alur Data di Backend

1. Request diterima oleh API endpoint
2. Autentikasi dan otorisasi dilakukan dengan getServerSession
3. Untuk GET request:
   - Sistem mencoba mengambil data kredit dari database
   - Jika data tidak ada, sistem menghitung skor baru
   - Data dikembalikan ke client
4. Untuk POST request:
   - Sistem memicu penghitungan ulang skor kredit
   - Skor baru disimpan ke database dan dikembalikan ke client
5. Jika terjadi error, sistem menggunakan mock data sebagai fallback

## Database Structure

### Entity Relationship Diagram (ERD)

```
+---------------------+       +----------------------+
|    Pharmacy         |       | PharmacyCreditRating |
+---------------------+       +----------------------+
| id (PK)             |       | id (PK)              |
| name                |       | pharmacyId (FK)      |
| type                |       | overallScore         |
| status              |       | grade                |
| monthlyRevenue      |<----->| riskLevel            |
| profitMargin        |       | maxLoanAmount        |
| inventoryTurnover   |       | interestRateMin      |
| totalAssets         |       | interestRateMax      |
| totalLiabilities    |       | recommendation       |
| cashFlow            |       | lastUpdated          |
| businessAge         |       | nextReviewDate       |
| paymentHistoryScore |       | status               |
| hasDefaulted        |       +----------------------+
+---------------------+               |
                                      |
                                      |
+----------------------+      +----------------------+
| CreditRatingHistory  |      | CreditMetric         |
+----------------------+      +----------------------+
| id (PK)              |      | id (PK)              |
| creditRatingId (FK)  |      | creditRatingId (FK)  |
| date                 |<-----| name                 |
| score                |      | value                |
| grade                |      | numericValue         |
| riskLevel            |      | weight               |
| reason               |      | score                |
+----------------------+      | maxScore             |
                              | description          |
                              | trend                |
                              | status               |
                              +----------------------+
```

### Struktur Tabel

1. **Pharmacy**
   - Tabel ini menyimpan data apotek termasuk metrik keuangan utama
   - Primary Key: `id` (UUID)
   - Columns: name, type, status, monthlyRevenue, profitMargin, dll.

2. **PharmacyCreditRating**
   - Tabel ini menyimpan hasil penilaian kredit untuk apotek
   - Primary Key: `id` (UUID)
   - Foreign Key: `pharmacyId` referensi ke Pharmacy.id
   - Columns: overallScore, grade, riskLevel, maxLoanAmount, dll.

3. **CreditMetric**
   - Tabel ini menyimpan metrik individu yang digunakan dalam perhitungan
   - Primary Key: `id` (UUID)
   - Foreign Key: `creditRatingId` referensi ke PharmacyCreditRating.id
   - Columns: name, value, numericValue, weight, score, dll.

4. **CreditRatingHistory**
   - Tabel ini melacak perubahan skor kredit dari waktu ke waktu
   - Primary Key: `id` (UUID)
   - Foreign Key: `creditRatingId` referensi ke PharmacyCreditRating.id
   - Columns: date, score, grade, riskLevel, reason

## Data Flow Diagram (DFD)

### Level 0 (Context Diagram)

```
+----------------+          +-----------------------+           +----------------+
|                |  Request |                       | Response  |                |
| Admin/Manager  +--------->+  Credit Rating System +---------->+ Admin/Manager  |
|                |          |                       |           |                |
+----------------+          +-----------------------+           +----------------+
                                      ^   |
                                      |   |
                                      |   v
                            +---------+-----------+
                            |                     |
                            |      Database       |
                            |                     |
                            +---------------------+
```

### Level 1 DFD

```
                         +------------------+
                         |                  |
                         | Authentication & |
                         |  Authorization   |
                         |                  |
                         +-------+----------+
                                 |
                                 v
+----------------+     +--------------------+     +------------------+
|                |     |                    |     |                  |
| Admin/Manager  +---->+ API Endpoint       +---->+ Credit Score     |
|                |     | (GET/POST)         |     | Calculation      |
+----------------+     +--------------------+     +------------------+
                              |  ^                       |
                              |  |                       |
                              v  |                       v
                         +----------------+       +------------------+
                         |                |       |                  |
                         | Frontend UI    |       | Data Storage     |
                         | Components     |       | Services         |
                         |                |       |                  |
                         +----------------+       +------------------+
                                                        |
                                                        v
                                                  +-------------+
                                                  |             |
                                                  |  Database   |
                                                  |             |
                                                  +-------------+
```

## API Reference

### GET `/api/partner-admin/pharmacy-credit-rating`

Mengambil data peringkat kredit apotek.

**Query Parameters:**
- `pharmacyId` (required): ID apotek yang ingin diambil data kreditnya

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid-string",
    "pharmacyId": "pharmacy-uuid",
    "overallScore": 78.5,
    "grade": "B+",
    "riskLevel": "Low",
    "maxLoanAmount": 587500000,
    "interestRateMin": 7,
    "interestRateMax": 9,
    "interestRateRange": "7% - 9%",
    "recommendation": "Apotek ini memiliki profil keuangan yang cukup kuat...",
    "lastUpdated": "2025-05-06T11:30:00Z",
    "nextReviewDate": "2025-08-06T11:30:00Z",
    "status": "active",
    "metrics": [
      {
        "id": "metric-uuid",
        "name": "Pendapatan Bulanan",
        "value": "Rp 235.000.000",
        "numericValue": 235000000,
        "weight": 0.2,
        "score": 8,
        "maxScore": 10,
        "description": "Pendapatan rata-rata bulanan farmasi",
        "trend": "up",
        "status": "good"
      },
      // ... more metrics
    ],
    "history": [
      {
        "date": "2025-01-01T00:00:00Z",
        "score": 76.2
      },
      // ... more history entries
    ]
  }
}
```

**Error Responses:**
- 400: Missing or invalid pharmacy ID
- 401: Unauthorized (not authenticated)
- 403: Insufficient permissions (not admin)
- 500: Internal server error

### POST `/api/partner-admin/pharmacy-credit-rating`

Memicu penghitungan ulang peringkat kredit apotek.

**Query Parameters:**
- `pharmacyId` (required): ID apotek yang ingin dihitung ulang peringkat kreditnya

**Response:**
```json
{
  "success": true,
  "message": "Credit rating recalculated successfully",
  "data": {
    // Same structure as GET response
  }
}
```

**Error Responses:**
- Same as GET endpoint

## Perhitungan Skor Kredit

### Metrik yang Digunakan

1. **Pendapatan Bulanan** (20% bobot)
   - Skor lebih tinggi untuk pendapatan lebih besar
   - Rentang: > 500 juta (skor 10) hingga ≤ 50 juta (skor 2)

2. **Margin Keuntungan** (15% bobot)
   - Skor lebih tinggi untuk margin lebih besar
   - Rentang: > 30% (skor 10) hingga ≤ 10% (skor 2)

3. **Perputaran Persediaan** (10% bobot)
   - Skor lebih tinggi untuk perputaran lebih cepat
   - Rentang: > 12x per tahun (skor 10) hingga ≤ 4x per tahun (skor 2)

4. **Rasio Hutang terhadap Aset** (20% bobot)
   - Skor lebih tinggi untuk rasio lebih rendah
   - Rentang: < 30% (skor 10) hingga ≥ 60% (skor 2)

5. **Arus Kas** (15% bobot)
   - Skor lebih tinggi untuk arus kas lebih besar
   - Rentang: > 100 juta (skor 10) hingga ≤ 10 juta (skor 2)

6. **Usia Bisnis** (10% bobot)
   - Skor lebih tinggi untuk bisnis lebih lama beroperasi
   - Rentang: > 10 tahun (skor 10) hingga ≤ 1 tahun (skor 2)

7. **Riwayat Pembayaran** (10% bobot)
   - Skor lebih tinggi untuk riwayat pembayaran lebih baik
   - Skala 0-100 dibagi 10 untuk menghasilkan skor 0-10
   - Penalti untuk riwayat gagal bayar

### Penentuan Grade dan Risiko

Skor akhir (0-100) menentukan:

| Skor        | Grade | Risiko | Bunga           | Pinjaman Maks       |
|-------------|-------|--------|-----------------|---------------------|
| ≥ 90        | A+    | Rendah | 5% - 7%         | 5x pendapatan bulanan |
| ≥ 80        | A     | Rendah | 6% - 8%         | 4x pendapatan bulanan |
| ≥ 70        | B+    | Rendah | 7% - 9%         | 3x pendapatan bulanan |
| ≥ 60        | B     | Sedang | 8% - 10%        | 2.5x pendapatan bulanan |
| ≥ 50        | C+    | Sedang | 9% - 12%        | 2x pendapatan bulanan |
| ≥ 40        | C     | Sedang | 10% - 14%       | 1.5x pendapatan bulanan |
| ≥ 30        | D+    | Tinggi | 12% - 16%       | 1x pendapatan bulanan |
| < 30        | D     | Tinggi | 14% - 18%       | 0.5x pendapatan bulanan |

Batas pinjaman maksimal adalah 1 miliar Rupiah.

## Instalasi dan Penggunaan

### Migrasi Database

Untuk membuat struktur tabel yang diperlukan:

```bash
npx sequelize-cli db:migrate
```

### Testing API

Script testing API tersedia untuk memverifikasi fungsionalitas:

```bash
node scripts/test-credit-rating-api.js
```

## Integrasi dengan Modul Lain

- **Modul Inventory**: Mendukung pembiayaan inventaris berdasarkan peringkat kredit
- **Modul Finance**: Menyediakan data finansial untuk perhitungan skor kredit
- **Modul Partner Admin**: Menampilkan skor kredit pada halaman detail partner

## Pengembangan Masa Depan

- Integrasi dengan sumber data eksternal (SLIK, BI Checking)
- Penerapan machine learning untuk meningkatkan akurasi penilaian
- Notifikasi otomatis untuk perubahan signifikan pada skor kredit
- Dasbor khusus untuk pemantauan tren skor kredit di semua apotek

---

Dokumentasi ini dapat diupdate sesuai dengan perkembangan sistem peringkat kredit apotek. Terakhir diperbarui: 6 Mei 2025.
