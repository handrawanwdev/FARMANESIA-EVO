# Customers Database Schema

Detail lengkap mengenai struktur database untuk Customers Service di FARMANESIA-EVO.

## Schema Overview

```
customers_schema
├── Customer
├── Segment
├── CustomerSegment
└── CustomerNote
```

## Customer Table

Tabel `Customer` menyimpan informasi lengkap tentang pelanggan apotek.

### Struktur Tabel

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| tenant_id     | INT           | NOT NULL         | ID tenant (apotek)            |
| name          | VARCHAR(255)  | NOT NULL         | Nama pelanggan                |
| email         | VARCHAR(255)  | UNIQUE           | Email pelanggan               |
| phone         | VARCHAR(20)   | NOT NULL, UNIQUE | Nomor telepon                 |
| address       | TEXT          |                  | Alamat lengkap                |
| birth_date    | DATE          |                  | Tanggal lahir                 |
| gender        | ENUM          |                  | Jenis kelamin (male/female/other) |
| notes         | TEXT          |                  | Catatan umum                  |
| credit_limit  | DECIMAL(12,2) | DEFAULT 0        | Batas kredit pelanggan        |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Indexes

| Index Name       | Fields        | Type      | Description                    |
|------------------|---------------|-----------|--------------------------------|
| customer_pk      | id            | PRIMARY   | Primary key                    |
| customer_email   | email         | UNIQUE    | Memastikan email unik          |
| customer_phone   | phone         | UNIQUE    | Memastikan nomor telepon unik  |
| customer_name    | name          | INDEX     | Pencarian berdasarkan nama     |
| customer_tenant  | tenant_id     | INDEX     | Filter berdasarkan tenant      |

### Contoh Data

```sql
INSERT INTO customers_schema.Customer (tenant_id, name, email, phone, address, birth_date, gender, notes, credit_limit, created_at, updated_at)
VALUES
  (1, 'John Doe', 'john.doe@example.com', '081234567890', 'Jl. Sudirman No. 123, Jakarta', '1990-01-01', 'male', 'Pelanggan tetap', 500000, '2023-04-01 10:00:00', '2023-04-01 10:00:00'),
  (1, 'Jane Smith', 'jane.smith@example.com', '081234567891', 'Jl. Thamrin No. 456, Jakarta', '1992-05-15', 'female', 'Pelanggan baru', 0, '2023-04-02 11:30:00', '2023-04-02 11:30:00');
```

### Model Definition

```javascript
// models/Customer.js
const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class Customer extends Model {
    static associate(models) {
      Customer.belongsToMany(models.Segment, { 
        through: models.CustomerSegment,
        foreignKey: 'customer_id' 
      });
      Customer.hasMany(models.CustomerNote, {
        foreignKey: 'customer_id'
      });
    }
  }

  Customer.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    tenant_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    birth_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    credit_limit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'Customer',
    tableName: 'Customer',
    schema: 'customers_schema',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Customer;
};
```

## Segment Table

Tabel `Segment` menyimpan informasi tentang kategori segmentasi pelanggan.

### Struktur Tabel

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| tenant_id     | INT           | NOT NULL         | ID tenant (apotek)            |
| name          | VARCHAR(100)  | NOT NULL         | Nama segment                  |
| description   | TEXT          |                  | Deskripsi segment             |
| criteria      | TEXT          |                  | Kriteria untuk auto-assign    |
| auto_assign   | BOOLEAN       | DEFAULT FALSE    | Otomatis assign pelanggan     |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Indexes

| Index Name       | Fields        | Type      | Description                    |
|------------------|---------------|-----------|--------------------------------|
| segment_pk       | id            | PRIMARY   | Primary key                    |
| segment_name     | name, tenant_id | UNIQUE  | Memastikan nama segment unik per tenant |
| segment_tenant   | tenant_id     | INDEX     | Filter berdasarkan tenant      |

### Contoh Data

```sql
INSERT INTO customers_schema.Segment (tenant_id, name, description, criteria, auto_assign, created_at, updated_at)
VALUES
  (1, 'VIP', 'Pelanggan dengan pembelian tinggi', 'total_purchase > 5000000', true, '2023-04-01 09:00:00', '2023-04-01 09:00:00'),
  (1, 'Regular', 'Pelanggan yang rutin berkonsultasi', 'consultation_count > 5', true, '2023-04-01 09:15:00', '2023-04-01 09:15:00');
```

### Model Definition

```javascript
// models/Segment.js
const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class Segment extends Model {
    static associate(models) {
      Segment.belongsToMany(models.Customer, { 
        through: models.CustomerSegment,
        foreignKey: 'segment_id' 
      });
    }
  }

  Segment.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    tenant_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    criteria: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    auto_assign: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'Segment',
    tableName: 'Segment',
    schema: 'customers_schema',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['name', 'tenant_id']
      }
    ]
  });

  return Segment;
};
```

## CustomerSegment Table

Tabel `CustomerSegment` adalah junction table yang menghubungkan `Customer` dan `Segment` dalam relasi many-to-many.

### Struktur Tabel

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| customer_id   | INT           | FK, NOT NULL     | Foreign key ke Customer       |
| segment_id    | INT           | FK, NOT NULL     | Foreign key ke Segment        |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Indexes

| Index Name             | Fields                   | Type      | Description                    |
|------------------------|--------------------------|-----------|--------------------------------|
| customer_segment_pk    | id                       | PRIMARY   | Primary key                    |
| customer_segment_unique| customer_id, segment_id  | UNIQUE    | Memastikan relasi unik        |
| customer_segment_cust  | customer_id              | INDEX     | Filter berdasarkan customer    |
| customer_segment_seg   | segment_id               | INDEX     | Filter berdasarkan segment     |

### Contoh Data

```sql
INSERT INTO customers_schema.CustomerSegment (customer_id, segment_id, created_at, updated_at)
VALUES
  (1, 1, '2023-04-03 14:25:00', '2023-04-03 14:25:00'), -- John Doe masuk segment VIP
  (2, 2, '2023-04-03 14:30:00', '2023-04-03 14:30:00'); -- Jane Smith masuk segment Regular
```

### Model Definition

```javascript
// models/CustomerSegment.js
const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class CustomerSegment extends Model {
    static associate(models) {
      // Junction table tidak memerlukan associate
    }
  }

  CustomerSegment.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Customer',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    segment_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Segment',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'CustomerSegment',
    tableName: 'CustomerSegment',
    schema: 'customers_schema',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['customer_id', 'segment_id']
      }
    ]
  });

  return CustomerSegment;
};
```

## CustomerNote Table

Tabel `CustomerNote` menyimpan catatan-catatan terkait pelanggan.

### Struktur Tabel

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| customer_id   | INT           | FK, NOT NULL     | Foreign key ke Customer       |
| note          | TEXT          | NOT NULL         | Isi catatan                   |
| created_by    | INT           | FK               | User yang membuat catatan     |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Indexes

| Index Name          | Fields        | Type      | Description                    |
|---------------------|---------------|-----------|--------------------------------|
| customer_note_pk    | id            | PRIMARY   | Primary key                    |
| customer_note_cust  | customer_id   | INDEX     | Filter berdasarkan customer    |
| customer_note_user  | created_by    | INDEX     | Filter berdasarkan user        |

### Contoh Data

```sql
INSERT INTO customers_schema.CustomerNote (customer_id, note, created_by, created_at, updated_at)
VALUES
  (1, 'Pelanggan meminta pengingat untuk konsultasi bulanan', 1, '2023-04-04 10:30:00', '2023-04-04 10:30:00'),
  (1, 'Pelanggan memiliki alergi terhadap Penisilin', 1, '2023-04-04 10:35:00', '2023-04-04 10:35:00');
```

### Model Definition

```javascript
// models/CustomerNote.js
const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class CustomerNote extends Model {
    static associate(models) {
      CustomerNote.belongsTo(models.Customer, {
        foreignKey: 'customer_id'
      });
    }
  }

  CustomerNote.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Customer',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    note: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'CustomerNote',
    tableName: 'CustomerNote',
    schema: 'customers_schema',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return CustomerNote;
};
```

## Migration Scripts

Berikut adalah contoh migration script untuk membuat tabel Customer:

```javascript
// migrations/20230401000000-create-customer.js

'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createSchema('customers_schema');
    
    await queryInterface.createTable('Customer', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      tenant_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: true,
        unique: true
      },
      phone: {
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      birth_date: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      gender: {
        type: Sequelize.ENUM('male', 'female', 'other'),
        allowNull: true
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      credit_limit: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    }, {
      schema: 'customers_schema'
    });
    
    await queryInterface.addIndex('Customer', ['name'], {
      schema: 'customers_schema'
    });
    
    await queryInterface.addIndex('Customer', ['tenant_id'], {
      schema: 'customers_schema'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable({
      tableName: 'Customer',
      schema: 'customers_schema'
    });
  }
};
```
