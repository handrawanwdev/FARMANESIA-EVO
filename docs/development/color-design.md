# Warna dan Desain FARMANESIA-EVO

Dokumen ini menjelaskan standar warna dan desain yang diterapkan di seluruh aplikasi FARMANESIA-EVO untuk memastikan konsistensi visual.

## Skema Warna

FARMANESIA-EVO menggunakan skema warna merah-oranye sebagai identitas visual utama, menggantikan skema oranye-amber yang digunakan sebelumnya.

### Gradien Utama

Gradien utama digunakan untuk tombol, header, dan elemen visual penting:

```css
/* Gradien utama merah ke oranye */
bg-gradient-to-r from-red-600 to-orange-500
```

### Warna Aksen

| Elemen | Kelas Tailwind | Keterangan |
|--------|----------------|------------|
| Border | `border-red-100` | Digunakan untuk card containers dan pemisah |
| Hover | `hover:bg-red-50` | Efek hover pada navigasi dan item list |
| Text Highlight | `text-red-600` | Teks yang perlu ditonjolkan |
| Background | `bg-white` | Background card dan container |
| Shadow | `shadow-sm` | Bayangan subtle pada containers |

## Komponen UI

### Card Container

Semua komponen menggunakan card container dengan karakteristik berikut:
- Border merah tipis (`border-red-100`)
- Background putih (`bg-white`)
- Shadow ringan (`shadow-sm`)
- Rounded corners (`rounded-lg`)

```jsx
<div className="bg-white border border-red-100 rounded-lg shadow-sm p-4">
  {/* Konten komponen */}
</div>
```

### Navigasi Horizontal

Aplikasi menggunakan navigasi horizontal konsisten di semua modul:

```jsx
<div className="bg-white border border-red-100 rounded-lg shadow-sm p-1 flex space-x-1">
  {tabs.map((tab) => (
    <button
      key={tab.href}
      className={`px-4 py-2 rounded-md ${
        isActive(tab.href)
          ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
          : "hover:bg-red-50 hover:text-red-600"
      }`}
      onClick={() => router.push(tab.href)}
    >
      {tab.label}
    </button>
  ))}
</div>
```

### Tombol Utama

Tombol utama menggunakan gradien merah-oranye:

```jsx
<button className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md hover:opacity-90 transition-opacity">
  Simpan
</button>
```

### Tombol Sekunder

```jsx
<button className="border border-red-200 text-red-600 px-4 py-2 rounded-md hover:bg-red-50 transition-colors">
  Batal
</button>
```

## Implementasi per Modul

### Modul Inventory

Navigasi horizontal Inventory berisi menu:
- Beranda
- Produk
- Stock Opname
- Kadaluarsa
- Laporan
- Penerimaan Barang
- Penyesuaian
- Grafik Stok

### Modul Finance

Seluruh modul finance (dashboard, income, expenses, transfers, ledger) menggunakan skema warna yang konsisten dengan tampilan 'data kosong' yang informatif.

### Modul Purchasing

Modul purchasing mempertahankan skema warna merah-oranye dengan komponen:
- Supplier Analysis dengan API integration
- Form Purchase Order
- Dashboard cards
- Reports page

### Modul POS (Kasir)

Customization pada POS Kasir:
- Product card dengan header bergradien dan ikon kategori dinamis
- Tanpa gambar produk
- Responsivitas cart items yang ditingkatkan
- Tata letak minimalis

## Peran dan URL

Struktur URL berdasarkan peran admin:
1. Super Admin (ADMIN) - `/admins/dashboard`
2. Manager (MANAGER) - `/admin/dashboard`
3. Pharmacist (PHARMACIST) - `/inventory`
4. Cashier (CASHIER) - `/pos/kasir`
5. Staff lainnya - `/dashboard`

## Prinsip Desain

1. **Konsistensi** - Semua modul menggunakan skema warna dan UI yang sama
2. **Kejelasan** - Hierarki visual yang jelas dengan kontras warna yang baik
3. **Responsif** - Semua komponen berfungsi baik di desktop dan mobile
4. **Fallback UI** - Tampilan 'data kosong' yang informatif, UI tidak pernah blank
5. **Minimalis** - Elemen dekoratif diminimalisir untuk fokus pada fungsionalitas

## Implementasi Teknis

Implementasi menggunakan Tailwind CSS dengan konfigurasi custom:

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        red: {
          50: '#fef2f2',
          100: '#fee2e2',
          // ... other shades
          600: '#dc2626',
        },
        orange: {
          // ... orange shades
          500: '#f97316',
        }
      }
    }
  }
}
```
