# Serverless Functions

FARMANESIA-EVO menggunakan serverless functions Netlify untuk memperluas kemampuan aplikasi tanpa memerlukan server backend yang terpisah. Functions ini berjalan di edge network Netlify dan dapat diakses melalui endpoint khusus.

## Fungsi yang Tersedia

### Health Check

Fungsi health check digunakan untuk memverifikasi status deployment dan mendapatkan informasi tentang environment aplikasi.

- **Endpoint**: `/.netlify/functions/health-check`
- **Method**: GET
- **Response Format**: JSON

**Contoh Response:**

```json
{
  "status": "online",
  "environment": "production",
  "timestamp": "2025-05-02T00:30:31+07:00",
  "service": "Farmanesia-EVO",
  "version": "1.0.0"
}
```

## Cara Membuat Function Baru

Untuk menambahkan serverless function baru:

1. Buat file JavaScript baru di direktori `netlify/functions/`
2. Gunakan format standar Netlify:

```javascript
exports.handler = async (event, context) => {
  // Logika function
  return {
    statusCode: 200,
    body: JSON.stringify({ message: "Success" })
  };
};
```

3. Function akan otomatis tersedia di `/.netlify/functions/nama-file`

## Penggunaan Function

Serverless functions di FARMANESIA-EVO digunakan untuk:

1. **Health Checks** - Memantau status aplikasi
2. **API Extensions** - Memperluas kemampuan API tanpa perlu mengubah aplikasi utama
3. **Background Processing** - Tugas yang memerlukan waktu lama tanpa memblokir UI
4. **Integration Webhooks** - Menerima dan memproses webhook dari layanan eksternal

## Keamanan

Semua serverless functions di FARMANESIA-EVO menerapkan praktik keamanan berikut:

- **CORS Headers** - Hanya mengizinkan request dari domain yang diizinkan
- **Request Validation** - Memvalidasi input sebelum pemrosesan
- **Error Handling** - Tidak menampilkan detail error yang dapat membahayakan keamanan

## Pengembangan Lokal

Untuk menguji functions secara lokal:

```bash
npm run netlify:dev
```

Functions akan tersedia di `http://localhost:8888/.netlify/functions/[function-name]`
