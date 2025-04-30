# Pengembalian Barang & Integrasi Finance

Fitur ini memungkinkan pengguna untuk melakukan pengembalian barang (retur) ke supplier dan otomatis terintegrasi dengan modul keuangan untuk pengelolaan kredit supplier. Sistem menggunakan alur relasional dan transaksional untuk memastikan konsistensi data.

![Banner Retur Barang](../assets/images/inventory-return-banner.png)

## Alur Proses

```mermaid
graph TD
    A[Buat retur barang] --> B[Pilih supplier dan produk]
    B --> C[Kirim retur]
    C --> D[Status retur: Dikirim]
    D --> E{Diterima supplier?}
    E -->|Ya| F[Status retur: Selesai]
    E -->|Tidak| G[Status retur: Dibatalkan]
    F --> H[Kredit supplier dibuat]
    G --> I[Produk kembali ke stok]
```

## Cara Menggunakan

### 1. Membuat Retur Baru

1. Buka halaman **Retur Barang** dari navigasi inventory
2. Pilih tab "**Buat Retur Baru**"
3. Isi form retur:
   - Pilih supplier
   - Pilih alasan retur
   - Tambahkan nomor referensi (opsional)
   - Tambahkan catatan (opsional)

### 2. Menambahkan Item Retur

1. Gunakan form pencarian produk
2. Pilih produk yang ingin diretur
3. Tentukan batch/lot number (untuk pelacakan)
4. Tentukan jumlah yang diretur
5. Tambahkan alasan retur untuk item tersebut
6. Klik "+ Tambah" untuk menambahkan ke daftar

### 3. Mengirim Retur

1. Setelah semua item ditambahkan, verifikasi informasi retur
2. Klik tombol "**Kirim Retur**"
3. Konfirmasi pengiriman
4. Status retur akan berubah menjadi "Dikirim"

### 4. Memantau Status Retur

Anda dapat memantau status retur di tab "**Riwayat Retur**":

1. Gunakan filter untuk mencari retur spesifik
2. Klik pada retur untuk melihat detail
3. Dalam halaman detail, Anda dapat melihat:
   - Informasi retur
   - Item yang diretur
   - Riwayat status
   - Status kredit supplier

### 5. Integrasi dengan Keuangan

Setelah supplier mengonfirmasi penerimaan retur:

1. Status retur berubah menjadi "Selesai"
2. Sistem secara otomatis membuat kredit supplier di modul keuangan
3. Nilai kredit sesuai dengan total nilai barang yang diretur
4. Status kredit akan ditampilkan di halaman detail retur
5. Badge status akan menampilkan "Kredit Dibuat" dengan warna hijau

## Integrasi Backend

Fitur ini terintegrasi dengan backend melalui API:

- `POST /api/inventory/returns` - Membuat retur baru
- `GET /api/inventory/returns` - Mendapatkan daftar retur
- `GET /api/inventory/returns/:id` - Mendapatkan detail retur
- `PUT /api/inventory/returns/:id` - Memperbarui status retur
- `DELETE /api/inventory/returns/:id` - Membatalkan retur
- `POST /api/finance/credits` - Membuat kredit supplier

## Struktur Data

### Return Item

```typescript
interface ReturnItem {
  id: string;
  productId: string;
  productName: string;
  productSku?: string;
  batchNumber: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  reason: string;
  notes?: string;
}
```

### Integration Status

```typescript
enum IntegrationStatus {
  PENDING = 'pending',
  PROCESSED = 'processed',
  FAILED = 'failed',
  CANCELED = 'canceled'
}
```

## Keuntungan Fitur

- **Integrasi otomatis**: Menghubungkan inventory dan keuangan
- **Pelacakan lengkap**: Memberikan visibilitas penuh atas status retur
- **Konsistensi data**: Memastikan nilai retur dan kredit tetap konsisten
- **Audit trail**: Merekam semua perubahan status dan aktivitas

## Catatan Penting

- Kredit supplier hanya dibuat jika status retur berubah menjadi "Selesai"
- Jika retur dibatalkan, kredit supplier tidak akan dibuat
- Jika terjadi kesalahan dalam pembuatan kredit, Anda dapat mencoba ulang dari halaman detail
- Setiap perubahan status retur dan kredit dicatat dalam audit log untuk transparansi
