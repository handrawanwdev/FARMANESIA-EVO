# API Peringkat Kredit Apotek

Dokumentasi ini mencakup endpoint API yang digunakan dalam sistem peringkat kredit apotek di FARMANESIA-EVO.

## Endpoint Utama

### GET `/api/partner-admin/pharmacy-credit-rating`

Endpoint ini digunakan untuk mengambil data peringkat kredit apotek berdasarkan ID apotek.

#### Autentikasi

- Endpoint ini mengharuskan user terautentikasi
- Hanya user dengan role `ADMIN` atau `SUPER_ADMIN` yang dapat mengakses

#### Query Parameters

| Parameter | Tipe | Deskripsi | Required |
|-----------|------|-----------|----------|
| pharmacyId | string | ID dari apotek yang ingin diambil data kredit-nya | Ya |

#### Response

**200 OK**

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
      // ... metrics lainnya
    ],
    "history": [
      {
        "date": "2025-01-01T00:00:00Z",
        "score": 76.2
      },
      // ... entri history lainnya
    ]
  }
}
```

**Error Responses**

| Status | Deskripsi |
|--------|-----------|
| 400 | ID apotek tidak ada atau tidak valid |
| 401 | User tidak terautentikasi |
| 403 | User tidak memiliki izin yang cukup |
| 500 | Error internal server |

### POST `/api/partner-admin/pharmacy-credit-rating`

Endpoint ini digunakan untuk memicu penghitungan ulang peringkat kredit apotek.

#### Autentikasi

- Endpoint ini mengharuskan user terautentikasi
- Hanya user dengan role `ADMIN` atau `SUPER_ADMIN` yang dapat mengakses

#### Query Parameters

| Parameter | Tipe | Deskripsi | Required |
|-----------|------|-----------|----------|
| pharmacyId | string | ID dari apotek yang ingin dihitung ulang peringkat kredit-nya | Ya |

#### Response

**200 OK**

```json
{
  "success": true,
  "message": "Credit rating recalculated successfully",
  "data": {
    // Data struktur sama dengan endpoint GET
  }
}
```

**Error Responses**

| Status | Deskripsi |
|--------|-----------|
| 400 | ID apotek tidak ada atau tidak valid |
| 401 | User tidak terautentikasi |
| 403 | User tidak memiliki izin yang cukup |
| 500 | Error internal server |

## Implementasi

Endpoint API mengimplementasikan pola "Data Mock First" dengan pendekatan sebagai berikut:

1. Mencoba mengambil data dari database
2. Jika tidak ada data, sistem mencoba menghitung skor kredit berdasarkan data keuangan apotek
3. Jika terjadi error atau tidak ada data keuangan, sistem menggunakan data mock yang telah didefinisikan

Berikut adalah urutan alur data pemrosesan:

```
GET/POST Request -> Autentikasi -> Otorisasi -> 
Cek Database -> Hitung Skor (jika perlu) -> 
Simpan ke Database -> Kembalikan Response
```

## Keamanan

API ini mengimplementasikan beberapa lapisan keamanan:

1. **Autentikasi:** Menggunakan `getServerSession` dari NextAuth.js untuk validasi session
2. **Otorisasi:** Memeriksa peran pengguna (`ADMIN` atau `SUPER_ADMIN`)
3. **Validasi Input:** Memastikan parameter `pharmacyId` valid dan tidak kosong

## Integrasi dengan Frontend

Komponen frontend `PharmacyCreditRating.tsx` melakukan fetch data dari API ini dengan mengirim kredensial sesi:

```typescript
const response = await fetch(`/api/partner-admin/pharmacy-credit-rating?pharmacyId=${pharmacyId}`, {
  credentials: 'include', // Menyertakan cookie sesi
});
```

## Error Handling

API menerapkan error handling yang komprehensif untuk berbagai kasus:

1. **Login Error:** Jika pengguna tidak terautentikasi (401)
2. **Permission Error:** Jika pengguna tidak memiliki izin (403)
3. **Validation Error:** Jika parameter tidak valid (400)
4. **Server Error:** Kesalahan internal (500)

Semua error dicatat menggunakan module `logger` untuk kemudahan debugging.

## Performa

API endpoint dioptimalkan untuk performa:

1. Caching hasil perhitungan kredit untuk mengurangi komputasi berulang
2. Penggunaan indeks database untuk mempercepat pencarian
3. Perhitungan yang berat hanya dilakukan ketika diperlukan (lazy loading)

## Pengujian

Untuk menguji API ini, gunakan script test yang disediakan:

```bash
node scripts/test-credit-rating-api.js
```

Script ini akan memandu Anda melalui proses pengujian endpoint GET dan POST.
