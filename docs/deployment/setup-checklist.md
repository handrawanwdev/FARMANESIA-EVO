# Checklist Setup Netlify

Gunakan checklist ini untuk memastikan bahwa deployment Netlify untuk FARMANESIA-EVO telah dikonfigurasi dengan benar dan lengkap.

## Konfigurasi Awal

- [ ] **Site Netlify dibuat**
  - Buat site baru di dashboard Netlify
  - Catat Site ID untuk digunakan dalam GitHub secrets

- [ ] **Repository GitHub terhubung**
  - Pastikan Netlify memiliki akses ke repository GitHub
  - Konfigurasi build settings di Netlify dashboard

- [ ] **Domain dikonfigurasi**
  - Production: farmanesia.id
  - Development: dev.farmanesia.id
  - HTTPS diaktifkan dengan sertifikat Let's Encrypt

## GitHub Configuration

- [ ] **GitHub Secrets dikonfigurasi**
  - `NETLIFY_AUTH_TOKEN` sudah diatur di repository settings
  - `NETLIFY_SITE_ID` sudah diatur di repository settings

- [ ] **GitHub Actions workflow diaktifkan**
  - Pastikan Actions tab di GitHub menunjukkan workflow aktif
  - Verifikasi CI/CD pipeline berjalan untuk setiap push

## Netlify Configuration

- [ ] **Build settings dikonfigurasi**
  - Build command: `npm run build`
  - Publish directory: `.next`
  - Node version: 16.x

- [ ] **Environment variables diatur**
  - `NODE_ENV` (otomatis berdasarkan context)
  - `DATABASE_URL` untuk koneksi database
  - `NEXTAUTH_SECRET` untuk autentikasi
  - `NEXTAUTH_URL` sesuai environment

- [ ] **Deploy contexts dikonfigurasi**
  - Production (branch main)
  - Development (branch development)
  - Branch deploys dan deploy previews

- [ ] **Functions dikonfigurasi**
  - Directory: `netlify/functions/`
  - Fungsi health-check berhasil dideploy

## File Konfigurasi

- [ ] **netlify.toml lengkap dengan:**
  - Build settings
  - Environment variables per context
  - Headers konfigurasi
  - Redirect rules
  - Functions configuration

- [ ] **Serverless functions dibuat**
  - Minimal health-check function
  - Direktori struktur `netlify/functions/` sudah ada

## Testing Deployment

- [ ] **Build berhasil**
  - Tidak ada error saat build
  - Preview deployment berhasil

- [ ] **Functions berfungsi**
  - Endpoint `/.netlify/functions/health-check` mengembalikan status 200
  - Response berisi informasi environment yang benar

- [ ] **Domain dan SSL**
  - Custom domain berfungsi
  - HTTPS aktif dengan valid certificate
  - Redirect dari www ke non-www (atau sebaliknya) berfungsi

## Optimasi

- [ ] **Cache dikonfigurasi**
  - Build cache untuk Next.js
  - Asset cache untuk static files
  - Cache headers untuk browser caching

- [ ] **Performa**
  - Lighthouse score minimal 90+
  - First Contentful Paint < 1.5s
  - Time to Interactive < 3s

## Monitoring & Logging

- [ ] **Notifikasi dikonfigurasi**
  - Email notification untuk failed deploys
  - Slack integration (opsional)

- [ ] **Analytics diaktifkan**
  - Netlify Analytics (opsional)
  - Integrasi Google Analytics (opsional)

## Integrasi Database

- [ ] **Database connection string diverifikasi**
  - Test connection dari fungsi serverless
  - Validasi akses database dari deployment environment

## Automation Deployment

- [ ] **Automatic deployment diaktifkan**
  - Auto-publish untuk branch main
  - Preview deployment untuk pull requests

## Dokumentasi

- [ ] **Deployment process didokumentasikan**
  - Panduan untuk tim development
  - Prosedur troubleshooting
  - Kontak person untuk deployment issues

---

Setelah semua item di checklist ini diselesaikan, deployment Netlify untuk FARMANESIA-EVO sudah sepenuhnya dikonfigurasi dan siap digunakan.
