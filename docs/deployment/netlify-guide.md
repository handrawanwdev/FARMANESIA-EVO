# Netlify Deployment Guide - Farmanesia-EVO

## Overview

Farmanesia-EVO menggunakan Netlify sebagai platform deployment utama karena integrasi yang baik dengan database, analytics, logging, form handling, dan paket free tier yang lebih menguntungkan dibandingkan alternatif lain seperti Vercel.

## Environment Deployment

Project ini memiliki dua environment utama:
- **Production**: Tersedia di https://farmanesia.id (branch `main`)
- **Development**: Tersedia di https://dev.farmanesia.id (branch `development`)

## Konfigurasi CI/CD

### GitHub Actions

FARMANESIA-EVO menggunakan GitHub Actions untuk CI/CD pipeline yang terintegrasi dengan Netlify. File konfigurasi utama adalah:
- `.github/workflows/ci-cd.yml`

Pipeline ini otomatis menjalankan:
1. Unit testing dan linting
2. Build aplikasi Next.js
3. Deployment ke Netlify (development untuk branch development, production untuk branch main)

### Netlify Configuration

Konfigurasi Netlify ditentukan dalam file `netlify.toml` yang mencakup:
- Build command dan directory
- Environment variables untuk tiap context (production, development)
- Headers dan redirects
- Cache settings

## Setup Deployment

### Langkah 1: Secrets Konfigurasi

GitHub repository memerlukan secrets berikut untuk deployment Netlify:
- `NETLIFY_AUTH_TOKEN` - Token autentikasi dari Netlify
- `NETLIFY_SITE_ID` - ID site Netlify

Cara mengatur secrets:
1. Dapatkan Netlify Auth Token dari menu User Settings > Applications > Personal access tokens
2. Dapatkan Site ID dari menu Site settings > General > Site details
3. Tambahkan keduanya di GitHub repository: Settings > Secrets and variables > Actions

### Langkah 2: Environment Variables

Variabel lingkungan yang perlu dikonfigurasi di dashboard Netlify:
- `DATABASE_URL` - Untuk koneksi Prisma ke database
- `NEXTAUTH_SECRET` - Secret untuk autentikasi NextAuth
- `NEXTAUTH_URL` - URL aplikasi (sesuai environment)

### Langkah 3: Domain Setup

Konfigurasi domain:
1. Tambahkan domain di Netlify dashboard: Site settings > Domain management > Add custom domain
2. Konfigurasikan DNS records di provider domain
3. Aktifkan HTTPS

## Deployment Manual

Jika perlu melakukan deployment manual (tidak melalui CI/CD):

```bash
# Deploy ke draft URL
npm run netlify:deploy

# Deploy ke production
npm run netlify:deploy:prod
```

## Serverless Functions

FARMANESIA-EVO menggunakan serverless functions Netlify untuk memperluas kemampuan aplikasi:
- Functions disimpan di direktori `netlify/functions/`
- Tersedia di URL `/.netlify/functions/[function-name]`

### Function Tersedia

- **Health Check**: `/.netlify/functions/health-check` - Memeriksa status deployment

## Monitoring dan Troubleshooting

### Status Deployment

Untuk memeriksa status deployment:
1. Buka GitHub repository > Actions tab
2. Lihat status CI/CD workflow terakhir
3. Atau buka Netlify dashboard untuk status detail

### Log dan Debugging

- Netlify menyediakan log deployment dan function di dashboard
- Enable Function logs di Netlify untuk debug serverless functions

## Performa dan Optimasi

FARMANESIA-EVO dioptimalkan untuk Netlify dengan:
- Cache untuk build Next.js
- Headers untuk asset caching
- Optimasi image dan CSS untuk performa

## Keamanan

Praktik keamanan yang diterapkan:
- Environment variables untuk credentials
- Strict Content Security Policy
- CORS headers yang tepat
- X-Frame-Options dan security headers lainnya
