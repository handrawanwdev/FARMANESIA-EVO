# API Documentation

## OpenAPI/Swagger Documentation

FARMANESIA-EVO menyediakan dokumentasi API lengkap menggunakan standar OpenAPI/Swagger. Dokumentasi ini tersedia melalui API Gateway di endpoint `/api-docs`.

![Swagger UI](../assets/swagger-ui.png)

### Mengakses Swagger UI

1. Pastikan API Gateway berjalan
2. Buka browser dan akses `http://localhost:8000/api-docs`
3. Anda akan melihat dokumentasi interaktif untuk semua microservices

### Integrasi Swagger dalam API Gateway

API Gateway mengintegrasikan dokumentasi Swagger dari semua microservices dan menyajikannya dalam satu UI terpadu:

```javascript
// Integrasi Swagger pada API Gateway
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger-config');

// Setup Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
```

## Struktur API FARMANESIA-EVO

### Standar URL

API FARMANESIA-EVO mengikuti struktur URL yang konsisten:

```
/api/<service-name>/<resource>/<id>
```

Contoh:
- `/api/customers/segments/1`
- `/api/schedules/appointments/5`

### Format Response

Semua endpoint mengembalikan format response yang konsisten:

```json
{
  "success": true,
  "data": {},
  "message": "",
  "errors": null
}
```

Dimana:
- `success`: Boolean yang menunjukkan apakah request berhasil
- `data`: Data utama yang dikembalikan
- `message`: Pesan informasi atau sukses
- `errors`: Array errors jika terjadi kesalahan

### Status Codes

| Status Code | Description                 |
|-------------|-----------------------------|
| 200         | OK - Request berhasil       |
| 201         | Created - Resource dibuat   |
| 400         | Bad Request                 |
| 401         | Unauthorized                |
| 403         | Forbidden                   |
| 404         | Not Found                   |
| 409         | Conflict                    |
| 422         | Unprocessable Entity        |
| 500         | Internal Server Error       |

## Security dan Autentikasi

### JWT Authentication

Semua endpoint API dilindungi dengan JWT Authentication:

```javascript
// Middleware untuk verifikasi token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Akses ditolak. Token tidak disediakan.' 
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ 
        success: false, 
        message: 'Token tidak valid atau kedaluwarsa.' 
      });
    }
    
    req.user = user;
    next();
  });
};

// Penerapan pada routes
app.use('/api/customers', authenticateToken);
app.use('/api/schedules', authenticateToken);
```

### Role-Based Access Control (RBAC)

API menerapkan RBAC untuk membatasi akses:

```javascript
// Middleware untuk verifikasi role
const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Akses ditolak. Autentikasi diperlukan.' 
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Akses ditolak. Role tidak memiliki izin.' 
      });
    }

    next();
  };
};

// Contoh penggunaan pada routes
router.post('/customers', 
  checkRole(['ADMIN', 'MANAGER']), 
  customerController.createCustomer
);
```

## Rate Limiting dan Security Headers

API Gateway menerapkan rate limiting dan security headers:

```javascript
// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 100, // limit 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Terlalu banyak permintaan, coba lagi nanti.'
  }
});

app.use(limiter);

// Security headers dengan Helmet
app.use(helmet());
```

## Customers Service API

### Customers Endpoints

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/customers`              | Mendapatkan daftar pelanggan             | -                            | Array of Customer objects     |
| GET    | `/api/customers/:id`          | Mendapatkan detail pelanggan             | -                            | Customer object               |
| POST   | `/api/customers`              | Membuat pelanggan baru                   | Customer data                | Created Customer object       |
| PUT    | `/api/customers/:id`          | Mengupdate data pelanggan                | Updated Customer data        | Updated Customer object       |
| DELETE | `/api/customers/:id`          | Menghapus pelanggan                      | -                            | Success message               |
| GET    | `/api/customers/:id/notes`    | Mendapatkan catatan pelanggan            | -                            | Array of CustomerNote objects |
| POST   | `/api/customers/:id/notes`    | Menambahkan catatan baru                 | Note content                 | Created CustomerNote object   |

### Segments Endpoints

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/segments`               | Mendapatkan daftar segment               | -                            | Array of Segment objects      |
| GET    | `/api/segments/:id`           | Mendapatkan detail segment               | -                            | Segment object                |
| POST   | `/api/segments`               | Membuat segment baru                     | Segment data                 | Created Segment object        |
| PUT    | `/api/segments/:id`           | Mengupdate data segment                  | Updated Segment data         | Updated Segment object        |
| DELETE | `/api/segments/:id`           | Menghapus segment                        | -                            | Success message               |
| GET    | `/api/segments/:id/customers` | Mendapatkan pelanggan dalam segment      | -                            | Array of Customer objects     |
| POST   | `/api/segments/:id/customers` | Menambahkan pelanggan ke segment         | Customer IDs                 | Success message               |
| DELETE | `/api/segments/:id/customers/:customerId` | Menghapus pelanggan dari segment | -                        | Success message               |

### Request/Response Examples

#### Create Customer

**Request:**
```http
POST /api/customers HTTP/1.1
Host: api.farmanesia-evo.com
Authorization: Bearer [JWT TOKEN]
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "phone": "081234567890",
  "address": "Jl. Sudirman No. 123, Jakarta",
  "birth_date": "1990-01-01",
  "gender": "male"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "tenant_id": 1,
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "081234567890",
    "address": "Jl. Sudirman No. 123, Jakarta",
    "birth_date": "1990-01-01",
    "gender": "male",
    "notes": null,
    "credit_limit": 0,
    "created_at": "2023-04-05T07:12:33.000Z",
    "updated_at": "2023-04-05T07:12:33.000Z"
  },
  "message": "Customer berhasil dibuat"
}
```

## Schedules Service API

### Employees Endpoints

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/employees`              | Mendapatkan daftar karyawan              | -                            | Array of Employee objects     |
| GET    | `/api/employees/:id`          | Mendapatkan detail karyawan              | -                            | Employee object               |
| POST   | `/api/employees`              | Membuat karyawan baru                    | Employee data                | Created Employee object       |
| PUT    | `/api/employees/:id`          | Mengupdate data karyawan                 | Updated Employee data        | Updated Employee object       |
| DELETE | `/api/employees/:id`          | Menghapus karyawan                       | -                            | Success message               |

### Schedules Endpoints

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/schedules`              | Mendapatkan jadwal (dengan filter)       | -                            | Array of Schedule objects     |
| GET    | `/api/schedules/:id`          | Mendapatkan detail jadwal                | -                            | Schedule object               |
| POST   | `/api/schedules`              | Membuat jadwal baru                      | Schedule data                | Created Schedule object       |
| PUT    | `/api/schedules/:id`          | Mengupdate jadwal                        | Updated Schedule data        | Updated Schedule object       |
| DELETE | `/api/schedules/:id`          | Menghapus jadwal                         | -                            | Success message               |
| POST   | `/api/schedules/exchange`     | Mengajukan pertukaran jadwal             | Exchange request data        | Created Exchange object       |
| PUT    | `/api/schedules/exchange/:id` | Merespon pertukaran jadwal               | Response data                | Updated Exchange object       |

### Services Endpoints

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/services`               | Mendapatkan daftar layanan               | -                            | Array of Service objects      |
| GET    | `/api/services/:id`           | Mendapatkan detail layanan               | -                            | Service object                |
| POST   | `/api/services`               | Membuat layanan baru                     | Service data                 | Created Service object        |
| PUT    | `/api/services/:id`           | Mengupdate layanan                       | Updated Service data         | Updated Service object        |
| DELETE | `/api/services/:id`           | Menghapus layanan                        | -                            | Success message               |

### Appointments Endpoints

| Method | Endpoint                      | Description                              | Request Body                 | Response                      |
|--------|-------------------------------|------------------------------------------|------------------------------|------------------------------ |
| GET    | `/api/appointments`           | Mendapatkan daftar appointment           | -                            | Array of Appointment objects  |
| GET    | `/api/appointments/:id`       | Mendapatkan detail appointment           | -                            | Appointment object            |
| POST   | `/api/appointments`           | Membuat appointment baru                 | Appointment data             | Created Appointment object    |
| PUT    | `/api/appointments/:id`       | Mengupdate appointment                   | Updated Appointment data     | Updated Appointment object    |
| DELETE | `/api/appointments/:id`       | Menghapus appointment                    | -                            | Success message               |
| PUT    | `/api/appointments/:id/status`| Mengubah status appointment              | Status data                  | Updated Appointment object    |

### Request/Response Examples

#### Create Appointment

**Request:**
```http
POST /api/appointments HTTP/1.1
Host: api.farmanesia-evo.com
Authorization: Bearer [JWT TOKEN]
Content-Type: application/json

{
  "customer_id": 1,
  "employee_id": 3,
  "service_id": 2,
  "scheduled_date": "2023-04-10T14:30:00.000Z",
  "notes": "Konsultasi rutin bulanan"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 5,
    "tenant_id": 1,
    "customer_id": 1,
    "employee_id": 3,
    "service_id": 2,
    "scheduled_date": "2023-04-10T14:30:00.000Z",
    "duration": 30,
    "status": "pending",
    "notes": "Konsultasi rutin bulanan",
    "created_by": 1,
    "created_at": "2023-04-05T08:25:10.000Z",
    "updated_at": "2023-04-05T08:25:10.000Z"
  },
  "message": "Appointment berhasil dibuat"
}
```

## Integration API

### Integration Endpoints

| Method | Endpoint                                | Description                                        | Request Body | Response                        |
|--------|----------------------------------------|----------------------------------------------------|--------------|---------------------------------|
| GET    | `/api/integrations/customer/:id/with-appointments` | Mendapatkan pelanggan dengan appointments | -         | Customer with appointments      |
| GET    | `/api/integrations/customer/:id/appointments` | Mendapatkan appointment untuk customer tertentu | -          | Array of Appointment objects    |
| GET    | `/api/integrations/customer/:id/check` | Memeriksa keberadaan appointment customer          | -            | Appointment check result        |
| GET    | `/api/integrations/customer-data`      | Mendapatkan data customers dari Customer Service   | -            | Array of Customer objects       |
| GET    | `/api/integrations/segments/:id/stats` | Mendapatkan statistik segment                      | -            | Segment statistics              |
| GET    | `/api/integrations/most-active-customers` | Mendapatkan pelanggan paling aktif              | -            | Array of Customer with counts   |

### Request/Response Examples

#### Get Customer with Appointments

**Request:**
```http
GET /api/integrations/customer/1/with-appointments HTTP/1.1
Host: api.farmanesia-evo.com
Authorization: Bearer [JWT TOKEN]
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "081234567890",
    "address": "Jl. Sudirman No. 123, Jakarta",
    "birth_date": "1990-01-01",
    "gender": "male",
    "notes": null,
    "credit_limit": 0,
    "created_at": "2023-04-05T07:12:33.000Z",
    "updated_at": "2023-04-05T07:12:33.000Z",
    "segments": [
      {
        "id": 2,
        "name": "Regular",
        "description": "Pelanggan yang rutin berkonsultasi"
      }
    ],
    "appointments": [
      {
        "id": 5,
        "scheduled_date": "2023-04-10T14:30:00.000Z",
        "status": "pending",
        "service": {
          "id": 2,
          "name": "Konsultasi Farmasi",
          "duration": 30,
          "price": 50000
        },
        "employee": {
          "id": 3,
          "name": "Dr. Jane Smith",
          "role": "PHARMACIST"
        }
      }
    ]
  },
  "message": "Data pelanggan dengan appointment berhasil diambil"
}
```

## Validasi Request

Semua endpoint API memiliki validasi request menggunakan express-validator:

```javascript
// Contoh validasi untuk create customer
const validateCustomer = [
  body('name')
    .notEmpty().withMessage('Nama harus diisi')
    .isLength({ max: 255 }).withMessage('Nama maksimal 255 karakter'),
  body('email')
    .optional()
    .isEmail().withMessage('Format email tidak valid'),
  body('phone')
    .notEmpty().withMessage('Nomor telepon harus diisi')
    .matches(/^[0-9+\-\s]+$/).withMessage('Nomor telepon hanya boleh berisi angka, +, -, dan spasi')
    .isLength({ min: 10, max: 20 }).withMessage('Nomor telepon harus 10-20 karakter'),
  body('birth_date')
    .optional()
    .isDate().withMessage('Format tanggal lahir tidak valid'),
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other']).withMessage('Gender harus male, female, atau other'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        errors: errors.array()
      });
    }
    next();
  }
];

// Penerapan pada route
router.post('/', validateCustomer, customerController.createCustomer);
```

## Service Health Check API

Setiap service menyediakan endpoint `/health` untuk memeriksa status service:

```http
GET /health HTTP/1.1
Host: api.farmanesia-evo.com
```

**Response:**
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

## API Testing

Semua endpoints memiliki integration test menggunakan Jest, Supertest, dan Chai:

```javascript
// Contoh test untuk get customer endpoint
describe('GET /api/customers/:id', () => {
  it('should get a customer by id', async () => {
    // Setup mock customer data
    const mockCustomer = {
      id: 1,
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '081234567890'
    };
    
    // Mock Sequelize findByPk method
    Customer.findByPk = jest.fn().mockResolvedValue(mockCustomer);
    
    // Make request to the endpoint
    const response = await request(app)
      .get('/api/customers/1')
      .set('Authorization', `Bearer ${testToken}`);
    
    // Assert response
    expect(response.status).to.equal(200);
    expect(response.body).to.have.property('success', true);
    expect(response.body).to.have.property('data');
    expect(response.body.data).to.have.property('id', 1);
    expect(response.body.data).to.have.property('name', 'John Doe');
    expect(response.body.data).to.have.property('email', 'john.doe@example.com');
    expect(response.body.data).to.have.property('phone', '081234567890');
  });
  
  it('should return 404 if customer not found', async () => {
    // Mock Sequelize findByPk method to return null
    Customer.findByPk = jest.fn().mockResolvedValue(null);
    
    // Make request to the endpoint
    const response = await request(app)
      .get('/api/customers/999')
      .set('Authorization', `Bearer ${testToken}`);
    
    // Assert response
    expect(response.status).to.equal(404);
    expect(response.body).to.have.property('success', false);
    expect(response.body).to.have.property('message', 'Pelanggan tidak ditemukan');
  });
});
```
