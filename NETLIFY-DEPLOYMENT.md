# Netlify Deployment Guide - Farmanesia-EVO

## Overview

Farmanesia-EVO menggunakan Netlify sebagai platform deployment utama. Dokumen ini berisi panduan untuk mengelola deployment dan konfigurasi Netlify.

## Status Deployment

Project ini memiliki dua environment utama:
- **Production**: Tersedia di https://farmanesia.id (branch `main`)
- **Development**: Tersedia di https://dev.farmanesia.id (branch `development`)

## Konfigurasi yang Sudah Diterapkan

1. **CI/CD Workflow**:
   - GitHub Actions workflow otomatis men-deploy ke Netlify
   - Linting, testing, dan build dilakukan sebelum deployment
   - Cache dioptimalkan untuk Next.js build

2. **Environment Variables**:
   - `NODE_ENV`: Diatur sesuai dengan environment (production/development)
   - Variabel lain dapat ditambahkan melalui Netlify Dashboard

3. **Serverless Functions**:
   - Tersedia di folder `netlify/functions/`
   - Health check endpoint: `/.netlify/functions/health-check`

## Cara Deploy Manual

Jika perlu melakukan deployment manual:

```bash
# Install Netlify CLI (hanya perlu dilakukan sekali)
npm install -g netlify-cli

# Login ke Netlify
netlify login

# Deploy ke production
netlify deploy --prod
```

## Troubleshooting

Jika deployment gagal:

1. Periksa GitHub Actions logs untuk melihat error
2. Pastikan secrets `NETLIFY_AUTH_TOKEN` dan `NETLIFY_SITE_ID` sudah dikonfigurasi dengan benar
3. Pastikan build berhasil di lingkungan lokal dengan `npm run build`

## Menambahkan Serverless Functions Baru

Untuk menambahkan API baru:

1. Buat file JavaScript baru di `netlify/functions/`
2. Function akan otomatis tersedia di `/.netlify/functions/nama-file`
3. Gunakan format standar Netlify:

```javascript
exports.handler = async (event, context) => {
  // Logika function
  return {
    statusCode: 200,
    body: JSON.stringify({ message: "Success" })
  };
};
```

## Monitoring dan Analytics

Akses Netlify Dashboard untuk:
- Statistik traffic
- Log deploymemt
- Performa site
- Status build
