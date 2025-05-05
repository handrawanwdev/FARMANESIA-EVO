# Arsitektur FARMANESIA-EVO

## Arsitektur Microservices

FARMANESIA-EVO dibangun dengan arsitektur microservices untuk meningkatkan skalabilitas, ketahanan, dan kemudahan pengembangan. Setiap microservice beroperasi secara independen dengan database sendiri dan diintegrasikan melalui API Gateway.

![Arsitektur Microservices](../assets/architecture-overview.png)

### Komponen Utama

1. **API Gateway**
   - Berperan sebagai single entry point ke semua layanan
   - Mengelola routing permintaan ke microservices yang sesuai
   - Menangani cross-cutting concerns seperti autentikasi dan rate limiting
   - Mengekspos dokumentasi Swagger/OpenAPI untuk semua service

2. **Service Registry (Consul)**
   - Mengelola service discovery
   - Health checking untuk semua microservices
   - Konfigurasi terpusat

3. **Auth Service**
   - Menangani autentikasi dan otorisasi
   - JWT token generation dan validasi
   - Role-based access control

4. **Microservices**
   - **Finance Service**: Mengelola keuangan, transaksi, dan laporan
   - **Inventory Service**: Manajemen stok dan barang
   - **Purchasing Service**: Mengelola pembelian dan supplier
   - **POS Service**: Point of Sale dan transaksi kasir
   - **Customers Service**: Pengelolaan data pelanggan dan segmentasi
   - **Schedules Service**: Jadwal karyawan dan appointment

5. **Database Layer**
   - Database per service (PostgreSQL dan MySQL)
   - Redis untuk caching

6. **Monitoring & Logging**
   - Prometheus untuk metrics
   - Elasticsearch, Logstash, Kibana (ELK Stack) untuk logging
   - Grafana untuk visualisasi

## Topology Jaringan

Berikut adalah topologi jaringan untuk FARMANESIA-EVO:

```
                   +----------------+
                   |                |
+----------+       |   API Gateway  |       +--------------+
|          |       |                |       |              |
|  Client  +------>+----------------+------>+  Front-end   |
|          |       |                |       |              |
+----------+       +-------+--------+       +--------------+
                           |
                           |
                           v
              +------------+-----------+
              |                        |
              |     Service Registry   |
              |                        |
              +------------+-----------+
                           |
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
+------------------+ +---------------+ +---------------+
|                  | |               | |               |
|  Auth Service    | | Customers     | | Schedules     |
|                  | | Service       | | Service       |
+------------------+ +---------------+ +---------------+
          |                |                |
          v                v                v
+------------------+ +---------------+ +---------------+
|                  | |               | |               |
|  Database        | | Database      | | Database      |
|                  | |               | |               |
+------------------+ +---------------+ +---------------+
```

## Data Flow

### General Data Flow

1. Client mengirim permintaan ke API Gateway
2. API Gateway memeriksa otentikasi dan otorisasi melalui Auth Service
3. Jika diotorisasi, API Gateway mengirimkan permintaan ke microservice yang sesuai
4. Microservice memproses permintaan:
   - Mengambil atau menyimpan data dari database sendiri
   - Berkomunikasi dengan service lain jika diperlukan (melalui REST API)
   - Menggunakan Redis untuk caching data yang sering diakses
5. Response dikirim kembali melalui API Gateway ke client

### Data Flow Integrasi Antar Service

![Data Flow Integrasi](../assets/data-flow-integration.png)

#### Contoh: Integrasi Customers dan Schedules

1. **Customer Detail dengan Appointment**
   - Client meminta `/api/integrations/customer/:id/with-appointments`
   - Customers Service memproses permintaan data pelanggan
   - Customers Service melakukan HTTP request ke Schedules Service untuk mendapatkan appointment pelanggan
   - Data digabungkan dan dikembalikan ke client

2. **Pembuatan Appointment**
   - Client mengirim data appointment baru ke Schedules Service
   - Schedules Service melakukan validasi data customer dengan HTTP request ke Customers Service
   - Jika valid, appointment disimpan dan konfirmasi dikirim kembali ke client

## Keunggulan Arsitektur

1. **Skalabilitas**
   - Setiap service dapat di-scale secara independen sesuai kebutuhan
   - Horizontal scaling untuk menangani beban tinggi

2. **Ketahanan (Resilience)**
   - Kegagalan satu service tidak mempengaruhi keseluruhan sistem
   - Circuit breaker pattern untuk mencegah cascading failures
   - Fallback ke mock data saat service lain tidak tersedia

3. **Pengembangan Independen**
   - Tim dapat bekerja pada service yang berbeda secara simultan
   - Deployment independen per service
   - Teknologi yang paling sesuai dapat dipilih untuk setiap service

4. **Keamanan**
   - Isolasi data antar service
   - Autentikasi terpusat dengan JWT
   - Role-based access control

5. **Observability**
   - Monitoring terpadu dengan Prometheus dan Grafana
   - Distributed tracing untuk debug antar service
   - Centralized logging dengan ELK stack
