# Proses Invoice (Dokumentasi Terperinci)

## 1. Struktur Model Data Invoice

```javascript
Invoice {
  id: UUID Primary Key,
  invoiceNumber: String (Format: INV-YYYYMMDD-XXXX),
  partnerId: UUID Foreign Key,
  subscriptionPackageId: UUID Foreign Key,
  amount: Decimal(12,2),
  status: Enum ('paid', 'pending', 'overdue', 'canceled'),
  issueDate: Date,
  dueDate: Date,
  paidDate: Date (nullable),
  paymentMethod: String (nullable),
  period: String (contoh: '1 Bulan', '1 Tahun'),
  periodStart: Date,
  periodEnd: Date,
  notes: Text (nullable),
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

## 2. Aturan Bisnis untuk Invoice

### 2.1 Pembentukan Invoice Number
- Format: `INV-YYYYMMDD-XXXX`
- YYYY = Tahun empat digit (contoh: 2025)
- MM = Bulan dua digit (01-12)
- DD = Tanggal dua digit (01-31)
- XXXX = Nomor urut empat digit yang dibuat secara acak (1000-9999)
- Implementasi:
  ```javascript
  function generateInvoiceNumber() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const random = Math.floor(1000 + Math.random() * 9000);
    return `INV-${year}${month}${day}-${random}`;
  }
  ```

### 2.2 Aturan Status Invoice
- **Pending**: Status awal saat invoice dibuat, menunggu pembayaran
- **Paid**: Invoice telah dibayar (harus memiliki paidDate dan paymentMethod)
- **Overdue**: Invoice yang belum dibayar dan melewati dueDate
  - Secara otomatis diubah dari 'pending' menjadi 'overdue' setelah dueDate lewat
  - Implementasi: Cron job harian menjalankan fungsi updateOverdueInvoices()
- **Canceled**: Invoice dibatalkan (tidak perlu dibayar)
  - Hanya invoice dengan status 'pending' yang dapat dibatalkan
  - Pembatalan invoice harus direcord dengan alasan pembatalan di field 'notes'

### 2.3 Tanggal dan Periode Invoice
- **issueDate**: Tanggal invoice diterbitkan, selalu tanggal hari ini ketika invoice dibuat
- **dueDate**: Tanggal jatuh tempo pembayaran
  - Standar: issueDate + 14 hari untuk pembayaran bulanan
  - Standar: issueDate + 30 hari untuk pembayaran tahunan
- **periodStart**: Tanggal awal periode berlangganan
  - Untuk perpanjangan: Hari setelah periodEnd dari langganan sebelumnya
  - Untuk baru: Tanggal saat invoice dibayar
- **periodEnd**: Tanggal akhir periode berlangganan
  - Bulanan: periodStart + 30 hari
  - Tahunan: periodStart + 365 hari

## 3. Proses Lengkap Siklus Invoice

### 3.1 Pembuatan Invoice (Create)
```
STEP 1: Validasi data input
  1.1. Pastikan partnerId valid dan aktif
  1.2. Pastikan subscriptionPackageId valid dan aktif
  1.3. Validasi amount > 0
  1.4. Validasi period format ('1 Bulan' atau '1 Tahun')

STEP 2: Persiapkan data invoice baru
  2.1. Generate invoiceNumber menggunakan fungsi generateInvoiceNumber()
  2.2. Set issueDate = tanggal hari ini
  2.3. Hitung dueDate berdasarkan issueDate dan period
  2.4. Set status = 'pending'
  2.5. Set periodStart dan periodEnd berdasarkan rules
  
STEP 3: Simpan invoice ke database
  3.1. Begin transaction
  3.2. Insert data invoice ke tabel Invoices
  3.3. Commit transaction jika berhasil

STEP 4: Notifikasi
  4.1. Kirim notifikasi invoice baru ke partner melalui email
  4.2. Rekam notifikasi di tabel Notifications
  4.3. Update dashboard admin dengan invoice baru
```

### 3.2 Pembaruan Status Invoice (Update Status)
```
STEP 1: Validasi data input
  1.1. Pastikan invoiceId valid
  1.2. Pastikan status baru valid dan mengikuti alur yang diizinkan:
       - pending → paid (pembayaran diterima)
       - pending → overdue (lewat jatuh tempo)
       - pending → canceled (dibatalkan)
       - overdue → paid (pembayaran terlambat diterima)
       - overdue → canceled (dibatalkan)

STEP 2: Persiapkan data update
  2.1. Jika status baru = 'paid':
       - Validasi paymentMethod tidak kosong
       - Set paidDate = tanggal hari ini atau tanggal pembayaran yang diinput
  2.2. Jika status baru = 'canceled':
       - Validasi alasan pembatalan (notes) tidak kosong

STEP 3: Update data di database
  3.1. Begin transaction
  3.2. Update invoice di tabel Invoices
  3.3. Jika status baru = 'paid', perbarui data langganan partner:
       - Update subscription.status = 'active'
       - Update subscription.endDate = periodEnd dari invoice
  3.4. Commit transaction jika berhasil

STEP 4: Notifikasi
  4.1. Kirim notifikasi perubahan status ke partner melalui email
  4.2. Rekam notifikasi di tabel Notifications
  4.3. Update dashboard admin dengan perubahan status
```

### 3.3 Proses Pembayaran Invoice (Payment)
```
STEP 1: Validasi data pembayaran
  1.1. Pastikan invoiceId valid
  1.2. Pastikan invoice dalam status 'pending' atau 'overdue'
  1.3. Validasi jumlah pembayaran = invoice.amount
  1.4. Validasi paymentMethod ('bank_transfer', 'credit_card', 'qris', dll)

STEP 2: Proses pembayaran
  2.1. Jika paymentMethod = 'bank_transfer':
       - Verifikasi bukti transfer secara manual
  2.2. Jika paymentMethod = 'credit_card' atau 'qris':
       - Integrasikan dengan payment gateway (seperti Midtrans)
       - Proses pembayaran secara real-time
       - Dapatkan transaction_id dari payment gateway

STEP 3: Update data pembayaran
  3.1. Begin transaction
  3.2. Update invoice.status = 'paid'
  3.3. Update invoice.paidDate = tanggal hari ini
  3.4. Update invoice.paymentMethod = metode pembayaran yang digunakan
  3.5. Jika melalui payment gateway, simpan transaction_id di invoice.notes
  3.6. Commit transaction jika berhasil

STEP 4: Update langganan partner
  4.1. Aktifkan atau perpanjang langganan partner
  4.2. Update partner.subscriptionStatus = 'active'
  4.3. Update partner.subscriptionEndDate = invoice.periodEnd

STEP 5: Notifikasi dan pencatatan
  5.1. Kirim invoice dan receipt ke partner melalui email
  5.2. Rekam pembayaran di tabel Payments
  5.3. Rekam transaksi di Modul Finance sebagai 'revenue'
  5.4. Update dashboard admin dengan pembayaran baru
```

### 3.4 Proses Otomatis untuk Invoice Jatuh Tempo (Overdue)
```
STEP 1: Identifikasi invoice jatuh tempo
  1.1. Jalankan cron job setiap hari pukul 00:01 WIB
  1.2. Query semua invoice dengan status='pending' AND dueDate < tanggal hari ini

STEP 2: Update status invoice
  2.1. Begin batch transaction
  2.2. Untuk setiap invoice yang jatuh tempo:
       - Update status = 'overdue'
       - Catat waktu perubahan status di updatedAt
  2.3. Commit batch transaction

STEP 3: Kirim notifikasi
  3.1. Untuk setiap invoice yang diubah statusnya:
       - Kirim email notifikasi keterlambatan ke partner
       - Kirim notifikasi ke dashboard admin
  3.2. Tambahkan invoice overdue ke daftar follow-up tim collection
```

## 4. API Endpoints Detail untuk Invoice

### 4.1 GET /api/billing/invoices

**Request**:
```
Query Parameters:
- page: number (default: 1)
- limit: number (default: 10)
- status: string (optional) - Filter berdasarkan status
- partnerId: string (optional) - Filter berdasarkan partner
- fromDate: string (format: YYYY-MM-DD) (optional) - Filter berdasarkan tanggal mulai
- toDate: string (format: YYYY-MM-DD) (optional) - Filter berdasarkan tanggal akhir
- sort: string (optional) - Field untuk pengurutan (default: 'createdAt')
- order: string (optional) - Urutan ('asc' atau 'desc', default: 'desc')
```

**Authentication**:
```
- Metode: getServerSession (NextAuth)
- Role yang diizinkan: ['ADMIN', 'FINANCE_MANAGER']
```

**Response Success (200)**:
```json
{
  "invoices": [
    {
      "id": "invoice-uuid",
      "invoiceNumber": "INV-20250508-1234",
      "partnerId": "partner-uuid",
      "partnerName": "Apotek Sehat Sentosa",
      "subscriptionPackage": "Professional",
      "amount": 299000,
      "status": "paid",
      "issueDate": "2025-05-01",
      "dueDate": "2025-05-15",
      "paidDate": "2025-05-08",
      "paymentMethod": "bank_transfer",
      "period": "1 Bulan",
      "createdAt": "2025-05-01T10:15:30Z",
      "updatedAt": "2025-05-08T09:32:15Z"
    },
    // Additional invoices...
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 48,
    "itemsPerPage": 10
  },
  "statistics": {
    "totalAmount": 14352000,
    "countPaid": 38,
    "countPending": 7,
    "countOverdue": 3
  }
}
```

### 4.2 POST /api/billing/invoices/:id/pay

**Request**:
```
Path Parameters:
- id: string (required) - ID invoice yang akan dibayar

Request Body:
{
  "paymentMethod": string (required) - Metode pembayaran
  "paidDate": string (format: YYYY-MM-DD) (optional) - Tanggal pembayaran
  "transactionId": string (optional) - ID transaksi dari payment gateway
  "notes": string (optional) - Catatan tambahan
}
```

**Authentication**:
```
- Metode: getServerSession (NextAuth)
- Role yang diizinkan: ['ADMIN', 'FINANCE_MANAGER']
```

**Response Success (200)**:
```json
{
  "success": true,
  "message": "Payment recorded successfully",
  "invoice": {
    "id": "invoice-uuid",
    "invoiceNumber": "INV-20250508-1234",
    "status": "paid",
    "paidDate": "2025-05-08",
    "paymentMethod": "bank_transfer",
    "updatedAt": "2025-05-08T09:32:15Z"
  },
  "subscription": {
    "partnerId": "partner-uuid",
    "status": "active",
    "endDate": "2025-06-08"
  }
}
```

## 5. Integrasi dengan Modul Finance

### 5.1 Pencatatan dalam Modul Finance
Setiap pembayaran invoice tercatat dalam Modul Finance dengan:

- Kategori: 'subscription_revenue'
- Jenis: 'recurring'
- Sumber: 'invoice'
- Reference: invoiceNumber
- Tanggal: paidDate
- Jumlah: invoice.amount
- Deskripsi: `Pembayaran langganan {subscriptionPackage.name} untuk periode {period}`

### 5.2 Perpajakan
- PPN 11% dihitung otomatis dari jumlah invoice
- Faktur pajak diterbitkan untuk partner yang memiliki NPWP
- Pelaporan perpajakan bulanan disiapkan oleh sistem untuk tim finance

### 5.3 Rekonsiliasi Pembayaran
- Proses rekonsiliasi harian dilakukan untuk pembayaran via bank transfer
- Pembayaran via payment gateway direkonsiliasi secara real-time
- Laporan rekonsiliasi mingguan disiapkan untuk tim finance

## 6. Desain dan Template Invoice

### 6.1 Template Email Invoice

```html
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0;">
  <div style="text-align: center; margin-bottom: 20px;">
    <img src="https://farmanesia.com/logo.png" alt="Farmanesia Logo" style="max-width: 150px;">
  </div>
  
  <div style="background: linear-gradient(to right, #e53e3e, #ed8936); color: white; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
    <h2 style="margin: 0; font-size: 18px;">INVOICE: {{invoiceNumber}}</h2>
  </div>
  
  <div style="margin-bottom: 20px;">
    <table style="width: 100%;">
      <tr>
        <td style="width: 50%; vertical-align: top;">
          <h3 style="margin: 0 0 10px 0; color: #4a5568; font-size: 14px;">DARI</h3>
          <p style="margin: 0; font-size: 14px;">
            PT Farmanesia Technology<br>
            Jl. Gatot Subroto No. 123<br>
            Jakarta Selatan, 12930<br>
            Indonesia
          </p>
        </td>
        <td style="width: 50%; vertical-align: top;">
          <h3 style="margin: 0 0 10px 0; color: #4a5568; font-size: 14px;">UNTUK</h3>
          <p style="margin: 0; font-size: 14px;">
            {{partnerName}}<br>
            {{partnerAddress}}<br>
            {{partnerCity}}, {{partnerPostalCode}}<br>
            Indonesia
          </p>
        </td>
      </tr>
    </table>
  </div>
  
  <div style="margin-bottom: 20px;">
    <table style="width: 100%;">
      <tr>
        <td style="width: 33%; vertical-align: top;">
          <h3 style="margin: 0 0 5px 0; color: #4a5568; font-size: 12px;">INVOICE DATE</h3>
          <p style="margin: 0; font-size: 14px;">{{issueDate}}</p>
        </td>
        <td style="width: 33%; vertical-align: top;">
          <h3 style="margin: 0 0 5px 0; color: #4a5568; font-size: 12px;">DUE DATE</h3>
          <p style="margin: 0; font-size: 14px;">{{dueDate}}</p>
        </td>
        <td style="width: 33%; vertical-align: top;">
          <h3 style="margin: 0 0 5px 0; color: #4a5568; font-size: 12px;">STATUS</h3>
          <p style="margin: 0; font-size: 14px; font-weight: bold; color: {{statusColor}};">{{status}}</p>
        </td>
      </tr>
    </table>
  </div>
  
  <div style="margin-bottom: 20px;">
    <table style="width: 100%; border-collapse: collapse;">
      <thead>
        <tr style="background-color: #f7fafc;">
          <th style="padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; font-size: 14px;">DESKRIPSI</th>
          <th style="padding: 12px; text-align: right; border-bottom: 1px solid #e2e8f0; font-size: 14px;">PERIODE</th>
          <th style="padding: 12px; text-align: right; border-bottom: 1px solid #e2e8f0; font-size: 14px;">JUMLAH</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; font-size: 14px;">
            {{subscriptionPackage}} Subscription<br>
            <span style="font-size: 12px; color: #718096;">{{subscriptionDescription}}</span>
          </td>
          <td style="padding: 12px; text-align: right; border-bottom: 1px solid #e2e8f0; font-size: 14px;">
            {{periodStart}} - {{periodEnd}}
          </td>
          <td style="padding: 12px; text-align: right; border-bottom: 1px solid #e2e8f0; font-size: 14px;">
            {{amount}}
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td colspan="2" style="padding: 12px; text-align: right; font-weight: bold; font-size: 14px;">TOTAL</td>
          <td style="padding: 12px; text-align: right; font-weight: bold; font-size: 14px; color: #e53e3e;">{{amount}}</td>
        </tr>
      </tfoot>
    </table>
  </div>
  
  <div style="margin-bottom: 20px; padding: 15px; background-color: #f7fafc; border-radius: 5px;">
    <h3 style="margin: 0 0 10px 0; color: #4a5568; font-size: 14px;">PEMBAYARAN</h3>
    <p style="margin: 0 0 10px 0; font-size: 14px;">Silakan lakukan pembayaran ke rekening berikut:</p>
    <p style="margin: 0; font-size: 14px;">
      Bank: Bank Mandiri<br>
      Account Name: PT Farmanesia Technology<br>
      Account Number: 123-456-789-0<br>
      <br>
      <span style="font-weight: bold;">Referensi: {{invoiceNumber}}</span>
    </p>
  </div>
  
  <div style="text-align: center; font-size: 12px; color: #718096;">
    <p style="margin: 0;">Jika Anda memiliki pertanyaan tentang invoice ini, silakan hubungi tim support kami di support@farmanesia.com</p>
    <p style="margin: 5px 0 0 0;">&copy; 2025 PT Farmanesia Technology. All rights reserved.</p>
  </div>
</div>
```

### 6.2 Template PDF Invoice

Eksport PDF menggunakan library PDFKit dengan template yang mencakup:

1. **Header**:
   - Logo Farmanesia
   - "INVOICE" title dengan gradient merah-oranye
   - Invoice number dan tanggal issue

2. **Info Perusahaan & Pelanggan**:
   - Informasi PT Farmanesia Technology
   - Informasi Partner

3. **Detail Invoice**:
   - Tabel dengan kolom: Deskripsi, Periode, Jumlah
   - Total invoice dengan formatting yang jelas
   - PPN (jika ada)

4. **Instruksi Pembayaran**:
   - Detail rekening bank
   - QR code untuk pembayaran QRIS (jika applicable)
   - Tenggat waktu pembayaran

5. **Footer**:
   - Nomor kontak support
   - Terms and conditions ringkas

6. **Design Elements**:
   - Warna tema merah-oranye sesuai branding
   - Watermark "PAID" untuk invoice yang sudah dibayar
   - Barcode atau QR code untuk tracking

## 7. Monitoring dan Reporting

### 7.1 Dashboard Monitoring
Dashboard khusus untuk tim finance dengan:

1. **Metrik Real-time**:
   - Total invoice pending, paid, overdue
   - Total nilai invoice per status
   - Proyeksi kas masuk 7, 15, 30 hari ke depan

2. **Grafik dan Visualisasi**:
   - Trend pembayaran bulanan
   - Distribusi status invoice
   - Aging analysis untuk invoice overdue

3. **Alert System**:
   - Notifikasi untuk invoice yang akan jatuh tempo dalam 3 hari
   - Alert untuk invoice overdue > 7 hari
   - Notifikasi untuk pembayaran baru

### 7.2 Laporan Keuangan
Laporan otomatis yang dikirim setiap akhir bulan:

1. **Revenue Report**:
   - Total pendapatan dari langganan
   - Breakdown per paket langganan
   - Perbandingan dengan periode sebelumnya

2. **Collection Report**:
   - Invoice overdue analysis
   - Payment performance (rata-rata hari pembayaran)
   - Collection rate

3. **Growth Report**:
   - New vs returning customers
   - Upgrade/downgrade analysis
   - Churn rate
