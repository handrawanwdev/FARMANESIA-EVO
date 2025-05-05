# Standar Modul Purchasing FARMANESIA-EVO

## Struktur Komponen

Untuk menghindari duplikasi kode pada modul purchasing, berikut adalah standar yang perlu diikuti:

### 1. Komponen Bersama (Shared Components)

Seluruh komponen yang digunakan oleh lebih dari satu halaman **harus** ditempatkan di direktori:
```
/modules/purchasing/components/shared/
```

Komponen-komponen yang telah dibuat bersama:
- `PurchasingReportCharts.tsx` - Komponen grafik laporan pembelian

### 2. API Endpoints

Untuk menghindari duplikasi implementasi API, gunakan pola redirect/wrapper:
- Implementasi utama ditempatkan di file khusus (misal: `purchase-orders.ts`)
- File tambahan menggunakan pola redirect (misal: `orders.ts` → mengalihkan ke `purchase-orders.ts`)

### 3. Standar Data & UI

Pertahankan standar berikut untuk konsistensi UI:
- Skema warna red-orange (from-red-600 to-orange-500)
- Card dengan border-red-100 dan latar belakang putih
- Navigasi horizontal dengan tabs
- Pendekatan "Data Mock First" - inisialisasi UI dengan mock data sebelum API calls
- Error resilience - Tampilkan fallback UI jika API gagal

### 4. TypeScript Types

Untuk meningkatkan maintainability dan menghindari error:
- Selalu gunakan tipe data eksplisit untuk state dan props
- Hindari penggunaan `any`
- Definisikan interface untuk model-model data

## Mendeteksi dan Menghindari Duplikasi

1. **Analisis Terlebih Dahulu**: Sebelum membuat komponen baru, periksa apakah sudah ada komponen dengan fungsi serupa
2. **Ekstrak Logika Umum**: Jika ada beberapa komponen dengan perilaku serupa, ekstrak logika umum ke komponen bersama
3. **Gunakan HOC**: Untuk logika kompleks yang digunakan berulang kali, pertimbangkan membuat Higher-Order Component
4. **Centralized State Management**: Gunakan context API untuk state yang digunakan di beberapa komponen

## Refactoring Bertahap

1. Identifikasi area dengan duplikasi tertinggi
2. Buat komponen bersama baru di `/modules/purchasing/components/shared/`
3. Gantikan komponen yang ada dengan komponen bersama, satu per satu
4. Verifikasi perubahan tidak merusak fungsionalitas yang ada

---

Dokumen ini dibuat pada 2025-05-05 sebagai bagian dari inisiatif refactoring untuk mengurangi duplikasi kode.
