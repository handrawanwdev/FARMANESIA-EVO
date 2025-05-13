# Struktur Database FARMANESIA-EVO

## 1. Gambaran Umum

FARMANESIA-EVO menggunakan MySQL sebagai database utama dan Sequelize sebagai ORM (Object Relational Mapping). Struktur database dirancang dengan mempertimbangkan normalisasi, performa, dan skalabilitas.

## 2. Entity Relationship Diagram (ERD)

Berikut adalah Entity Relationship Diagram (ERD) utama FARMANESIA-EVO yang menggambarkan hubungan antar entitas:

```
┌──────────────┐       ┌───────────────┐       ┌─────────────────┐
│   Users      │       │   Partners    │       │ PartnerLocations│
├──────────────┤       ├───────────────┤       ├─────────────────┤
│ id           │       │ id            │       │ id              │
│ name         │       │ name          │       │ partnerId       │──┐
│ email        │       │ email         │       │ address         │  │
│ password     │       │ phone         │       │ city            │  │
│ role         │◄──────│ ownerId       │       │ postalCode      │  │
│ createdAt    │       │ status        │       │ isMain          │  │
│ updatedAt    │       │ createdAt     │       │ createdAt       │  │
└──────────────┘       │ updatedAt     │       │ updatedAt       │  │
                       └───────┬───────┘       └─────────────────┘  │
                               │                                     │
                               │                                     │
┌──────────────┐       ┌───────▼───────┐                            │
│  Inventory   │       │PartnerSubscri-│◄───────────────────────────┘
├──────────────┤       │ptions         │
│ id           │       ├───────────────┤       ┌─────────────────┐
│ partnerId    │◄──────│ id            │       │SubscriptionPack-│
│ productId    │       │ partnerId     │       │ages             │
│ quantity     │       │ packageId     │◄──────├─────────────────┤
│ batchNumber  │       │ startDate     │       │ id              │
│ expiryDate   │       │ endDate       │       │ name            │
│ createdAt    │       │ status        │       │ price           │
│ updatedAt    │       │ createdAt     │       │ duration        │
└──────────────┘       │ updatedAt     │       │ isActive        │
                       └───────────────┘       │ createdAt       │
                                               │ updatedAt       │
┌──────────────┐       ┌───────────────┐       └─────────────────┘
│   Products   │       │   Invoices    │
├──────────────┤       ├───────────────┤       ┌─────────────────┐
│ id           │       │ id            │       │SubscriptionFeat-│
│ name         │       │ invoiceNumber │       │ures             │
│ description  │       │ partnerId     │◄──────├─────────────────┤
│ sku          │       │ packageId     │       │ id              │
│ category     │       │ amount        │       │ packageId       │
│ price        │       │ status        │       │ featureName     │
│ createdAt    │       │ dueDate       │       │ description     │
│ updatedAt    │       │ paidDate      │       │ isEnabled       │
└──────────────┘       │ createdAt     │       │ limitValue      │
                       │ updatedAt     │       │ createdAt       │
                       └───────────────┘       │ updatedAt       │
                                               └─────────────────┘
┌──────────────┐       ┌───────────────┐
│  Transactions │       │CreditRatings  │
├──────────────┤       ├───────────────┤
│ id           │       │ id            │
│ partnerId    │◄──────│ partnerId     │
│ amount       │       │ score         │
│ type         │       │ lastUpdated   │
│ status       │       │ metrics       │
│ reference    │       │ history       │
│ notes        │       │ createdAt     │
│ createdAt    │       │ updatedAt     │
│ updatedAt    │       └───────────────┘
└──────────────┘
```

## 3. Detail Skema Database

### 3.1. Tabel Pengguna dan Autentikasi

#### 3.1.1. Users

| Field       | Type         | Constraints       | Description                              |
|-------------|--------------|-------------------|------------------------------------------|
| id          | UUID         | PK                | Primary key menggunakan UUID v4          |
| name        | VARCHAR(255) | NOT NULL          | Nama lengkap pengguna                    |
| email       | VARCHAR(255) | UNIQUE, NOT NULL  | Email pengguna (digunakan untuk login)   |
| password    | VARCHAR(255) | NOT NULL          | Password terenkripsi dengan bcrypt       |
| role        | ENUM         | NOT NULL          | Role: ADMIN, MANAGER, PHARMACIST, CASHIER|
| createdAt   | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt   | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

#### 3.1.2. Sessions

| Field       | Type         | Constraints       | Description                              |
|-------------|--------------|-------------------|------------------------------------------|
| id          | VARCHAR(255) | PK                | Session ID from NextAuth                 |
| userId      | UUID         | FK, NOT NULL      | Reference ke Users.id                    |
| expires     | TIMESTAMP    | NOT NULL          | Waktu kedaluwarsa sesi                   |
| sessionToken| VARCHAR(255) | UNIQUE, NOT NULL  | Token sesi untuk autentikasi            |
| createdAt   | TIMESTAMP    | NOT NULL          | Waktu pembuatan sesi                     |
| updatedAt   | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

### 3.2. Tabel Partner dan Subscription

#### 3.2.1. Partners

| Field       | Type         | Constraints       | Description                              |
|-------------|--------------|-------------------|------------------------------------------|
| id          | UUID         | PK                | Primary key menggunakan UUID v4          |
| name        | VARCHAR(255) | NOT NULL          | Nama apotek                              |
| email       | VARCHAR(255) | UNIQUE, NOT NULL  | Email kontak apotek                      |
| phone       | VARCHAR(20)  | NOT NULL          | Nomor telepon apotek                     |
| ownerId     | UUID         | FK                | Reference ke Users.id (pemilik apotek)   |
| status      | ENUM         | NOT NULL          | Status: ACTIVE, SUSPENDED, INACTIVE      |
| createdAt   | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt   | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

#### 3.2.2. PartnerLocations

| Field       | Type         | Constraints       | Description                              |
|-------------|--------------|-------------------|------------------------------------------|
| id          | UUID         | PK                | Primary key menggunakan UUID v4          |
| partnerId   | UUID         | FK, NOT NULL      | Reference ke Partners.id                 |
| address     | TEXT         | NOT NULL          | Alamat lengkap lokasi apotek             |
| city        | VARCHAR(100) | NOT NULL          | Kota                                     |
| postalCode  | VARCHAR(10)  |                   | Kode pos                                 |
| isMain      | BOOLEAN      | DEFAULT false     | Flag untuk lokasi utama                  |
| createdAt   | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt   | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

#### 3.2.3. SubscriptionPackages

| Field       | Type         | Constraints       | Description                              |
|-------------|--------------|-------------------|------------------------------------------|
| id          | UUID         | PK                | Primary key menggunakan UUID v4          |
| name        | VARCHAR(100) | NOT NULL          | Nama paket (Basic, Professional, Enterprise)|
| description | TEXT         |                   | Deskripsi detail paket                   |
| price       | DECIMAL(12,2)| NOT NULL          | Harga paket                              |
| duration    | INTEGER      | NOT NULL          | Durasi dalam hari                        |
| isActive    | BOOLEAN      | DEFAULT true      | Status aktif paket                       |
| createdAt   | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt   | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

#### 3.2.4. SubscriptionFeatures

| Field            | Type         | Constraints       | Description                              |
|------------------|--------------|-------------------|------------------------------------------|
| id               | UUID         | PK                | Primary key menggunakan UUID v4          |
| subscriptionPackageId | UUID    | FK, NOT NULL      | Reference ke SubscriptionPackages.id    |
| featureName      | VARCHAR(100) | NOT NULL          | Nama fitur                               |
| featureDescription | TEXT       |                   | Deskripsi fitur                          |
| isEnabled        | BOOLEAN      | DEFAULT true      | Status aktif fitur                       |
| limitValue       | INTEGER      |                   | Nilai limit jika ada (null: unlimited)   |
| createdAt        | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt        | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

#### 3.2.5. PartnerSubscriptions

| Field       | Type         | Constraints       | Description                              |
|-------------|--------------|-------------------|------------------------------------------|
| id          | UUID         | PK                | Primary key menggunakan UUID v4          |
| partnerId   | UUID         | FK, NOT NULL      | Reference ke Partners.id                 |
| subscriptionPackageId | UUID | FK, NOT NULL    | Reference ke SubscriptionPackages.id    |
| startDate   | DATE         | NOT NULL          | Tanggal mulai berlangganan               |
| endDate     | DATE         | NOT NULL          | Tanggal berakhir berlangganan            |
| status      | ENUM         | NOT NULL          | Status: ACTIVE, PENDING, EXPIRED, CANCELED|
| createdAt   | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt   | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

### 3.3. Tabel Billing dan Pembayaran

#### 3.3.1. Invoices

| Field          | Type         | Constraints       | Description                              |
|----------------|--------------|-------------------|------------------------------------------|
| id             | UUID         | PK                | Primary key menggunakan UUID v4          |
| invoiceNumber  | VARCHAR(50)  | UNIQUE, NOT NULL  | Nomor invoice (format: INV-YYYYMMDD-XXXX)|
| partnerId      | UUID         | FK, NOT NULL      | Reference ke Partners.id                 |
| subscriptionPackageId | UUID  | FK, NOT NULL      | Reference ke SubscriptionPackages.id    |
| amount         | DECIMAL(12,2)| NOT NULL          | Jumlah tagihan                           |
| status         | ENUM         | NOT NULL          | Status: PENDING, PAID, OVERDUE, CANCELED |
| issueDate      | DATE         | NOT NULL          | Tanggal penerbitan invoice               |
| dueDate        | DATE         | NOT NULL          | Tanggal jatuh tempo                      |
| paidDate       | DATE         |                   | Tanggal pembayaran                       |
| paymentMethod  | VARCHAR(50)  |                   | Metode pembayaran                        |
| period         | VARCHAR(20)  | NOT NULL          | Periode (misalnya: "1 Bulan")            |
| notes          | TEXT         |                   | Catatan tambahan                         |
| createdAt      | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt      | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

#### 3.3.2. FreeTrials

| Field       | Type         | Constraints       | Description                              |
|-------------|--------------|-------------------|------------------------------------------|
| id          | UUID         | PK                | Primary key menggunakan UUID v4          |
| partnerId   | UUID         | FK, NOT NULL      | Reference ke Partners.id                 |
| subscriptionPackageId | UUID | FK, NOT NULL    | Reference ke SubscriptionPackages.id    |
| startDate   | DATE         | NOT NULL          | Tanggal mulai trial                      |
| endDate     | DATE         | NOT NULL          | Tanggal berakhir trial                   |
| status      | ENUM         | NOT NULL          | Status: ACTIVE, EXPIRED, CONVERTED, CANCELED|
| convertedAt | DATE         |                   | Tanggal konversi ke berbayar             |
| createdAt   | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt   | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

#### 3.3.3. PaymentLogs

| Field           | Type         | Constraints       | Description                              |
|-----------------|--------------|-------------------|------------------------------------------|
| id              | UUID         | PK                | Primary key menggunakan UUID v4          |
| invoiceId       | UUID         | FK, NOT NULL      | Reference ke Invoices.id                |
| transactionId   | VARCHAR(100) |                   | ID transaksi dari payment gateway        |
| paymentMethod   | VARCHAR(50)  | NOT NULL          | Metode pembayaran detail                 |
| amount          | DECIMAL(12,2)| NOT NULL          | Jumlah pembayaran                        |
| status          | VARCHAR(50)  | NOT NULL          | Status dari payment gateway              |
| rawResponse     | TEXT         |                   | Response raw dari payment gateway        |
| createdAt       | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt       | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

### 3.4. Tabel Inventory

#### 3.4.1. Products

| Field       | Type         | Constraints       | Description                              |
|-------------|--------------|-------------------|------------------------------------------|
| id          | UUID         | PK                | Primary key menggunakan UUID v4          |
| name        | VARCHAR(255) | NOT NULL          | Nama produk                              |
| description | TEXT         |                   | Deskripsi produk                         |
| sku         | VARCHAR(50)  | UNIQUE            | Stock Keeping Unit                       |
| category    | VARCHAR(100) |                   | Kategori produk                          |
| price       | DECIMAL(12,2)| NOT NULL          | Harga produk                             |
| cost        | DECIMAL(12,2)|                   | Harga modal                              |
| unit        | VARCHAR(20)  | NOT NULL          | Satuan (tablet, botol, dll)              |
| minStock    | INTEGER      |                   | Minimum stock level                      |
| isActive    | BOOLEAN      | DEFAULT true      | Status aktif produk                      |
| createdAt   | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt   | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

#### 3.4.2. Inventory

| Field       | Type         | Constraints       | Description                              |
|-------------|--------------|-------------------|------------------------------------------|
| id          | UUID         | PK                | Primary key menggunakan UUID v4          |
| partnerId   | UUID         | FK, NOT NULL      | Reference ke Partners.id                 |
| productId   | UUID         | FK, NOT NULL      | Reference ke Products.id                 |
| quantity    | INTEGER      | NOT NULL          | Jumlah barang tersedia                   |
| batchNumber | VARCHAR(50)  |                   | Nomor batch produksi                     |
| expiryDate  | DATE         |                   | Tanggal kedaluwarsa                      |
| location    | VARCHAR(100) |                   | Lokasi penyimpanan                       |
| createdAt   | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt   | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

#### 3.4.3. InventoryTransactions

| Field          | Type         | Constraints       | Description                              |
|----------------|--------------|-------------------|------------------------------------------|
| id             | UUID         | PK                | Primary key menggunakan UUID v4          |
| partnerId      | UUID         | FK, NOT NULL      | Reference ke Partners.id                 |
| productId      | UUID         | FK, NOT NULL      | Reference ke Products.id                 |
| transactionType| ENUM         | NOT NULL          | Tipe: PURCHASE, SALE, ADJUSTMENT, RETURN |
| quantity       | INTEGER      | NOT NULL          | Jumlah barang                            |
| batchNumber    | VARCHAR(50)  |                   | Nomor batch produksi                     |
| referenceId    | UUID         |                   | ID referensi ke transaksi terkait        |
| notes          | TEXT         |                   | Catatan transaksi                        |
| createdAt      | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt      | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

### 3.5. Tabel Finance

#### 3.5.1. Transactions

| Field       | Type         | Constraints       | Description                              |
|-------------|--------------|-------------------|------------------------------------------|
| id          | UUID         | PK                | Primary key menggunakan UUID v4          |
| partnerId   | UUID         | FK, NOT NULL      | Reference ke Partners.id                 |
| amount      | DECIMAL(12,2)| NOT NULL          | Jumlah transaksi                         |
| type        | ENUM         | NOT NULL          | Tipe: INCOME, EXPENSE, TRANSFER          |
| category    | VARCHAR(100) | NOT NULL          | Kategori transaksi                       |
| description | TEXT         |                   | Deskripsi transaksi                      |
| reference   | VARCHAR(100) |                   | Referensi eksternal                      |
| date        | DATE         | NOT NULL          | Tanggal transaksi                        |
| createdAt   | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt   | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

#### 3.5.2. CreditRatings

| Field       | Type         | Constraints       | Description                              |
|-------------|--------------|-------------------|------------------------------------------|
| id          | UUID         | PK                | Primary key menggunakan UUID v4          |
| partnerId   | UUID         | FK, NOT NULL      | Reference ke Partners.id                 |
| score       | INTEGER      | NOT NULL          | Skor kredit (0-100)                      |
| lastUpdated | DATE         | NOT NULL          | Tanggal pembaruan terakhir               |
| metrics     | JSON         |                   | Metrik detail dalam JSON                 |
| history     | JSON         |                   | Riwayat perubahan skor dalam JSON        |
| createdAt   | TIMESTAMP    | NOT NULL          | Waktu pembuatan record                   |
| updatedAt   | TIMESTAMP    | NOT NULL          | Waktu update terakhir                    |

## 4. Indeks Database

Berikut adalah indeks yang digunakan untuk meningkatkan performa query:

### 4.1. Indeks Primary

Semua tabel sudah memiliki indeks primary key pada field `id`.

### 4.2. Indeks Foreign Key

Semua foreign key references memiliki indeks untuk meningkatkan performa join.

### 4.3. Indeks Khusus

- **Users**: indeks pada `email` untuk mempercepat login
- **Invoices**: indeks pada `invoiceNumber` untuk pencarian invoice
- **Invoices**: indeks pada `status` dan `dueDate` untuk cek invoice overdue
- **Products**: indeks pada `sku` untuk pencarian produk
- **Inventory**: indeks komposit pada `partnerId` dan `productId` untuk pencarian stok
- **InventoryTransactions**: indeks pada `transactionType` dan `date` untuk reporting
- **Transactions**: indeks pada `type`, `category`, dan `date` untuk financial reporting

## 5. Migrasi Database

FARMANESIA-EVO menggunakan Sequelize Migrations untuk versioning skema database. Format penamaan migrasi mengikuti konvensi:

```
YYYYMMDDHHMISS-nama-migrasi.js
```

Contoh file migrasi:

```javascript
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('SubscriptionFeatures', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      subscriptionPackageId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'SubscriptionPackages',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      featureName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      // ... fields lainnya
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('SubscriptionFeatures');
  }
};
```

## 6. Model Sequelize

Setiap tabel memiliki model Sequelize yang mendefinisikan struktur dan relasi. Contoh model:

```javascript
// models/SubscriptionPackage.js
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class SubscriptionPackage extends Model {
    static associate(models) {
      // Define association with SubscriptionFeature
      SubscriptionPackage.hasMany(models.SubscriptionFeature, {
        foreignKey: 'subscriptionPackageId',
        as: 'features'
      });
      
      // Define association with PartnerSubscription
      SubscriptionPackage.hasMany(models.PartnerSubscription, {
        foreignKey: 'subscriptionPackageId',
        as: 'subscriptions'
      });
      
      // Define association with Invoice
      SubscriptionPackage.hasMany(models.Invoice, {
        foreignKey: 'subscriptionPackageId',
        as: 'invoices'
      });
    }
  }
  
  SubscriptionPackage.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT
    },
    price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'Duration in days'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'SubscriptionPackage',
  });
  
  return SubscriptionPackage;
};
```

## 7. Praktik Terbaik Database

### 7.1. Normalisasi

Database dirancang dengan normalisasi hingga bentuk normal ketiga (3NF) untuk mengurangi redundansi data.

### 7.2. Soft Delete

Untuk entitas penting, digunakan soft delete dengan menambahkan field `deletedAt` (tidak menghapus data secara permanen).

### 7.3. Audit Trail

Untuk tracking perubahan data sensitif, digunakan tabel audit trail terpisah.

### 7.4. Penggunaan UUID

Primary keys menggunakan UUID v4 untuk keamanan dan kemudahan distribusi database di masa depan.

### 7.5. Migrasi Over Sync

Mengutamakan migrasi database dibandingkan `sync()` untuk menjaga integritas data selama pengembangan.

## 8. Backup dan Recovery

### 8.1. Backup Strategy

- Daily incremental backups
- Weekly full backups
- Monthly archives

### 8.2. Recovery Procedure

Prosedur standar tersedia untuk recovery dari backup dengan minimal downtime.
