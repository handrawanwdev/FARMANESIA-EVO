# Deployment Guide

Panduan lengkap untuk men-deploy FARMANESIA-EVO ke lingkungan development dan production.

## Arsitektur Deployment

FARMANESIA-EVO menggunakan arsitektur deployment berbasis container dengan Docker dan Docker Compose. Aplikasi juga dapat di-deploy ke Netlify untuk environment development dan production.

![Deployment Architecture](../assets/deployment-architecture.png)

## Prasyarat Deployment

Sebelum melakukan deployment, pastikan requirements berikut terpenuhi:

1. **Docker dan Docker Compose**
   - Docker versi 20.10.0 atau lebih tinggi
   - Docker Compose versi 2.0.0 atau lebih tinggi

2. **Node.js dan npm**
   - Node.js versi 16.x atau lebih tinggi
   - npm versi 8.x atau lebih tinggi

3. **PostgreSQL**
   - PostgreSQL versi 13 atau lebih tinggi

4. **Redis**
   - Redis versi 6.2 atau lebih tinggi

5. **Netlify Account (Opsional)**
   - Akun Netlify untuk deployment web
   - Netlify CLI untuk deployment lokal

## Local Deployment dengan Docker Compose

### 1. Clone Repository

```bash
git clone https://github.com/your-organization/FARMANESIA-EVO.git
cd FARMANESIA-EVO
```

### 2. Setup Environment Variables

Buat file `.env` di root directory berdasarkan `.env.example`:

```bash
cp .env.example .env
```

Edit file `.env` dan sesuaikan variabel-variabel berikut:

```
# Database Configuration
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=farmanesia_db

# Redis Configuration
REDIS_URL=redis://redis:6379

# Service URLs
CUSTOMERS_SERVICE_URL=http://customers-service:3001
SCHEDULES_SERVICE_URL=http://schedules-service:3002

# JWT Secret
JWT_SECRET=your_jwt_secret_key

# API Gateway
API_GATEWAY_PORT=8000

# Frontend
FRONTEND_PORT=7071
```

### 3. Build dan Start Services

```bash
docker-compose up -d
```

Perintah ini akan membangun dan menjalankan semua service yang didefinisikan dalam `docker-compose.yml`.

### 4. Initialize Database Schemas

```bash
docker-compose exec database ./init-schemas.sh
```

### 5. Run Migrations dan Seed Data

```bash
docker-compose exec customers-service npm run migrate
docker-compose exec customers-service npm run seed

docker-compose exec schedules-service npm run migrate
docker-compose exec schedules-service npm run seed
```

### 6. Verifikasi Deployment

Pastikan semua service berjalan dengan benar:

```bash
docker-compose ps
```

Akses aplikasi di browser:
- Frontend: `http://localhost:7071`
- API Gateway: `http://localhost:8000`
- Swagger Documentation: `http://localhost:8000/api-docs`

## Deployment Script untuk Microservices

FARMANESIA-EVO menyediakan script deployment khusus untuk Customers dan Schedules services:

```bash
# Deploy Customers dan Schedules services
./deploy-customers-schedules.sh
```

Script ini melakukan:
1. Build image Docker untuk kedua service
2. Deploy container 
3. Menjalankan migrasi database
4. Mengisi data sample
5. Menjalankan integration test

## Deployment ke Netlify

FARMANESIA-EVO menggunakan Netlify sebagai platform deployment untuk frontend dan API-nya. Tim Farmanesia telah menyiapkan konfigurasi CI/CD dengan GitHub Actions dan Netlify.

### Konfigurasi Netlify

1. **Buat Site di Netlify**

   Buat site baru di dashboard Netlify dan hubungkan dengan repository GitHub.

2. **Setup Environment Variables di Netlify**

   Di dashboard Netlify, tambahkan environment variables yang diperlukan:
   
   ```
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=secure_password
   POSTGRES_DB=farmanesia_db
   JWT_SECRET=your_secure_jwt_secret
   API_URL=https://api.farmanesia-evo.com
   ```

3. **Konfigurasi Build Settings**

   - Build command: `npm run build`
   - Publish directory: `out`

### CI/CD dengan GitHub Actions

FARMANESIA-EVO menggunakan GitHub Actions untuk continuous integration dan deployment:

1. **Setup GitHub Secrets**

   Tambahkan secrets berikut di repository GitHub:
   
   ```
   NETLIFY_AUTH_TOKEN=your_netlify_auth_token
   NETLIFY_SITE_ID=your_netlify_site_id
   ```

2. **GitHub Actions Workflow**

   Workflow yang sudah dikonfigurasi di `.github/workflows/ci-cd.yml` akan:
   
   - Build dan test aplikasi pada setiap push
   - Deploy ke Netlify untuk branch development dan production
   - Menjalankan database migrations secara otomatis

### Netlify Configuration File

FARMANESIA-EVO menggunakan file `netlify.toml` untuk konfigurasi deployment:

```toml
[build]
  command = "npm run build"
  publish = "out"
  functions = "netlify/functions"

[build.environment]
  NODE_VERSION = "16"
  NODE_ENV = "production"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/api/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[dev]
  command = "npm run dev"
  port = 7071
  targetPort = 3000
  publish = "out"
  autoLaunch = true
```

## Multi-Environment Deployment

FARMANESIA-EVO mendukung deployment ke multiple environment:

### Development Environment

```bash
# Deploy ke development environment
npm run deploy:dev
```

Environment URL: `https://dev.farmanesia-evo.com`

### Staging Environment

```bash
# Deploy ke staging environment
npm run deploy:staging
```

Environment URL: `https://staging.farmanesia-evo.com`

### Production Environment

```bash
# Deploy ke production environment
npm run deploy:prod
```

Environment URL: `https://farmanesia-evo.com`

## Database Migration untuk Production

Untuk menjalankan database migrations di production environment:

```bash
# Run migrations untuk semua services
npm run migrate:prod

# Run migrations untuk service tertentu
npm run migrate:prod -- --service=customers
npm run migrate:prod -- --service=schedules
```

## Monitoring dan Health Checks

FARMANESIA-EVO menyediakan endpoint health check untuk monitoring:

- API Gateway: `http://localhost:8000/health`
- Customers Service: `http://localhost:3001/health`
- Schedules Service: `http://localhost:3002/health`

Contoh response health check:

```json
{
  "service": "customers-service",
  "status": "healthy",
  "timestamp": "2023-04-05T10:23:45.123Z",
  "dependencies": [
    {
      "name": "database",
      "status": "healthy"
    },
    {
      "name": "schedules-service",
      "status": "healthy"
    },
    {
      "name": "redis-cache",
      "status": "healthy"
    }
  ],
  "uptime": 324562,
  "memory": {
    "rss": "56.2 MB",
    "heapTotal": "34.3 MB",
    "heapUsed": "30.1 MB"
  }
}
```

## Backup dan Restore

### Database Backup

```bash
# Backup semua database
./scripts/backup-db.sh

# Backup database tertentu
./scripts/backup-db.sh customers
```

Backup files disimpan di direktori `./backups` dengan format `farmanesia_<service>_<timestamp>.sql`.

### Database Restore

```bash
# Restore database dari backup
./scripts/restore-db.sh ./backups/farmanesia_customers_20230405102345.sql
```

## Troubleshooting

### Common Issues

1. **Container tidak dapat diakses**
   
   Periksa status container dan logs:
   ```bash
   docker-compose ps
   docker-compose logs customers-service
   ```

2. **Database Migration Errors**
   
   Reset dan jalankan ulang migrations:
   ```bash
   docker-compose exec customers-service npm run migrate:reset
   docker-compose exec customers-service npm run migrate
   ```

3. **Redis Connection Issues**
   
   Periksa koneksi Redis:
   ```bash
   docker-compose exec redis redis-cli ping
   ```

4. **API Gateway Routing Errors**
   
   Periksa konfigurasi API Gateway di `server/api-gateway/index.js` dan logs:
   ```bash
   docker-compose logs api-gateway
   ```

### Support Resources

Jika mengalami masalah dalam deployment, silakan hubungi tim support FARMANESIA-EVO atau buka issue di repository GitHub.
