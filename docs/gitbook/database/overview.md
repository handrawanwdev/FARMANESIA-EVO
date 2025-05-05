# Database Schemas

FARMANESIA-EVO menggunakan pendekatan database per service (Database per Service pattern) di mana setiap microservice memiliki database sendiri untuk menjaga independensi dan ketahanan.

## Database Architecture

Arsitektur database FARMANESIA-EVO mengikuti prinsip-prinsip berikut:

1. **Database per Service**
   - Setiap microservice memiliki database terpisah
   - Tidak ada sharing database antar service
   - Memastikan independensi data dan deployment

2. **Persistensi Poliglot**
   - PostgreSQL untuk sebagian besar service (Customers, Schedules, Finance)
   - MySQL untuk beberapa service yang memerlukan fitur khusus
   - Redis untuk caching dan data yang bersifat sementara

3. **Konsistensi Data**
   - Eventual consistency untuk data yang dibagikan antar service
   - Saga pattern untuk transaksi yang melibatkan multiple service

```mermaid
flowchart TD
    subgraph "Microservices"
        CS[Customers Service]
        SS[Schedules Service]
        FS[Finance Service]
        IS[Inventory Service]
        PS[Purchasing Service]
        POS[POS Service]
    end
    
    subgraph "Databases"
        CDB[(Customers DB)]
        SDB[(Schedules DB)]
        FDB[(Finance DB)]
        IDB[(Inventory DB)]
        PDB[(Purchasing DB)]
        POSDB[(POS DB)]
    end
    
    Redis[(Redis Cache)]
    
    CS --> CDB
    SS --> SDB
    FS --> FDB
    IS --> IDB
    PS --> PDB
    POS --> POSDB
    
    CS -.-> Redis
    SS -.-> Redis
    FS -.-> Redis
    IS -.-> Redis
    PS -.-> Redis
    POS -.-> Redis
    
    style CS fill:#f96,stroke:#f63
    style SS fill:#f96,stroke:#f63
    style Redis fill:#fc9,stroke:#f63
    style CDB fill:#99f,stroke:#66f
    style SDB fill:#99f,stroke:#66f
```

![Database Architecture](../assets/database-architecture.png)

## Database Initialization

FARMANESIA-EVO menggunakan script khusus untuk inisialisasi database:

```bash
# Inisialisasi skema database
./server/database/init-schemas.sh

# Migrasi dan seed data
npm run migrate
npm run seed
```

Database juga dapat diinisialisasi otomatis dengan menjalankan deployment script:

```bash
# Deploy Customers dan Schedules services
./deploy-customers-schedules.sh
```

## Customers Service Database

Customers Service menggunakan PostgreSQL dengan skema `customers_schema`.

### Entity Relationship Diagram

![Customers ERD](../assets/customers-erd.png)

### Tabel Utama

| Tabel          | Deskripsi                                           |
|----------------|-----------------------------------------------------|
| Customer       | Data utama pelanggan                                |
| Segment        | Kategori segmentasi pelanggan                       |
| CustomerSegment| Relasi many-to-many antara Customer dan Segment     |
| CustomerNote   | Catatan terkait pelanggan                           |

Lihat detail struktur tabel di [Customers Database Schema](./customers-schema.md).

## Schedules Service Database

Schedules Service menggunakan PostgreSQL dengan skema `schedules_schema`.

### Entity Relationship Diagram

![Schedules ERD](../assets/schedules-erd.png)

### Tabel Utama

| Tabel             | Deskripsi                                        |
|-------------------|--------------------------------------------------|
| Employee          | Data karyawan                                    |
| EmployeeSchedule  | Jadwal kerja karyawan                           |
| Service           | Layanan yang ditawarkan                          |
| Appointment       | Janji temu dengan pelanggan                      |
| ScheduleExchange  | Request pertukaran jadwal antar karyawan         |

Lihat detail struktur tabel di [Schedules Database Schema](./schedules-schema.md).

## Schema Migration dan Versioning

FARMANESIA-EVO menggunakan Sequelize untuk migrasi database:

```bash
# Generate migration
npx sequelize-cli migration:generate --name add-column-to-customer

# Run migration
npx sequelize-cli db:migrate

# Undo migration
npx sequelize-cli db:migrate:undo
```

Migrasi versi database mengikuti prinsip-prinsip berikut:

1. **Backward Compatible**
   - Perubahan skema harus kompatibel dengan versi sebelumnya
   - Hindari menghapus kolom yang masih digunakan

2. **Migration Versioning**
   - Migrasi disimpan dalam VCS (Git)
   - Timestamp pada nama file untuk ordering

3. **Automated Testing**
   - Setiap perubahan skema memiliki test case
   - Verifikasi migrasi up dan down

## Database Security

Pengamanan database FARMANESIA-EVO mencakup:

1. **Encrypted Connections**
   - SSL/TLS untuk koneksi database

2. **Least Privilege**
   - User database dengan hak akses minimal
   - Penggunaan role yang spesifik per service

3. **Data Encryption**
   - Enkripsi data sensitif
   - Hashing password dan data penting lainnya

4. **Audit Logs**
   - Pencatatan aktivitas database untuk audit

## Database Backup Strategy

Strategi backup database meliputi:

1. **Regular Backups**
   - Full backup harian
   - Incremental backup setiap jam

2. **Point-in-Time Recovery**
   - WAL (Write-Ahead Logging) untuk PostgreSQL
   - Binlog untuk MySQL

3. **Offsite Storage**
   - Backup disimpan di lokasi terpisah
   - Enkripsi data backup

4. **Backup Testing**
   - Pengujian regular proses restore
   - Verifikasi integritas backup

## Integrasi Redis untuk Caching

FARMANESIA-EVO menggunakan Redis untuk caching data yang sering diakses:

```javascript
// Contoh implementasi Redis cache
const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL);

// Set data ke cache
async function setCache(key, data, ttl = 3600) {
  await redis.set(key, JSON.stringify(data), 'EX', ttl);
}

// Get data dari cache
async function getCache(key) {
  const data = await redis.get(key);
  return data ? JSON.parse(data) : null;
}

// Delete cache
async function deleteCache(key) {
  await redis.del(key);
}

// Delete cache dengan pattern
async function deleteCacheByPattern(pattern) {
  const keys = await redis.keys(pattern);
  if (keys.length > 0) {
    await redis.del(keys);
  }
}

module.exports = {
  setCache,
  getCache,
  deleteCache,
  deleteCacheByPattern
};
```

Cache diimplementasikan pada endpoint-endpoint berikut:

1. **Customers Service**
   - GET `/api/customers` - Cache seluruh daftar pelanggan
   - GET `/api/customers/:id` - Cache detail pelanggan
   - GET `/api/segments/:id/customers` - Cache pelanggan per segment

2. **Schedules Service**
   - GET `/api/appointments` - Cache daftar appointment
   - GET `/api/services` - Cache daftar layanan
   - GET `/api/integrations/customer/:id/appointments` - Cache appointment per pelanggan

## Database Monitoring

FARMANESIA-EVO menggunakan tools berikut untuk monitoring database:

1. **Prometheus + Grafana**
   - Monitoring queries per second
   - Connection pool utilization
   - Query latency

2. **PgHero**
   - Query performance monitoring
   - Index suggestions
   - Bloat detection

3. **Custom Health Checks**
   - Regular connection checks
   - Slow query detection
   - Alert system
