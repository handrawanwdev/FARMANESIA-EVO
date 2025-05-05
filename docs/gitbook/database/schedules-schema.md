# Schedules Database Schema

Detail lengkap mengenai struktur database untuk Schedules Service di FARMANESIA-EVO.

## Schema Overview

```
schedules_schema
├── Employee
├── EmployeeSchedule
├── Service
├── Appointment
└── ScheduleExchange
```

## Employee Table

Tabel `Employee` menyimpan informasi tentang karyawan apotek.

### Struktur Tabel

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| tenant_id     | INT           | NOT NULL         | ID tenant (apotek)            |
| name          | VARCHAR(255)  | NOT NULL         | Nama karyawan                 |
| role          | ENUM          | NOT NULL         | Peran (PHARMACIST, CASHIER, etc.) |
| email         | VARCHAR(255)  | UNIQUE           | Email karyawan                |
| phone         | VARCHAR(20)   | NOT NULL         | Nomor telepon                 |
| address       | TEXT          |                  | Alamat lengkap                |
| user_id       | INT           | FK               | User ID untuk login           |
| status        | ENUM          | DEFAULT 'active' | Status (active, inactive, on_leave) |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Indexes

| Index Name       | Fields        | Type      | Description                    |
|------------------|---------------|-----------|--------------------------------|
| employee_pk      | id            | PRIMARY   | Primary key                    |
| employee_email   | email         | UNIQUE    | Memastikan email unik          |
| employee_user    | user_id       | INDEX     | Relasi dengan user             |
| employee_tenant  | tenant_id     | INDEX     | Filter berdasarkan tenant      |
| employee_role    | role          | INDEX     | Filter berdasarkan peran       |

### Contoh Data

```sql
INSERT INTO schedules_schema.Employee (tenant_id, name, role, email, phone, address, user_id, status, created_at, updated_at)
VALUES
  (1, 'Dr. Jane Smith', 'PHARMACIST', 'jane.smith@example.com', '081234567890', 'Jl. Sudirman No. 123, Jakarta', 1, 'active', '2023-04-01 09:00:00', '2023-04-01 09:00:00'),
  (1, 'John Doe', 'CASHIER', 'john.doe@example.com', '081234567891', 'Jl. Thamrin No. 456, Jakarta', 2, 'active', '2023-04-01 09:15:00', '2023-04-01 09:15:00');
```

### Model Definition

```javascript
// models/Employee.js
const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class Employee extends Model {
    static associate(models) {
      Employee.hasMany(models.EmployeeSchedule, {
        foreignKey: 'employee_id'
      });
      Employee.hasMany(models.Appointment, {
        foreignKey: 'employee_id'
      });
      Employee.hasMany(models.ScheduleExchange, {
        foreignKey: 'requested_by',
        as: 'requestedExchanges'
      });
      Employee.hasMany(models.ScheduleExchange, {
        foreignKey: 'requested_to',
        as: 'receivedExchanges'
      });
    }
  }

  Employee.init({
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
    role: {
      type: DataTypes.ENUM('PHARMACIST', 'CASHIER', 'MANAGER', 'ADMIN', 'STAFF'),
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
      allowNull: false
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'on_leave'),
      allowNull: false,
      defaultValue: 'active'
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
    modelName: 'Employee',
    tableName: 'Employee',
    schema: 'schedules_schema',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Employee;
};
```

## EmployeeSchedule Table

Tabel `EmployeeSchedule` menyimpan jadwal kerja karyawan.

### Struktur Tabel

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| employee_id   | INT           | FK, NOT NULL     | Foreign key ke Employee       |
| date          | DATE          | NOT NULL         | Tanggal jadwal                |
| shift         | ENUM          | NOT NULL         | Shift (Pagi, Siang, Malam, Libur) |
| start_time    | TIME          | NOT NULL         | Waktu mulai                   |
| end_time      | TIME          | NOT NULL         | Waktu selesai                 |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Indexes

| Index Name       | Fields                | Type      | Description                    |
|------------------|----------------------|-----------|--------------------------------|
| emp_schedule_pk  | id                   | PRIMARY   | Primary key                    |
| emp_schedule_emp | employee_id          | INDEX     | Filter berdasarkan karyawan    |
| emp_schedule_date| date                 | INDEX     | Filter berdasarkan tanggal     |
| emp_schedule_unique | employee_id, date | UNIQUE    | Jadwal unik per karyawan per hari |

### Contoh Data

```sql
INSERT INTO schedules_schema.EmployeeSchedule (employee_id, date, shift, start_time, end_time, created_at, updated_at)
VALUES
  (1, '2023-04-10', 'Pagi', '08:00:00', '16:00:00', '2023-04-01 10:00:00', '2023-04-01 10:00:00'),
  (1, '2023-04-11', 'Siang', '16:00:00', '23:00:00', '2023-04-01 10:05:00', '2023-04-01 10:05:00'),
  (2, '2023-04-10', 'Siang', '16:00:00', '23:00:00', '2023-04-01 10:10:00', '2023-04-01 10:10:00'),
  (2, '2023-04-11', 'Pagi', '08:00:00', '16:00:00', '2023-04-01 10:15:00', '2023-04-01 10:15:00');
```

### Model Definition

```javascript
// models/EmployeeSchedule.js
const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class EmployeeSchedule extends Model {
    static associate(models) {
      EmployeeSchedule.belongsTo(models.Employee, {
        foreignKey: 'employee_id'
      });
      EmployeeSchedule.hasMany(models.ScheduleExchange, {
        foreignKey: 'original_schedule',
        as: 'originalExchanges'
      });
      EmployeeSchedule.hasMany(models.ScheduleExchange, {
        foreignKey: 'target_schedule',
        as: 'targetExchanges'
      });
    }
  }

  EmployeeSchedule.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    employee_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Employee',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    shift: {
      type: DataTypes.ENUM('Pagi', 'Siang', 'Malam', 'Libur'),
      allowNull: false
    },
    start_time: {
      type: DataTypes.TIME,
      allowNull: false
    },
    end_time: {
      type: DataTypes.TIME,
      allowNull: false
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
    modelName: 'EmployeeSchedule',
    tableName: 'EmployeeSchedule',
    schema: 'schedules_schema',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['employee_id', 'date']
      }
    ]
  });

  return EmployeeSchedule;
};
```

## Service Table

Tabel `Service` menyimpan informasi tentang layanan yang ditawarkan apotek.

### Struktur Tabel

| Field         | Type          | Constraints      | Description                    |
|---------------|---------------|------------------|--------------------------------|
| id            | INT           | PK, AUTO_INCREMENT | Primary key                  |
| tenant_id     | INT           | NOT NULL         | ID tenant (apotek)            |
| name          | VARCHAR(255)  | NOT NULL         | Nama layanan                  |
| description   | TEXT          |                  | Deskripsi layanan             |
| duration      | INT           | NOT NULL         | Durasi dalam menit            |
| price         | DECIMAL(12,2) | NOT NULL         | Harga layanan                 |
| required_role | ENUM          | NOT NULL         | Peran yang dibutuhkan         |
| is_active     | BOOLEAN       | DEFAULT TRUE     | Status aktif                  |
| created_at    | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at    | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Indexes

| Index Name      | Fields               | Type      | Description                    |
|-----------------|----------------------|-----------|--------------------------------|
| service_pk      | id                   | PRIMARY   | Primary key                    |
| service_name    | name, tenant_id      | UNIQUE    | Nama service unik per tenant   |
| service_tenant  | tenant_id            | INDEX     | Filter berdasarkan tenant      |
| service_role    | required_role        | INDEX     | Filter berdasarkan role        |
| service_active  | is_active            | INDEX     | Filter berdasarkan status      |

### Contoh Data

```sql
INSERT INTO schedules_schema.Service (tenant_id, name, description, duration, price, required_role, is_active, created_at, updated_at)
VALUES
  (1, 'Konsultasi Umum', 'Konsultasi kesehatan umum', 30, 50000, 'PHARMACIST', true, '2023-04-01 11:00:00', '2023-04-01 11:00:00'),
  (1, 'Konsultasi Farmasi', 'Konsultasi penggunaan obat', 30, 50000, 'PHARMACIST', true, '2023-04-01 11:05:00', '2023-04-01 11:05:00'),
  (1, 'Pengukuran Tekanan Darah', 'Pemeriksaan tekanan darah', 15, 20000, 'STAFF', true, '2023-04-01 11:10:00', '2023-04-01 11:10:00'),
  (1, 'Tes Gula Darah', 'Pemeriksaan kadar gula darah', 15, 25000, 'STAFF', true, '2023-04-01 11:15:00', '2023-04-01 11:15:00'),
  (1, 'Imunisasi', 'Layanan imunisasi anak', 30, 100000, 'PHARMACIST', true, '2023-04-01 11:20:00', '2023-04-01 11:20:00');
```

### Model Definition

```javascript
// models/Service.js
const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class Service extends Model {
    static associate(models) {
      Service.hasMany(models.Appointment, {
        foreignKey: 'service_id'
      });
    }
  }

  Service.init({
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
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1
      }
    },
    price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    required_role: {
      type: DataTypes.ENUM('PHARMACIST', 'STAFF', 'MANAGER', 'ADMIN'),
      allowNull: false
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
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
    modelName: 'Service',
    tableName: 'Service',
    schema: 'schedules_schema',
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

  return Service;
};
```

## Appointment Table

Tabel `Appointment` menyimpan janji temu pelanggan untuk layanan konsultasi atau layanan lainnya.

### Struktur Tabel

| Field          | Type          | Constraints      | Description                    |
|----------------|---------------|------------------|--------------------------------|
| id             | INT           | PK, AUTO_INCREMENT | Primary key                  |
| tenant_id      | INT           | NOT NULL         | ID tenant (apotek)            |
| customer_id    | INT           | FK, NOT NULL     | Foreign key ke Customer       |
| employee_id    | INT           | FK, NOT NULL     | Foreign key ke Employee       |
| service_id     | INT           | FK, NOT NULL     | Foreign key ke Service        |
| scheduled_date | DATETIME      | NOT NULL         | Waktu appointment             |
| duration       | INT           | NOT NULL         | Durasi dalam menit            |
| status         | ENUM          | NOT NULL         | Status (pending, confirmed, cancelled, completed) |
| notes          | TEXT          |                  | Catatan tambahan              |
| created_by     | INT           | FK               | User yang membuat             |
| created_at     | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at     | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Indexes

| Index Name        | Fields            | Type      | Description                    |
|-------------------|-------------------|-----------|--------------------------------|
| appointment_pk    | id                | PRIMARY   | Primary key                    |
| appointment_cust  | customer_id       | INDEX     | Filter berdasarkan pelanggan   |
| appointment_emp   | employee_id       | INDEX     | Filter berdasarkan karyawan    |
| appointment_serv  | service_id        | INDEX     | Filter berdasarkan layanan     |
| appointment_date  | scheduled_date    | INDEX     | Filter berdasarkan tanggal     |
| appointment_status| status            | INDEX     | Filter berdasarkan status      |
| appointment_tenant| tenant_id         | INDEX     | Filter berdasarkan tenant      |

### Contoh Data

```sql
INSERT INTO schedules_schema.Appointment (tenant_id, customer_id, employee_id, service_id, scheduled_date, duration, status, notes, created_by, created_at, updated_at)
VALUES
  (1, 1, 1, 1, '2023-04-15 10:00:00', 30, 'confirmed', 'Konsultasi rutin bulanan', 1, '2023-04-05 09:00:00', '2023-04-05 09:00:00'),
  (1, 2, 1, 2, '2023-04-15 11:00:00', 30, 'pending', 'Konsultasi obat untuk anak', 1, '2023-04-05 09:15:00', '2023-04-05 09:15:00'),
  (1, 1, 2, 3, '2023-04-16 14:00:00', 15, 'pending', 'Cek tekanan darah rutin', 1, '2023-04-05 09:30:00', '2023-04-05 09:30:00');
```

### Model Definition

```javascript
// models/Appointment.js
const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class Appointment extends Model {
    static associate(models) {
      Appointment.belongsTo(models.Employee, {
        foreignKey: 'employee_id'
      });
      Appointment.belongsTo(models.Service, {
        foreignKey: 'service_id'
      });
      // Catatan: FK untuk customer_id bersifat virtual karena data pelanggan ada di service lain
    }
  }

  Appointment.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    tenant_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    employee_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Employee',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    },
    service_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Service',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    },
    scheduled_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1
      }
    },
    status: {
      type: DataTypes.ENUM('pending', 'confirmed', 'cancelled', 'completed'),
      allowNull: false,
      defaultValue: 'pending'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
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
    modelName: 'Appointment',
    tableName: 'Appointment',
    schema: 'schedules_schema',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Appointment;
};
```

## ScheduleExchange Table

Tabel `ScheduleExchange` menyimpan permintaan pertukaran jadwal antar karyawan.

### Struktur Tabel

| Field            | Type          | Constraints      | Description                    |
|------------------|---------------|------------------|--------------------------------|
| id               | INT           | PK, AUTO_INCREMENT | Primary key                  |
| requested_by     | INT           | FK, NOT NULL     | Karyawan yang request         |
| requested_to     | INT           | FK, NOT NULL     | Karyawan yang diminta         |
| original_schedule| INT           | FK, NOT NULL     | Jadwal asli                   |
| target_schedule  | INT           | FK, NOT NULL     | Jadwal target                 |
| status           | ENUM          | DEFAULT 'pending'| Status (pending, approved, rejected) |
| reason           | TEXT          | NOT NULL         | Alasan pertukaran             |
| response_note    | TEXT          |                  | Catatan respon                |
| created_at       | TIMESTAMP     | DEFAULT NOW()    | Waktu pembuatan               |
| updated_at       | TIMESTAMP     | ON UPDATE NOW()  | Waktu update terakhir         |

### Indexes

| Index Name       | Fields            | Type      | Description                     |
|------------------|-------------------|-----------|-------------------------------- |
| exchange_pk      | id                | PRIMARY   | Primary key                     |
| exchange_req_by  | requested_by      | INDEX     | Filter berdasarkan requestor    |
| exchange_req_to  | requested_to      | INDEX     | Filter berdasarkan requestee    |
| exchange_orig    | original_schedule | INDEX     | Filter berdasarkan jadwal asli  |
| exchange_target  | target_schedule   | INDEX     | Filter berdasarkan jadwal target|
| exchange_status  | status            | INDEX     | Filter berdasarkan status       |

### Contoh Data

```sql
INSERT INTO schedules_schema.ScheduleExchange (requested_by, requested_to, original_schedule, target_schedule, status, reason, response_note, created_at, updated_at)
VALUES
  (1, 2, 1, 3, 'pending', 'Ada keperluan keluarga pada tanggal tersebut', NULL, '2023-04-05 15:00:00', '2023-04-05 15:00:00'),
  (2, 1, 4, 2, 'approved', 'Tukar shift untuk keperluan kuliah', 'Disetujui', '2023-04-05 15:30:00', '2023-04-06 10:00:00');
```

### Model Definition

```javascript
// models/ScheduleExchange.js
const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class ScheduleExchange extends Model {
    static associate(models) {
      ScheduleExchange.belongsTo(models.Employee, {
        foreignKey: 'requested_by',
        as: 'requestor'
      });
      ScheduleExchange.belongsTo(models.Employee, {
        foreignKey: 'requested_to',
        as: 'requestee'
      });
      ScheduleExchange.belongsTo(models.EmployeeSchedule, {
        foreignKey: 'original_schedule',
        as: 'originalSchedule'
      });
      ScheduleExchange.belongsTo(models.EmployeeSchedule, {
        foreignKey: 'target_schedule',
        as: 'targetSchedule'
      });
    }
  }

  ScheduleExchange.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    requested_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Employee',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    },
    requested_to: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Employee',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    },
    original_schedule: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'EmployeeSchedule',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    },
    target_schedule: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'EmployeeSchedule',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending'
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    response_note: {
      type: DataTypes.TEXT,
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
    modelName: 'ScheduleExchange',
    tableName: 'ScheduleExchange',
    schema: 'schedules_schema',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return ScheduleExchange;
};
```

## Migration Scripts

Berikut adalah contoh migration script untuk membuat tabel Service:

```javascript
// migrations/20230401000000-create-service.js

'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createSchema('schedules_schema');
    
    await queryInterface.createTable('Service', {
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
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      duration: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      price: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },
      required_role: {
        type: Sequelize.ENUM('PHARMACIST', 'STAFF', 'MANAGER', 'ADMIN'),
        allowNull: false
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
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
      schema: 'schedules_schema'
    });
    
    await queryInterface.addIndex('Service', ['name', 'tenant_id'], {
      unique: true,
      schema: 'schedules_schema'
    });
    
    await queryInterface.addIndex('Service', ['tenant_id'], {
      schema: 'schedules_schema'
    });
    
    await queryInterface.addIndex('Service', ['required_role'], {
      schema: 'schedules_schema'
    });
    
    await queryInterface.addIndex('Service', ['is_active'], {
      schema: 'schedules_schema'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable({
      tableName: 'Service',
      schema: 'schedules_schema'
    });
  }
};
```
