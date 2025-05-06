# Alur Data & Struktur Database Sistem Peringkat Kredit

Dokumen ini menjelaskan alur data dan struktur database yang digunakan dalam sistem peringkat kredit apotek di FARMANESIA-EVO.

## Entity Relationship Diagram (ERD)

Berikut adalah Entity Relationship Diagram (ERD) yang menunjukkan hubungan antar entitas dalam sistem peringkat kredit:

```mermaid
erDiagram
    Pharmacy ||--o{ PharmacyCreditRating : has
    PharmacyCreditRating ||--o{ CreditMetric : contains
    PharmacyCreditRating ||--o{ CreditRatingHistory : tracks

    Pharmacy {
        string id PK
        string name
        string type
        string status
        decimal monthlyRevenue
        float profitMargin
        float inventoryTurnover
        decimal totalAssets
        decimal totalLiabilities
        decimal cashFlow
        float businessAge
        float paymentHistoryScore
        boolean hasDefaulted
    }

    PharmacyCreditRating {
        string id PK
        string pharmacyId FK
        float overallScore
        string grade
        string riskLevel
        decimal maxLoanAmount
        float interestRateMin
        float interestRateMax
        string recommendation
        date lastUpdated
        date nextReviewDate
        string status
    }

    CreditMetric {
        string id PK
        string creditRatingId FK
        string name
        string value
        float numericValue
        float weight
        float score
        float maxScore
        string description
        string trend
        string status
    }

    CreditRatingHistory {
        string id PK
        string creditRatingId FK
        date date
        float score
        string grade
        string riskLevel
        string reason
    }
```

## Data Flow Diagram (DFD)

Diagram berikut menggambarkan aliran data dalam sistem peringkat kredit:

```mermaid
flowchart TD
    A[Admin/Manager] -->|Access Partner Detail| B[Partner Detail Page]
    B -->|Select Keuangan Tab| C[PharmacyCreditRating Component]
    C -->|Request Data| D[Credit Rating API]
    D -->|Authenticate| E[next-auth]
    E -->|Authorize| D
    D -->|Get Data| F[Database]
    D -->|Calculate Score| G[calculateCreditScore Function]
    G -->|Use Metrics| H[Financial Metrics]
    H -->|Store Results| F
    F -->|Return Data| D
    D -->|Response| C
    C -->|Display| I[Visual Credit Score]
    C -->|Display| J[Financial Metrics]
    C -->|Display| K[Loan Recommendation]
    C -->|Display| L[Historical Scores]
    C -->|User Action| M[Recalculate Button]
    M -->|POST Request| D
    
    classDef redOrange fill:#ff5722,stroke:#ff3d00,color:white;
    classDef component fill:#fff3e0,stroke:#ffccbc,color:black;
    classDef api fill:#fff8e1,stroke:#ffecb3,color:black;
    classDef database fill:#e8f5e9,stroke:#c8e6c9,color:black;
    
    class A,M redOrange;
    class B,C,I,J,K,L component;
    class D,E,G,H api;
    class F database;
```

## Detail Struktur Database

### Tabel `pharmacies`

Tabel ini berisi data apotek termasuk metrik keuangan yang digunakan untuk perhitungan kredit:

| Field | Tipe | Deskripsi |
|-------|------|-----------|
| id | UUID | Primary key |
| name | VARCHAR | Nama apotek |
| type | ENUM | Tipe apotek (pusat, cabang, franchise, mitra) |
| status | ENUM | Status apotek (active, pending, suspended, inactive) |
| monthlyRevenue | DECIMAL(15,2) | Pendapatan bulanan rata-rata |
| profitMargin | FLOAT | Margin keuntungan (desimal, misalnya 0.15 = 15%) |
| inventoryTurnover | FLOAT | Perputaran persediaan (berapa kali per tahun) |
| totalAssets | DECIMAL(15,2) | Total aset apotek |
| totalLiabilities | DECIMAL(15,2) | Total kewajiban/hutang apotek |
| cashFlow | DECIMAL(15,2) | Arus kas bulanan |
| businessAge | FLOAT | Usia bisnis (dalam tahun) |
| paymentHistoryScore | FLOAT | Skor riwayat pembayaran (skala 0-100) |
| hasDefaulted | BOOLEAN | Apakah pernah gagal bayar |
| createdAt | TIMESTAMP | Waktu pembuatan record |
| updatedAt | TIMESTAMP | Waktu update terakhir |

### Tabel `pharmacy_credit_ratings`

Tabel ini menyimpan hasil penilaian kredit untuk apotek:

| Field | Tipe | Deskripsi |
|-------|------|-----------|
| id | UUID | Primary key |
| pharmacyId | UUID | Foreign key ke tabel pharmacies |
| overallScore | FLOAT | Skor kredit keseluruhan (0-100) |
| grade | VARCHAR(2) | Grade kredit (A+, A, B+, dst) |
| riskLevel | ENUM | Tingkat risiko (Low, Medium, High) |
| maxLoanAmount | DECIMAL(15,2) | Jumlah pinjaman maksimum yang direkomendasikan |
| interestRateMin | FLOAT | Suku bunga minimum yang direkomendasikan |
| interestRateMax | FLOAT | Suku bunga maksimum yang direkomendasikan |
| recommendation | TEXT | Rekomendasi tekstual berdasarkan profil |
| lastUpdated | TIMESTAMP | Tanggal penilaian terakhir |
| nextReviewDate | TIMESTAMP | Tanggal peninjauan berikutnya |
| status | ENUM | Status rating (active, pending_review, suspended) |
| createdAt | TIMESTAMP | Waktu pembuatan record |
| updatedAt | TIMESTAMP | Waktu update terakhir |

### Tabel `credit_metrics`

Tabel ini menyimpan metrik individual yang digunakan dalam perhitungan kredit:

| Field | Tipe | Deskripsi |
|-------|------|-----------|
| id | UUID | Primary key |
| creditRatingId | UUID | Foreign key ke tabel pharmacy_credit_ratings |
| name | VARCHAR | Nama metrik |
| value | VARCHAR | Nilai metrik dalam format teks (terformat) |
| numericValue | FLOAT | Nilai numerik metrik |
| weight | FLOAT | Bobot metrik dalam perhitungan (0-1) |
| score | FLOAT | Skor metrik (0-10) |
| maxScore | FLOAT | Skor maksimum metrik |
| description | TEXT | Deskripsi metrik |
| trend | ENUM | Tren metrik (up, down, stable) |
| status | ENUM | Status kualitas (excellent, good, fair, poor, critical) |
| createdAt | TIMESTAMP | Waktu pembuatan record |
| updatedAt | TIMESTAMP | Waktu update terakhir |

### Tabel `credit_rating_history`

Tabel ini melacak perubahan peringkat kredit dari waktu ke waktu:

| Field | Tipe | Deskripsi |
|-------|------|-----------|
| id | UUID | Primary key |
| creditRatingId | UUID | Foreign key ke tabel pharmacy_credit_ratings |
| date | TIMESTAMP | Tanggal pencatatan skor |
| score | FLOAT | Skor kredit |
| grade | VARCHAR(2) | Grade kredit |
| riskLevel | ENUM | Tingkat risiko |
| reason | VARCHAR | Alasan perubahan skor |
| createdAt | TIMESTAMP | Waktu pembuatan record |
| updatedAt | TIMESTAMP | Waktu update terakhir |

## Migrasi Database

Struktur database diimplementasikan menggunakan Sequelize ORM melalui file migrasi:

- `20250506110000-create-pharmacy-credit-rating.js`: Membuat tabel pharmacy_credit_ratings
- `20250506110100-create-credit-metrics.js`: Membuat tabel credit_metrics
- `20250506110200-create-credit-rating-history.js`: Membuat tabel credit_rating_history

File migrasi ini dapat dijalankan dengan perintah:

```bash
npx sequelize-cli db:migrate
```

## Model Sequelize

Model-model Sequelize yang digunakan adalah:

- `server/sequelize/models/pharmacy-credit-rating.js`
- `server/sequelize/models/credit-metric.js`
- `server/sequelize/models/credit-rating-history.js`
- `server/sequelize/models/pharmacy.js`

Struktur model `PharmacyCreditRating`:

```javascript
PharmacyCreditRating.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  pharmacyId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  overallScore: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  // ... fields lainnya
}, {
  sequelize,
  modelName: 'PharmacyCreditRating',
  tableName: 'pharmacy_credit_ratings',
  timestamps: true
});
```

## Asosiasi Model

Model-model diatas memiliki asosiasi sebagai berikut:

```javascript
// Pharmacy model associations
Pharmacy.hasOne(models.PharmacyCreditRating, {
  foreignKey: 'pharmacyId',
  as: 'creditRating'
});

// PharmacyCreditRating model associations
PharmacyCreditRating.belongsTo(models.Pharmacy, {
  foreignKey: 'pharmacyId',
  as: 'pharmacy'
});

PharmacyCreditRating.hasMany(models.CreditRatingHistory, {
  foreignKey: 'creditRatingId',
  as: 'history'
});

PharmacyCreditRating.hasMany(models.CreditMetric, {
  foreignKey: 'creditRatingId',
  as: 'metrics'
});
```

## Adaptor Prisma

Karena proyek sedang bermigrasi dari Prisma ke Sequelize, adaptor `lib/prismaClient.ts` dibuat untuk memastikan kompatibilitas dengan kode yang menggunakan Prisma:

```typescript
// Import Sequelize as a replacement for Prisma
import db from '@/models';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'prisma-adapter' });

// Create an adapter that mimics PrismaClient
const prisma = {
  // ... adaptasi metode Prisma ke Sequelize
};

export default prisma;
```

## Definisi Tipe TypeScript

File `types/sequelize.d.ts` mendefinisikan tipe untuk model-model Sequelize:

```typescript
// PharmacyCreditRating model
export interface PharmacyCreditRatingAttributes {
  id: string;
  pharmacyId: string;
  overallScore: number;
  grade: string;
  riskLevel: string;
  maxLoanAmount: number;
  interestRateMin: number;
  interestRateMax: number;
  recommendation: string;
  lastUpdated: Date;
  nextReviewDate: Date;
  status: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PharmacyCreditRatingModel extends Model<PharmacyCreditRatingAttributes>, PharmacyCreditRatingAttributes {}

export type PharmacyCreditRatingStatic = ModelStatic<PharmacyCreditRatingModel>;

// ... definisi tipe lainnya
```

## Pola Desain Database

1. **UUID untuk Primary Key**: Semua tabel menggunakan UUID untuk primary key, meningkatkan keamanan dan memudahkan distribusi data.

2. **Soft Delete**: Tidak menggunakan hard delete untuk data penting, sebagai gantinya menggunakan field status untuk menandai record yang tidak aktif.

3. **Timestamps**: Semua tabel memiliki fields `createdAt` dan `updatedAt` yang ditangani otomatis oleh Sequelize.

4. **Relationship Constraints**: Semua foreign key diimplementasikan dengan constraint ON DELETE CASCADE dan ON UPDATE CASCADE yang sesuai.

5. **Indeks**: Indeks dibuat untuk kolom yang sering digunakan untuk pencarian dan join, meningkatkan performa query.
