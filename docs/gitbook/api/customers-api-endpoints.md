# Customers API

Dokumentasi endpoint API untuk modul Customers di aplikasi FARMANESIA-EVO.

## Skema Warna dan Desain

Modul Customers mengikuti skema warna merah-oranye (`from-red-600 to-orange-500`) yang konsisten dengan modul lainnya di FARMANESIA-EVO. Semua komponen menggunakan container card dengan `border-red-100` dan background putih.

API mengimplementasikan pendekatan "Data Mock First" yang menjamin UI tetap berfungsi bahkan ketika database tidak tersedia, dengan graceful fallback ke data simulasi.

## Base URL

```
http://localhost:7072/api/customers
```

## Endpoints

### Customer Management

#### Get All Customers

Mendapatkan daftar semua pelanggan yang terdaftar dalam sistem.

- **URL:** `/api/customers`
- **Method:** `GET`
- **Auth Required:** Yes

**Query Parameters:**

| Parameter | Tipe    | Deskripsi                                        |
|-----------|---------|--------------------------------------------------|
| page      | integer | Halaman yang ingin ditampilkan (default: 1)      |
| limit     | integer | Jumlah data per halaman (default: 10)            |
| search    | string  | Keyword untuk mencari berdasarkan nama/telepon   |
| sort      | string  | Field untuk pengurutan (name, registrationDate)  |
| order     | string  | Urutan asc/desc (default: asc)                   |

**Response Example:**

```json
{
  "success": true,
  "data": {
    "customers": [
      {
        "id": "cust_001",
        "name": "Budi Santoso",
        "phoneNumber": "+628123456789",
        "email": "budi@example.com",
        "address": "Jl. Merdeka No. 123, Jakarta",
        "totalSpent": 1250000,
        "loyaltyPoints": 125,
        "membershipLevel": {
          "id": "level_002",
          "name": "Silver",
          "minimumPoints": 100,
          "color": "#C0C0C0"
        },
        "registrationDate": "2025-01-15T08:30:00Z",
        "lastPurchaseDate": "2025-04-22T14:15:00Z",
        "isActive": true,
        "notes": null
      }
    ],
    "pagination": {
      "total": 58,
      "page": 1,
      "limit": 10,
      "pages": 6
    }
  },
  "message": "Customers retrieved successfully",
  "isFromMock": false
}
```

#### Get Customer by ID

Mendapatkan detail pelanggan berdasarkan ID.

- **URL:** `/api/customers/:id`
- **Method:** `GET`
- **Auth Required:** Yes

**URL Parameters:**

| Parameter | Deskripsi           |
|-----------|---------------------|
| id        | ID unik pelanggan   |

**Response Example:**

```json
{
  "success": true,
  "data": {
    "id": "cust_001",
    "name": "Budi Santoso",
    "phoneNumber": "+628123456789",
    "email": "budi@example.com",
    "address": "Jl. Merdeka No. 123, Jakarta",
    "totalSpent": 1250000,
    "loyaltyPoints": 125,
    "membershipLevel": {
      "id": "level_002",
      "name": "Silver",
      "minimumPoints": 100,
      "color": "#C0C0C0"
    },
    "registrationDate": "2025-01-15T08:30:00Z",
    "lastPurchaseDate": "2025-04-22T14:15:00Z",
    "isActive": true,
    "notes": null
  },
  "message": "Customer retrieved successfully",
  "isFromMock": false
}
```

#### Create New Customer

Menambahkan pelanggan baru ke dalam sistem.

- **URL:** `/api/customers`
- **Method:** `POST`
- **Auth Required:** Yes

**Request Body:**

```json
{
  "name": "Pelanggan Baru",
  "phoneNumber": "+6281234567890",
  "email": "pelanggan@example.com",
  "address": "Jl. Contoh No. 123, Jakarta",
  "notes": "Catatan pelanggan baru"
}
```

**Response Example:**

```json
{
  "success": true,
  "data": {
    "id": "cust_059",
    "name": "Pelanggan Baru",
    "phoneNumber": "+6281234567890",
    "email": "pelanggan@example.com",
    "address": "Jl. Contoh No. 123, Jakarta",
    "totalSpent": 0,
    "loyaltyPoints": 0,
    "membershipLevel": {
      "id": "level_001",
      "name": "Bronze",
      "minimumPoints": 0,
      "color": "#CD7F32"
    },
    "registrationDate": "2025-05-09T10:42:15Z",
    "lastPurchaseDate": null,
    "isActive": true,
    "notes": "Catatan pelanggan baru"
  },
  "message": "Customer created successfully",
  "isFromMock": false
}
```

#### Update Customer

Memperbarui data pelanggan yang sudah ada.

- **URL:** `/api/customers/:id`
- **Method:** `PUT`
- **Auth Required:** Yes

**URL Parameters:**

| Parameter | Deskripsi           |
|-----------|---------------------|
| id        | ID unik pelanggan   |

**Request Body:**

```json
{
  "name": "Pelanggan Update",
  "phoneNumber": "+6287654321098",
  "email": "update@example.com",
  "address": "Jl. Update No. 456, Jakarta",
  "notes": "Catatan pelanggan yang diupdate"
}
```

**Response Example:**

```json
{
  "success": true,
  "data": {
    "id": "cust_001",
    "name": "Pelanggan Update",
    "phoneNumber": "+6287654321098",
    "email": "update@example.com",
    "address": "Jl. Update No. 456, Jakarta",
    "totalSpent": 1250000,
    "loyaltyPoints": 125,
    "membershipLevel": {
      "id": "level_002",
      "name": "Silver",
      "minimumPoints": 100,
      "color": "#C0C0C0"
    },
    "registrationDate": "2025-01-15T08:30:00Z",
    "lastPurchaseDate": "2025-04-22T14:15:00Z",
    "isActive": true,
    "notes": "Catatan pelanggan yang diupdate"
  },
  "message": "Customer updated successfully",
  "isFromMock": false
}
```

#### Delete Customer

Menghapus pelanggan dari sistem.

- **URL:** `/api/customers/:id`
- **Method:** `DELETE`
- **Auth Required:** Yes

**URL Parameters:**

| Parameter | Deskripsi           |
|-----------|---------------------|
| id        | ID unik pelanggan   |

**Response Example:**

```json
{
  "success": true,
  "data": null,
  "message": "Customer deleted successfully",
  "isFromMock": false
}
```

### Customer Statistics

#### Get Customer Statistics

Mendapatkan statistik dan ringkasan pelanggan.

- **URL:** `/api/customers/statistics`
- **Method:** `GET`
- **Auth Required:** Yes

**Response Example:**

```json
{
  "success": true,
  "data": {
    "totalCustomers": 58,
    "activeCustomers": 52,
    "newCustomersThisMonth": 7,
    "averagePurchaseValue": 185000,
    "customerRetentionRate": 87.5,
    "topSpenders": [
      {
        "id": "cust_005",
        "name": "Dewi Lestari",
        "totalSpent": 4750000,
        "membershipLevel": {
          "name": "Gold",
          "color": "#FFD700"
        }
      },
      {
        "id": "cust_018",
        "name": "Ahmad Rivai",
        "totalSpent": 3450000,
        "membershipLevel": {
          "name": "Gold",
          "color": "#FFD700"
        }
      }
    ],
    "recentCustomers": [
      {
        "id": "cust_058",
        "name": "Siti Nurlaila",
        "registrationDate": "2025-05-07T09:12:45Z",
        "membershipLevel": {
          "name": "Bronze",
          "color": "#CD7F32"
        }
      },
      {
        "id": "cust_057",
        "name": "Rudi Hartono",
        "registrationDate": "2025-05-03T14:30:22Z",
        "membershipLevel": {
          "name": "Bronze",
          "color": "#CD7F32"
        }
      }
    ],
    "chartData": {
      "newCustomers": {
        "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        "data": [8, 12, 5, 10, 7, 4]
      },
      "purchaseFrequency": {
        "labels": ["1x", "2-5x", "6-10x", ">10x"],
        "data": [12, 24, 15, 7]
      },
      "membershipDistribution": {
        "labels": ["Bronze", "Silver", "Gold", "Platinum"],
        "data": [30, 18, 8, 2]
      },
      "spendingDistribution": {
        "labels": ["<500k", "500k-1M", "1M-5M", ">5M"],
        "data": [22, 20, 12, 4]
      }
    }
  },
  "message": "Customer statistics retrieved successfully",
  "isFromMock": false
}
```

### Purchase History

#### Get Customer Purchase History

Mendapatkan riwayat pembelian pelanggan.

- **URL:** `/api/customers/purchase-history`
- **Method:** `GET`
- **Auth Required:** Yes

**Query Parameters:**

| Parameter  | Tipe    | Deskripsi                                   |
|------------|---------|---------------------------------------------|
| customerId | string  | ID pelanggan (wajib)                        |
| page       | integer | Halaman yang ingin ditampilkan (default: 1) |
| limit      | integer | Jumlah data per halaman (default: 10)       |

**Response Example:**

```json
{
  "success": true,
  "data": {
    "purchases": [
      {
        "id": "tx_245",
        "customerId": "cust_001",
        "date": "2025-04-22T14:15:00Z",
        "invoiceNumber": "INV/2025/04/00245",
        "totalAmount": 250000,
        "items": [
          {
            "productId": "prod_042",
            "name": "Amoxicillin 500mg",
            "quantity": 2,
            "price": 75000,
            "subtotal": 150000
          },
          {
            "productId": "prod_013",
            "name": "Dexamethasone 0.5mg",
            "quantity": 1,
            "price": 100000,
            "subtotal": 100000
          }
        ],
        "paymentMethod": "CASH",
        "status": "COMPLETED"
      },
      {
        "id": "tx_189",
        "customerId": "cust_001",
        "date": "2025-03-15T10:42:30Z",
        "invoiceNumber": "INV/2025/03/00189",
        "totalAmount": 175000,
        "items": [
          {
            "productId": "prod_027",
            "name": "Paracetamol 500mg",
            "quantity": 1,
            "price": 25000,
            "subtotal": 25000
          },
          {
            "productId": "prod_056",
            "name": "Vitamin C 1000mg",
            "quantity": 3,
            "price": 50000,
            "subtotal": 150000
          }
        ],
        "paymentMethod": "DEBIT_CARD",
        "status": "COMPLETED"
      }
    ],
    "pagination": {
      "total": 8,
      "page": 1,
      "limit": 10,
      "pages": 1
    },
    "summary": {
      "totalPurchases": 8,
      "totalSpent": 1250000,
      "averageTransaction": 156250,
      "highestTransaction": 250000,
      "lowestTransaction": 75000,
      "mostPurchasedProduct": "Vitamin C 1000mg"
    }
  },
  "message": "Purchase history retrieved successfully",
  "isFromMock": false
}
```

### Loyalty Programs

#### Get All Loyalty Programs

Mendapatkan semua program loyalitas yang tersedia.

- **URL:** `/api/customers/loyalty-programs`
- **Method:** `GET`
- **Auth Required:** Yes

**Response Example:**

```json
{
  "success": true,
  "data": {
    "programs": [
      {
        "id": "lp_001",
        "name": "Diskon 5%",
        "description": "Diskon 5% untuk pembelian berikutnya",
        "pointsRequired": 100,
        "reward": "5% discount on next purchase",
        "isActive": true,
        "expiryDate": null,
        "termsAndConditions": "Minimal pembelian Rp 100.000, tidak dapat digabung dengan promo lain"
      },
      {
        "id": "lp_002",
        "name": "Gratis Item",
        "description": "Gratis 1 produk vitamin C",
        "pointsRequired": 250,
        "reward": "Free Vitamin C product",
        "isActive": true,
        "expiryDate": "2025-12-31T23:59:59Z",
        "termsAndConditions": "Hanya berlaku untuk produk vitamin C dengan harga maksimal Rp 50.000"
      },
      {
        "id": "lp_003",
        "name": "Diskon 10%",
        "description": "Diskon 10% untuk pembelian berikutnya",
        "pointsRequired": 500,
        "reward": "10% discount on next purchase",
        "isActive": true,
        "expiryDate": null,
        "termsAndConditions": "Minimal pembelian Rp 200.000, tidak dapat digabung dengan promo lain"
      }
    ],
    "membershipLevels": [
      {
        "id": "level_001",
        "name": "Bronze",
        "minimumPoints": 0,
        "benefits": ["Akumulasi poin", "Penukaran poin"],
        "color": "#CD7F32"
      },
      {
        "id": "level_002",
        "name": "Silver",
        "minimumPoints": 100,
        "benefits": ["Akumulasi poin", "Penukaran poin", "Diskon ulang tahun 5%"],
        "color": "#C0C0C0"
      },
      {
        "id": "level_003",
        "name": "Gold",
        "minimumPoints": 500,
        "benefits": ["Akumulasi poin", "Penukaran poin", "Diskon ulang tahun 10%", "Priority service"],
        "color": "#FFD700"
      },
      {
        "id": "level_004",
        "name": "Platinum",
        "minimumPoints": 1000,
        "benefits": ["Akumulasi poin", "Penukaran poin", "Diskon ulang tahun 15%", "Priority service", "Free delivery"],
        "color": "#E5E4E2"
      }
    ]
  },
  "message": "Loyalty programs retrieved successfully",
  "isFromMock": false
}
```

#### Add Points to Customer

Menambahkan poin loyalitas ke pelanggan.

- **URL:** `/api/customers/loyalty-programs/add-points`
- **Method:** `POST`
- **Auth Required:** Yes

**Request Body:**

```json
{
  "customerId": "cust_001",
  "points": 100,
  "reason": "Pembelian produk"
}
```

**Response Example:**

```json
{
  "success": true,
  "data": {
    "customerId": "cust_001",
    "previousPoints": 125,
    "addedPoints": 100,
    "currentPoints": 225,
    "previousLevel": {
      "id": "level_002",
      "name": "Silver"
    },
    "currentLevel": {
      "id": "level_002",
      "name": "Silver"
    },
    "isLevelUp": false
  },
  "message": "Points added successfully",
  "isFromMock": false
}
```

#### Redeem Loyalty Points

Menukarkan poin loyalitas pelanggan dengan hadiah.

- **URL:** `/api/customers/loyalty-programs/redeem`
- **Method:** `POST`
- **Auth Required:** Yes

**Request Body:**

```json
{
  "customerId": "cust_001",
  "programId": "lp_001",
  "notes": "Penukaran poin untuk diskon"
}
```

**Response Example:**

```json
{
  "success": true,
  "data": {
    "redemptionId": "red_028",
    "customerId": "cust_001",
    "program": {
      "id": "lp_001",
      "name": "Diskon 5%",
      "pointsRequired": 100
    },
    "previousPoints": 225,
    "redeemedPoints": 100,
    "currentPoints": 125,
    "redemptionCode": "DISC5-28052025",
    "redemptionDate": "2025-05-09T10:45:30Z",
    "expiryDate": "2025-06-09T10:45:30Z"
  },
  "message": "Points redeemed successfully",
  "isFromMock": false
}
```

## Error Responses

Semua endpoint API mengembalikan format error yang konsisten:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "phoneNumber",
        "message": "Phone number format is invalid"
      }
    ]
  },
  "isFromMock": false
}
```

**Common Error Codes:**

| Code               | Status Code | Description                                 |
|--------------------|-------------|---------------------------------------------|
| AUTHENTICATION_ERROR | 401        | Token tidak valid atau tidak ada            |
| AUTHORIZATION_ERROR  | 403        | Tidak memiliki izin untuk akses resource    |
| NOT_FOUND            | 404        | Resource tidak ditemukan                    |
| VALIDATION_ERROR     | 422        | Data input tidak valid                      |
| DATABASE_ERROR       | 500        | Error pada database                         |
| SERVER_ERROR         | 500        | Error server lainnya                        |

## Implementasi Fallback

Semua endpoint API dibuat dengan pendekatan "Data Mock First" yang memberikan fallback ke data simulasi jika operasi database gagal. Hal ini memastikan UI tetap berfungsi dengan baik bahkan jika terjadi masalah dengan database.

Flag `isFromMock` pada setiap response menunjukkan apakah data berasal dari database (false) atau dari mock data (true).
