# Checklist Setup Integrasi Netlify untuk Farmanesia-EVO

## Langkah-langkah yang Sudah Dilakukan
✅ Konfigurasi file `netlify.toml` sudah ditingkatkan dengan:
  - Environment variables untuk konteks produksi dan development
  - Konfigurasi redirect dan header
  - Optimasi build command

✅ Konfigurasi CI/CD workflow di `.github/workflows/ci-cd.yml` sudah diperbarui dengan:
  - Cache untuk Next.js build
  - Konfigurasi serverless functions
  - Update untuk commit status

✅ Struktur untuk serverless functions sudah dibuat dengan:
  - Direktori `netlify/functions/`
  - Contoh function untuk health check

✅ Dokumentasi deployment sudah dibuat di `NETLIFY-DEPLOYMENT.md`

✅ Script untuk Netlify CLI sudah ditambahkan ke `package.json`

## Langkah-langkah yang Perlu Dilakukan

### 1. Konfigurasi GitHub Repository Secrets
- [ ] Pastikan secret `NETLIFY_AUTH_TOKEN` sudah dikonfigurasi
- [ ] Pastikan secret `NETLIFY_SITE_ID` sudah dikonfigurasi

### 2. Konfigurasi Environment Variables di Netlify Dashboard
- [ ] `DATABASE_URL` untuk koneksi Prisma
- [ ] Environment variables lain yang diperlukan aplikasi

### 3. Domain dan DNS Setup
- [ ] Konfigurasi domain produksi: farmanesia.id
- [ ] Konfigurasi domain development: dev.farmanesia.id

### 4. Monitoring dan Notifikasi
- [ ] Setup notifikasi untuk status deployment
- [ ] Konfigurasi monitoring untuk performa aplikasi

## Cara Verifikasi Deployment
1. Periksa GitHub Actions workflow sudah berjalan:
   - Buka GitHub repository > Actions
   - Lihat apakah workflow "Farmanesia CI/CD Pipeline" berjalan

2. Periksa Netlify Dashboard:
   - Konfirmasi deployment berhasil
   - Verifikasi link preview

3. Tes URL aplikasi:
   - Production: https://farmanesia.id
   - Development: https://dev.farmanesia.id (untuk branch development)
   - Preview URLs untuk pull requests

## Catatan
- Deployment otomatis akan dijalankan setiap kali ada push ke branch main (production) atau development
- Untuk deploy manual, gunakan command: `npm run netlify:deploy:prod`
- Serverless function health check tersedia di: `/.netlify/functions/health-check`
