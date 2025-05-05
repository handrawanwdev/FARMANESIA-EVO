# Integrasi Antar Service

Dokumen ini menjelaskan bagaimana microservices dalam FARMANESIA-EVO berkomunikasi dan berinteraksi satu sama lain, dengan fokus khusus pada integrasi antara Customers Service dan Schedules Service.

## Prinsip Umum Integrasi

FARMANESIA-EVO mengadopsi beberapa prinsip integrasi antar service:

1. **REST API sebagai kontrak komunikasi**
   - Semua service berkomunikasi melalui RESTful API
   - Format data menggunakan JSON

2. **Kemandirian Service (Service Autonomy)**
   - Setiap service memiliki database sendiri
   - Desain domain yang jelas dengan batasan tanggung jawab

3. **Penanganan Kesalahan dan Ketahanan**
   - Circuit breaker pattern untuk mencegah cascading failures
   - Fallback ke data lokal/mock jika service lain tidak tersedia
   - Retry dengan backoff untuk komunikasi yang gagal

4. **Caching dengan Redis**
   - Caching data yang sering diakses untuk mengurangi beban komunikasi antar service
   - Invalidasi cache yang tepat saat data berubah

## Integrasi Customers dan Schedules

Integrasi antara Customers dan Schedules service adalah contoh utama integrasi antar service dalam FARMANESIA-EVO. Keduanya memiliki relasi yang erat karena appointment (jadwal konsultasi) selalu melibatkan pelanggan.

### Alur Data dan Workflow

#### 1. Membuat Appointment untuk Pelanggan

```mermaid
sequenceDiagram
    actor U as User
    participant AG as API Gateway
    participant SS as Schedules Service
    participant CS as Customers Service
    participant DB as Schedules DB
    participant R as Redis Cache
    
    U->>AG: POST /api/appointments (data pelanggan + jadwal)
    AG->>SS: Forward request
    SS->>R: Check customer cache
    alt Customer data in cache
        R-->>SS: Return cached customer data
    else Cache miss
        SS->>CS: GET /api/customers/:id
        CS-->>SS: Return customer data
        SS->>R: Store in cache (TTL: 1 hour)
    end
    SS->>SS: Validate schedule availability
    SS->>DB: Save appointment
    SS-->>AG: Return appointment data
    AG-->>U: Response with created appointment
```

#### 2. Melihat Detail Pelanggan dengan Riwayat Appointment

```mermaid
sequenceDiagram
    actor U as User
    participant AG as API Gateway
    participant CS as Customers Service
    participant SS as Schedules Service
    participant CDB as Customers DB
    participant R as Redis Cache
    
    U->>AG: GET /api/customers/:id?include_appointments=true
    AG->>CS: Forward request
    CS->>CDB: Get customer data
    CS->>R: Check appointments cache
    alt Appointments in cache
        R-->>CS: Return cached appointments
    else Cache miss
        CS->>SS: GET /api/integrations/customer/:id/appointments
        SS-->>CS: Return appointments data
        CS->>R: Store in cache (TTL: 30 min)
    end
    CS-->>AG: Return customer with appointments
    AG-->>U: Response with full customer data
```

#### 3. Menghapus Pelanggan dengan Validasi Appointment

```mermaid
sequenceDiagram
    actor U as User
    participant AG as API Gateway
    participant CS as Customers Service
    participant SS as Schedules Service
    participant CDB as Customers DB
    
    U->>AG: DELETE /api/customers/:id
    AG->>CS: Forward request
    CS->>SS: GET /api/integrations/customer/:id/check
    SS-->>CS: Return has_appointments status
    
    alt No active appointments
        CS->>CDB: Delete customer
        CS-->>AG: Return success
    else Has active appointments
        CS-->>AG: Return error: Cannot delete
    end
    AG-->>U: Response with result
```

### API Kontrak Integrasi

#### Schedules Service ke Customers Service

| Endpoint                           | Method | Purpose                            | Response                    |
|------------------------------------|--------|------------------------------------|-----------------------------|
| `/api/customers/:id`               | GET    | Mendapatkan detail pelanggan       | Customer object             |
| `/api/integrations/customer-data?ids=1,2,3` | GET | Mendapatkan data multiple customers | Array of Customer objects |

#### Customers Service ke Schedules Service

| Endpoint                           | Method | Purpose                            | Response                    |
|------------------------------------|--------|------------------------------------|-----------------------------|
| `/api/integrations/customer/:id/appointments` | GET | Mendapatkan appointment pelanggan | Array of Appointment objects |
| `/api/integrations/customer/:id/check` | GET | Cek keberadaan appointment aktif  | Boolean has_appointments    |

### Implementasi Circuit Breaker

Circuit breaker diimplementasikan untuk mencegah cascading failures jika salah satu service tidak tersedia:

```javascript
// Contoh implementasi circuit breaker pada Customers Service saat memanggil Schedules Service

const CircuitBreaker = require('opossum');

// Konfigurasi circuit breaker
const options = {
  failureThreshold: 3,           // Jumlah kegagalan sebelum circuit terbuka
  resetTimeout: 10000,           // Waktu sebelum mencoba menutup circuit (ms)
  timeout: 5000,                 // Batas waktu permintaan (ms)
  errorThresholdPercentage: 50   // Persentase error untuk membuka circuit
};

// Fungsi untuk mendapatkan appointment customer
async function getCustomerAppointments(customerId) {
  try {
    const response = await axios.get(
      `${SCHEDULES_SERVICE_URL}/api/integrations/customer/${customerId}/appointments`
    );
    return response.data;
  } catch (error) {
    logger.error(`Error fetching appointments: ${error.message}`);
    throw error;
  }
}

// Membuat circuit breaker
const appointmentsBreaker = new CircuitBreaker(getCustomerAppointments, options);

// Menambahkan fallback jika circuit terbuka
appointmentsBreaker.fallback(() => {
  logger.warn('Circuit breaker is open, returning empty appointments array');
  return { success: true, data: [], warnings: ['Layanan jadwal sedang tidak tersedia'] };
});

// Penggunaan pada endpoint
router.get('/customer/:customerId/with-appointments', async (req, res) => {
  try {
    const { customerId } = req.params;
    const customer = await Customer.findByPk(customerId);
    
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Pelanggan tidak ditemukan' });
    }
    
    // Menggunakan circuit breaker untuk mendapatkan appointment
    const appointmentsResponse = await appointmentsBreaker.fire(customerId);
    
    const customerData = customer.toJSON();
    customerData.appointments = appointmentsResponse.data || [];
    
    res.json({
      success: true,
      data: customerData,
      warnings: appointmentsResponse.warnings
    });
  } catch (error) {
    logger.error(`Error: ${error.message}`);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan',
      error: error.message
    });
  }
});
```

### Implementasi Caching dengan Redis

Caching diimplementasikan untuk meningkatkan performa komunikasi antar service:

```javascript
// Contoh implementasi caching pada Schedules Service

const { getCache, setCache, deleteCache } = require('../utils/cache');

// Endpoint untuk mendapatkan appointments customer
router.get('/customer/:customerId/appointments', async (req, res) => {
  try {
    const { customerId } = req.params;
    const cacheKey = `customer:${customerId}:appointments`;
    
    // Coba dapatkan dari cache terlebih dahulu
    const cachedData = await getCache(cacheKey);
    if (cachedData) {
      return res.json({
        success: true,
        data: cachedData,
        cached: true
      });
    }
    
    // Jika tidak ada di cache, ambil dari database
    const appointments = await Appointment.findAll({
      where: { customer_id: customerId },
      include: [
        { model: Employee, attributes: ['id', 'name', 'role'] },
        { model: Service, attributes: ['id', 'name', 'duration', 'price'] }
      ],
      order: [['scheduled_date', 'DESC']]
    });
    
    // Simpan ke cache dengan TTL 15 menit
    await setCache(cacheKey, appointments, 900);
    
    res.json({
      success: true,
      data: appointments
    });
  } catch (error) {
    logger.error(`Error: ${error.message}`);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan', 
      error: error.message 
    });
  }
});

// Invalidasi cache saat ada perubahan
router.put('/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findByPk(id);
    
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment tidak ditemukan' });
    }
    
    // Update appointment
    await appointment.update(req.body);
    
    // Invalidasi cache
    await deleteCache(`customer:${appointment.customer_id}:appointments`);
    
    res.json({
      success: true,
      data: appointment,
      message: 'Appointment berhasil diupdate'
    });
  } catch (error) {
    logger.error(`Error: ${error.message}`);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan', 
      error: error.message 
    });
  }
});
```

## Monitoring Integrasi

Untuk memantau kesehatan integrasi antar service, FARMANESIA-EVO mengimplementasikan health check endpoint pada setiap service yang memeriksa koneksi ke service lain:

```javascript
// Health check endpoint yang memeriksa koneksi ke service lain
app.get('/health', async (req, res) => {
  try {
    const healthStatus = {
      service: 'customers-service',
      status: 'healthy',
      timestamp: new Date().toISOString(),
      dependencies: []
    };
    
    // Cek koneksi database
    try {
      await sequelize.authenticate();
      healthStatus.dependencies.push({
        name: 'database',
        status: 'healthy'
      });
    } catch (error) {
      healthStatus.dependencies.push({
        name: 'database',
        status: 'unhealthy',
        error: error.message
      });
      healthStatus.status = 'degraded';
    }
    
    // Cek koneksi ke Schedules Service
    try {
      const response = await axios.get(`${SCHEDULES_SERVICE_URL}/health`, { timeout: 2000 });
      if (response.status === 200) {
        healthStatus.dependencies.push({
          name: 'schedules-service',
          status: 'healthy'
        });
      } else {
        healthStatus.dependencies.push({
          name: 'schedules-service',
          status: 'degraded',
          statusCode: response.status
        });
        healthStatus.status = 'degraded';
      }
    } catch (error) {
      healthStatus.dependencies.push({
        name: 'schedules-service',
        status: 'unhealthy',
        error: error.message
      });
      healthStatus.status = 'degraded';
    }
    
    // Cek koneksi Redis
    try {
      if (await redisClient.ping() === 'PONG') {
        healthStatus.dependencies.push({
          name: 'redis-cache',
          status: 'healthy'
        });
      } else {
        throw new Error('Redis ping failed');
      }
    } catch (error) {
      healthStatus.dependencies.push({
        name: 'redis-cache',
        status: 'unhealthy',
        error: error.message
      });
      healthStatus.status = 'degraded';
    }
    
    // Jika semua dependen unhealthy, service dianggap unhealthy
    if (healthStatus.dependencies.every(dep => dep.status === 'unhealthy')) {
      healthStatus.status = 'unhealthy';
    }
    
    res.status(healthStatus.status === 'healthy' ? 200 : 
               healthStatus.status === 'degraded' ? 200 : 500)
       .json(healthStatus);
  } catch (error) {
    res.status(500).json({
      service: 'customers-service',
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});
```

## Best Practices Yang Diterapkan

1. **Idempotency**
   - API dirancang untuk menjadi idempoten ketika diperlukan
   - Mencegah duplikasi data jika API dipanggil lebih dari sekali

2. **Versioning**
   - API memiliki dukungan versioning untuk perubahan kontrak
   - Memungkinkan evolusi API tanpa merusak integrasi yang ada

3. **Konsistensi Format Response**
   - Format response yang konsisten di semua service
   - Struktur data yang standar: `{ success, data, message, errors }`

4. **Transparansi Kesalahan**
   - Pesan error yang jelas dan informatif
   - Logging yang komprehensif untuk debugging

5. **Documentation as Code**
   - Dokumentasi OpenAPI/Swagger yang selalu diperbarui
   - Dokumentasi termasuk dalam repo code

## Skema Warna UI Konsisten

Semua komponen UI yang menampilkan data integrasi mengikuti skema warna standar FARMANESIA-EVO:

- Gradient dari merah ke oranye (`from-red-600 to-orange-500`) untuk elemen utama
- Container card dengan `border-red-100`, background putih, dan `shadow-sm`
- Hover effects dengan `bg-red-50` dan `text-red-600`
- Notification badges menggunakan warna merah untuk peringatan dan oranye untuk informasi

![UI Components](../assets/integration-ui.png)
