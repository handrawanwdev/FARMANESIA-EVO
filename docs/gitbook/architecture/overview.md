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

```mermaid
flowchart TD
    Client[Client Browser] -->|HTTPS| APIGateway[API Gateway]
    
    APIGateway -->|Proxy| Frontend[Frontend Next.js]
    APIGateway -->|Route| AuthService[Auth Service]
    APIGateway -->|Route| ServiceRegistry[Service Registry]
    APIGateway -->|Route| CustomersService[Customers Service]
    APIGateway -->|Route| SchedulesService[Schedules Service]
    
    ServiceRegistry -.->|Register| AuthService
    ServiceRegistry -.->|Register| CustomersService
    ServiceRegistry -.->|Register| SchedulesService
    
    CustomersService <-->|HTTP| SchedulesService
    
    CustomersService -->|Query| CustomersDB[(Customers DB)]
    SchedulesService -->|Query| SchedulesDB[(Schedules DB)]
    
    CustomersService -->|Cache| Redis[(Redis Cache)]
    SchedulesService -->|Cache| Redis
    
    subgraph "Docker Network"
        APIGateway
        Frontend
        AuthService
        ServiceRegistry
        CustomersService
        SchedulesService
        CustomersDB
        SchedulesDB
        Redis
    end
    
    style APIGateway fill:#f96,stroke:#f63
    style CustomersService fill:#f96,stroke:#f63
    style SchedulesService fill:#f96,stroke:#f63
    style Redis fill:#fc9,stroke:#f63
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

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Gateway as API Gateway
    participant Customers as Customers Service
    participant Schedules as Schedules Service
    participant CDB as Customers DB
    participant SDB as Schedules DB
    participant Cache as Redis Cache
    
    Client->>Gateway: Request customer details with appointments
    Gateway->>Customers: Forward request
    
    Customers->>CDB: Query customer data
    CDB-->>Customers: Return customer data
    
    Customers->>Cache: Check for cached appointments
    
    alt Cache hit
        Cache-->>Customers: Return cached appointments
    else Cache miss
        Customers->>Schedules: Request appointments data
        Schedules->>SDB: Query appointments
        SDB-->>Schedules: Return appointments
        Schedules-->>Customers: Return appointments data
        Customers->>Cache: Store in cache (TTL: 15 min)
    end
    
    Customers-->>Gateway: Return combined data
    Gateway-->>Client: Response with customer & appointments
    
    Note over Customers,Schedules: Circuit breaker protects <br> from cascading failures
```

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
