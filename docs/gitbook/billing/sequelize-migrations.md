# Migrasi Database Sequelize untuk Modul Billing

## 1. Pendahuluan

Modul Billing FARMANESIA-EVO menggunakan Sequelize ORM untuk pengelolaan database. Dokumentasi ini menjelaskan struktur skema database, proses migrasi, dan model-model yang digunakan dalam modul Billing.

## 2. Struktur Database Billing

### 2.1 Tabel Utama

Modul Billing terdiri dari beberapa tabel utama:

| Tabel | Deskripsi |
|-------|-----------|
| `Invoices` | Menyimpan data invoice dan pembayaran |
| `SubscriptionPackages` | Paket berlangganan yang tersedia |
| `SubscriptionFeatures` | Fitur-fitur yang termasuk dalam paket berlangganan |
| `PartnerSubscriptions` | Relasi antara partner dan paket berlangganan aktif |
| `FreeTrials` | Informasi masa uji coba partner |
| `SubscriptionTransactions` | Riwayat transaksi berlangganan (upgrade, downgrade, dll.) |
| `PaymentLogs` | Log pembayaran dan integrasi payment gateway |

### 2.2 Diagram Relasi

```
┌────────────────┐       ┌─────────────────────┐       ┌──────────────────────┐
│     Partner    │       │PartnerSubscriptions │       │  SubscriptionPackage │
├────────────────┤       ├─────────────────────┤       ├──────────────────────┤
│ id             │       │ id                  │       │ id                   │
│ name           │○─────○│ partnerId           │       │ name                 │
│ ...            │       │ subscriptionPackageId│○─────○│ price               │
└────────────────┘       │ startDate           │       │ duration             │
                         │ endDate             │       │ ...                  │
                         │ status              │       └──────────────────────┘
                         │ ...                 │                 │
                         └─────────────────────┘                 │
                                   │                             │
                                   │                             │
                ┌─────────────────┐│                             │
                │    FreeTrials   ││                             │
                ├─────────────────┤│                             │
                │ id              ││                             │
                │ partnerId       │○                             │
                │ packageId       │○                             │
                │ startDate       │                              │
                │ endDate         │                              │
                │ status          │                              ○
                │ ...             │                    ┌──────────────────────┐
                └─────────────────┘                    │  SubscriptionFeature │
                                                       ├──────────────────────┤
                         ┌────────────────┐            │ id                   │
                         │    Invoices    │            │ subscriptionPackageId│
                         ├────────────────┤            │ featureName          │
                         │ id             │            │ featureDescription   │
                         │ invoiceNumber  │            │ isEnabled            │
                         │ partnerId      │○           │ limitValue           │
                         │ packageId      │○           │ ...                  │
                         │ amount         │            └──────────────────────┘
                         │ status         │
                         │ ...            │
                         └────────────────┘
```

## 3. Proses Migrasi

### 3.1 File Migrasi Tersedia

Berikut adalah file migrasi yang tersedia untuk modul Billing:

1. `20250501000000-create-subscription-packages.js` - Membuat tabel paket berlangganan
2. `20250501000100-create-partner-subscriptions.js` - Membuat tabel hubungan partner dengan paket berlangganan
3. `20250501000200-create-invoices.js` - Membuat tabel invoice
4. `20250501000300-create-free-trials.js` - Membuat tabel free trial
5. `20250507100200-create-subscription-feature.js` - Membuat tabel fitur paket berlangganan (terbaru)

### 3.2 Detail Migrasi Subscription Feature

File migrasi terbaru `20250507100200-create-subscription-feature.js` membuat tabel untuk menyimpan fitur-fitur yang tersedia dalam setiap paket berlangganan:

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
      featureDescription: {
        type: Sequelize.TEXT
      },
      isEnabled: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      limitValue: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Numeric limit if applicable, null for unlimited or not applicable'
      },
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

### 3.3 Seed Data untuk Fitur-fitur Subscription

File seed untuk mengisi data fitur-fitur pada paket berlangganan:

```javascript
'use strict';
const { v4: uuidv4 } = require('uuid');

// Lookup untuk ID paket berlangganan yang sudah ada
// Catatan: Dalam implementasi sebenarnya, gunakan referensi ke database
const PACKAGE_IDS = {
  BASIC: '3a7e1d9c-4b2a-5c8e-9f7d-6e5d4c3b2a1f',
  PROFESSIONAL: '4b8f2e0d-5c3a-6d9e-0f1g-7h2i3j4k5l6m',
  ENTERPRISE: '5c9g3f1h-6d4e-7i5j-2k3l-8m6n4o7p5q8r'
};

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    
    // Basic Package Features
    const basicFeatures = [
      {
        id: uuidv4(),
        subscriptionPackageId: PACKAGE_IDS.BASIC,
        featureName: 'Manajemen Produk',
        featureDescription: 'Pengelolaan data produk dasar',
        isEnabled: true,
        limitValue: 1000, // Maksimal 1000 produk
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        subscriptionPackageId: PACKAGE_IDS.BASIC,
        featureName: 'POS (Point of Sale)',
        featureDescription: 'Sistem kasir dasar',
        isEnabled: true,
        limitValue: null, // Tidak terbatas
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        subscriptionPackageId: PACKAGE_IDS.BASIC,
        featureName: 'Laporan Harian',
        featureDescription: 'Laporan penjualan harian',
        isEnabled: true,
        limitValue: 30, // Riwayat 30 hari
        createdAt: now,
        updatedAt: now
      },
      // ... fitur lainnya
    ];
    
    // Professional Package Features
    const professionalFeatures = [
      {
        id: uuidv4(),
        subscriptionPackageId: PACKAGE_IDS.PROFESSIONAL,
        featureName: 'Manajemen Produk',
        featureDescription: 'Pengelolaan data produk lengkap',
        isEnabled: true,
        limitValue: 5000, // Maksimal 5000 produk
        createdAt: now,
        updatedAt: now
      },
      // ... fitur lainnya
    ];
    
    // Enterprise Package Features
    const enterpriseFeatures = [
      {
        id: uuidv4(),
        subscriptionPackageId: PACKAGE_IDS.ENTERPRISE,
        featureName: 'Manajemen Produk',
        featureDescription: 'Pengelolaan data produk tanpa batas',
        isEnabled: true,
        limitValue: null, // Tidak terbatas
        createdAt: now,
        updatedAt: now
      },
      // ... fitur lainnya
    ];
    
    // Gabungkan semua fitur
    const allFeatures = [...basicFeatures, ...professionalFeatures, ...enterpriseFeatures];
    
    // Insert data ke tabel SubscriptionFeatures
    await queryInterface.bulkInsert('SubscriptionFeatures', allFeatures);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('SubscriptionFeatures', null, {});
  }
};
```

## 4. Model Sequelize

### 4.1 Model SubscriptionFeature

```javascript
// server/sequelize/models/SubscriptionFeature.js
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class SubscriptionFeature extends Model {
    static associate(models) {
      // Define association with SubscriptionPackage
      SubscriptionFeature.belongsTo(models.SubscriptionPackage, {
        foreignKey: 'subscriptionPackageId',
        as: 'subscriptionPackage'
      });
    }
  }
  
  SubscriptionFeature.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    subscriptionPackageId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    featureName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    featureDescription: {
      type: DataTypes.TEXT
    },
    isEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    limitValue: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'SubscriptionFeature',
  });
  
  return SubscriptionFeature;
};
```

### 4.2 Model SubscriptionPackage

```javascript
// server/sequelize/models/SubscriptionPackage.js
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

## 5. Menjalankan Migrasi

### 5.1 Migrasi dalam Development Environment

```bash
# Menjalankan semua migrasi yang belum dijalankan
npx sequelize-cli db:migrate

# Menjalankan migrasi spesifik
npx sequelize-cli db:migrate --name 20250507100200-create-subscription-feature.js

# Menjalankan seed data
npx sequelize-cli db:seed:all
```

### 5.2 Migrasi dalam Production Environment

```bash
# Pastikan variabel environment DATABASE_URL sudah diset
NODE_ENV=production npx sequelize-cli db:migrate

# Atau menggunakan flag URL secara langsung
npx sequelize-cli db:migrate --url mysql://user:password@host:port/database
```

### 5.3 Rollback Migrasi

```bash
# Rollback migrasi terakhir
npx sequelize-cli db:migrate:undo

# Rollback semua migrasi
npx sequelize-cli db:migrate:undo:all

# Rollback ke migrasi tertentu
npx sequelize-cli db:migrate:undo:all --to 20250501000000-create-subscription-packages.js
```

## 6. Integrasi dengan API

### 6.1 API Endpoint untuk Fitur Subscription

```javascript
// pages/api/billing/subscription-packages/[id]/features.js
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { SubscriptionFeature, SubscriptionPackage } from "@/server/sequelize/models";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  
  const { id } = req.query;
  
  if (req.method === 'GET') {
    try {
      // Verifikasi bahwa paket subscription ada
      const subscriptionPackage = await SubscriptionPackage.findByPk(id);
      
      if (!subscriptionPackage) {
        return res.status(404).json({ error: "Subscription package not found" });
      }
      
      // Ambil fitur-fitur paket
      const features = await SubscriptionFeature.findAll({
        where: { subscriptionPackageId: id },
        order: [['featureName', 'ASC']]
      });
      
      return res.status(200).json({ 
        subscriptionPackage: {
          id: subscriptionPackage.id,
          name: subscriptionPackage.name,
          price: subscriptionPackage.price,
          duration: subscriptionPackage.duration
        },
        features: features 
      });
    } catch (error) {
      console.error("Error fetching subscription features:", error);
      return res.status(500).json({ error: "Failed to fetch subscription features" });
    }
  } else {
    return res.status(405).json({ error: "Method not allowed" });
  }
}
```

### 6.2 Migrasi vs. Sync

Dalam pengembangan aplikasi FARMANESIA-EVO, kami menggunakan pendekatan **migration-first** dibandingkan `sync()` karena:

1. **Versioning Database**: Migrasi memungkinkan kontrol versi perubahan skema database
2. **Pemeliharaan Integritas Data**: Migrasi menyediakan mekanisme `up` dan `down` yang jelas
3. **Deployment yang Aman**: Mengurangi risiko kehilangan data saat deployment
4. **Kolaborasi Tim**: Memberikan cara yang konsisten untuk semua developer melakukan perubahan skema

## 7. Praktik Terbaik

1. **Selalu gunakan migrasi** untuk perubahan skema database, hindari `sync()`
2. **Selalu buat backup database** sebelum menjalankan migrasi di production
3. **Uji migrasi di development** sebelum menerapkan ke production
4. **Gunakan transaction** dalam migrasi untuk menjaga konsistensi data
5. **Berikan nama yang jelas** untuk file migrasi dengan format timestamp
6. **Dokumentasikan perubahan** pada file migrasi dengan komentar
