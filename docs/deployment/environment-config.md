# Environment Configuration

FARMANESIA-EVO menggunakan konfigurasi environment yang berbeda untuk development dan production. Dokumen ini menjelaskan konfigurasi yang diperlukan untuk setiap environment.

## Environment Variables

### Variables Wajib

| Variabel | Deskripsi | Contoh |
|----------|-----------|--------|
| `DATABASE_URL` | Connection string untuk database Prisma | `postgresql://user:password@host:port/dbname` |
| `NEXTAUTH_SECRET` | Secret untuk autentikasi NextAuth | `your-random-secret-key` |
| `NEXTAUTH_URL` | URL aplikasi sesuai environment | `https://farmanesia.id` |

### Variables Opsional

| Variabel | Deskripsi | Default |
|----------|-----------|---------|
| `NODE_ENV` | Environment Node.js | `development`/`production` (otomatis) |
| `API_TIMEOUT` | Timeout untuk API calls (ms) | `5000` |

## Konfigurasi di Netlify

### Production Environment

Di Netlify dashboard:
1. Buka Site settings > Build & deploy > Environment
2. Tambahkan variabel untuk environment production:
   - Scope: `Production`

```
DATABASE_URL=postgres://production_user:password@production-db.farmanesia.id:5432/farmanesia_prod
NEXTAUTH_URL=https://farmanesia.id
NEXTAUTH_SECRET=<production-secret>
```

### Development Environment

```
DATABASE_URL=postgres://dev_user:password@dev-db.farmanesia.id:5432/farmanesia_dev
NEXTAUTH_URL=https://dev.farmanesia.id
NEXTAUTH_SECRET=<development-secret>
```

## File Konfigurasi Lokal

Untuk pengembangan lokal, gunakan file `.env.local`:

```
DATABASE_URL=postgres://local_user:password@localhost:5432/farmanesia_local
NEXTAUTH_URL=http://localhost:7071
NEXTAUTH_SECRET=development-secret-key
```

## Strategi Fallback Database

FARMANESIA-EVO menerapkan strategi fallback jika database tidak tersedia:

1. API akan mencoba mengakses database terlebih dahulu
2. Jika gagal, API akan fallback ke mock data statis
3. UI selalu berfungsi meskipun database tidak tersedia

Contoh implementasi di API endpoint:

```typescript
try {
  // Coba ambil data dari database
  const data = await prisma.products.findMany();
  return res.status(200).json(data);
} catch (error) {
  // Fallback ke mock data
  console.error("Database error:", error);
  return res.status(200).json(mockProducts);
}
```

## Environment Detection

Kode dapat mendeteksi environment saat runtime dengan:

```typescript
const isProduction = process.env.NODE_ENV === 'production';
const isDevelopment = process.env.NODE_ENV === 'development';
const isLocal = !process.env.NETLIFY;
```

## Build-time vs Runtime Environment

- **Build-time**: Diatur di `netlify.toml` dan digunakan selama proses build
- **Runtime**: Diatur di Netlify dashboard dan tersedia saat aplikasi berjalan

```toml
# netlify.toml
[context.production.environment]
  NODE_ENV = "production"

[context.development.environment]
  NODE_ENV = "development"
```

## Keamanan Environment

- Jangan pernah commit file `.env` atau credentials ke Git
- Jangan tampilkan environment variables langsung di client-side
- Gunakan Next.js API routes untuk mengakses sensitif variables
