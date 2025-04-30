# Penerimaan Barang & Integrasi PO

Fitur ini memungkinkan pengguna untuk melakukan penerimaan barang dengan lebih efisien melalui integrasi dengan Purchase Order (PO). Saat pengguna memilih PO pada halaman penerimaan barang, semua item dari PO tersebut akan otomatis muncul di kartu item penerimaan.

![Banner Penerimaan Barang](../assets/images/inventory-receive-banner.png)

## Alur Proses

```mermaid
graph TD
    A[Pilih PO dari daftar] --> B[Item PO otomatis dimuat]
    B --> C[Edit detail item bila perlu]
    C --> D[Simpan penerimaan barang]
    D --> E[PO diupdate status: Received]
    E --> F[Stok diperbarui]
    F --> G[Faktur pembelian dibuat]
```

## Cara Menggunakan

### 1. Memilih Purchase Order

1. Buka halaman **Penerimaan Barang** dari navigasi inventory
2. Pada form penerimaan, klik dropdown **Purchase Order**
3. Pilih PO yang ingin diterima dari daftar
4. Sistem akan otomatis mengisi:
   - Nama supplier
   - Nomor PO
   - Item-item dari PO (terlihat pada kartu item)

### 2. Menyesuaikan Item Penerimaan

Setelah memilih PO, Anda dapat:

- Menyesuaikan **jumlah** yang diterima (default: jumlah pada PO)
- Menambahkan **nomor batch** (default: auto-generated)
- Mengatur **tanggal kadaluarsa** (default: 12 bulan dari tanggal sekarang)
- Menyesuaikan **harga satuan** jika berbeda dari PO

Item yang berasal dari PO akan ditandai dengan label "**Dari PO: [no_po]**" pada tabel item.

### 3. Menambahkan Item Manual

Jika ada item tambahan yang tidak ada di PO:

1. Gunakan form pencarian produk di atas tabel item
2. Pilih produk yang ingin ditambahkan
3. Item akan ditambahkan ke tabel dengan nilai default

### 4. Menyimpan Penerimaan Barang

1. Setelah selesai, klik tombol "**Simpan**"
2. Sistem akan memproses:
   - Menyimpan data penerimaan
   - Memperbarui stok produk
   - Membuat riwayat pergerakan stok
   - Memperbarui status PO menjadi "received"
   - Membuat faktur pembelian di modul keuangan
   - Menyarankan pembaruan harga jual produk (jika perlu)

## Integrasi Backend

Fitur ini terintegrasi secara end-to-end dengan backend melalui API:

- `GET /api/purchasing/orders` - Mendapatkan daftar PO yang tersedia
- `GET /api/purchasing/orders/:id` - Mendapatkan detail PO beserta item
- `POST /api/inventory/receipts` - Menyimpan penerimaan barang
- `PUT /api/purchasing/orders/:id` - Memperbarui status PO

## Struktur Data

### Purchase Order Item

```typescript
interface PurchaseOrderItem {
  id: string;
  productId: string;
  productName: string;
  productSku?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  tax?: number;
  discount?: number;
  total: number;
  unit?: string;
}
```

### Receipt Item

```typescript
interface ReceiptItem {
  id: string;
  productId: string;
  productName: string;
  productSku?: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  receivedQuantity: number;
  unit: string;
  unitPrice: number;
  taxPercentage?: number;
  discountPercentage?: number;
  taxAmount?: number;
  discountAmount?: number;
  subtotal: number;
  total: number;
  notes?: string;
  poItemId?: string | null;
}
```

## Keuntungan Fitur

- **Efisiensi**: Mengurangi input manual dan kesalahan data
- **Akurasi**: Memastikan data PO dan penerimaan konsisten
- **Traceability**: Menjaga relasi antara PO dan penerimaan barang
- **Integrasi**: Mengotomatisasi proses update stok dan keuangan

## Pengembangan ke Depan

Pada versi mendatang, fitur ini akan dilengkapi dengan:

1. Dukungan untuk penerimaan parsial (sebagian item dari PO)
2. Dukungan penerimaan multi-PO dalam satu transaksi
3. Modul QA untuk pengecekan kualitas barang saat diterima
4. Integrasi dengan scanner barcode untuk identifikasi produk
