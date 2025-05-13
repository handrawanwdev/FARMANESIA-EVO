# Finance Module - Database Schema

## Overview

The Finance Module of FARMANESIA-EVO uses a relational database model implemented in PostgreSQL. This document outlines the database schema for the finance components, showing the tables, relationships, and key fields.

## Entity Relationship Diagram (ERD)

The Finance module's data structure centers around several core entities: Transactions, Ledger Entries, Payment Methods, and Currencies. These entities interact to provide a comprehensive financial management system.

```
┌─────────────┐     ┌───────────────────┐     ┌───────────────┐
│   Currency  │     │   PaymentMethod   │     │    Tenant     │
├─────────────┤     ├───────────────────┤     ├───────────────┤
│ id          │     │ id                │     │ id            │
│ code        │     │ name              │     │ name          │
│ name        │     │ type              │     │ status        │
│ symbol      │     │ description       │     │ createdAt     │
│ exchangeRate│     │ fee               │     │ updatedAt     │
│ isDefault   │     │ requiresVerif.    │◄────┤               │
│ createdAt   │     │ isActive          │     └───────────────┘
│ updatedAt   │     │ createdAt         │
│ tenantId    │◄────┤ updatedAt         │
└─────────────┘     │ tenantId          │
       ▲            │ currencyId        │
       │            └───────────────────┘
       │                    ▲
       │                    │
┌─────────────┐       ┌─────┴───────────┐     ┌───────────────┐
│ Transaction │       │FinanceLedgerEntry│     │ExpenseCategory│
├─────────────┤       ├─────────────────┤     ├───────────────┤
│ id          │       │ id              │     │ id            │
│ type        │       │ description     │     │ name          │
│ date        │       │ amount          │     │ description   │
│ status      │       │ date            │     │ createdAt     │
│ description │◄──────┤ category        │     │ updatedAt     │
│ totalAmount │       │ transactionId   │     │ tenantId      │
│ createdAt   │       │ paymentMethodId │     └───────────────┘
│ updatedAt   │       │ currencyId      │           ▲
│ userId      │       │ createdAt       │           │
│ tenantId    │       │ updatedAt       │           │
└─────────────┘       │ tenantId        │     ┌─────┴───────────┐
                      └─────────────────┘     │     Expense     │
                                              ├─────────────────┤
                                              │ id              │
                                              │ amount          │
                                              │ date            │
                                              │ description     │
                                              │ categoryId      │
                                              │ receiptUrl      │
                                              │ ledgerEntryId   │
                                              │ createdAt       │
                                              │ updatedAt       │
                                              │ tenantId        │
                                              └─────────────────┘
```

## Table Definitions

### Currency

The Currency table stores all currencies used in the system, including exchange rates relative to the default currency.

| Column       | Type          | Constraints       | Description                            |
|--------------|---------------|-------------------|----------------------------------------|
| id           | VARCHAR(36)   | PK, NOT NULL      | Unique identifier (e.g., "CUR001")     |
| code         | VARCHAR(10)   | UNIQUE, NOT NULL  | Currency code (e.g., "IDR", "USD")     |
| name         | VARCHAR(50)   | NOT NULL          | Currency name                          |
| symbol       | VARCHAR(5)    | NOT NULL          | Currency symbol (e.g., "Rp", "$")      |
| exchangeRate | DECIMAL(18,4) | NOT NULL          | Exchange rate relative to base currency|
| isDefault    | BOOLEAN       | DEFAULT false     | Whether this is the default currency   |
| createdAt    | TIMESTAMP     | DEFAULT now()     | Record creation timestamp              |
| updatedAt    | TIMESTAMP     | DEFAULT now()     | Record update timestamp                |
| tenantId     | VARCHAR(36)   | FK, NOT NULL      | Reference to tenant/branch             |

**Indexes:**
- Primary Key: `id`
- Unique: `code`
- Foreign Key: `tenantId` references `Tenant(id)`

**Notes:**
- Only one currency can have `isDefault = true`
- Exchange rates are relative to the default currency
- All monetary calculations reference these exchange rates

### PaymentMethod

The PaymentMethod table stores all payment methods accepted by the pharmacy.

| Column               | Type         | Constraints       | Description                           |
|----------------------|--------------|-------------------|---------------------------------------|
| id                   | VARCHAR(36)  | PK, NOT NULL      | Unique identifier (e.g., "pm_cash")   |
| name                 | VARCHAR(50)  | NOT NULL          | Payment method name                   |
| type                 | VARCHAR(20)  | NOT NULL          | Type (cash, card, transfer, etc)      |
| description          | VARCHAR(255) | NULL              | Description of the payment method     |
| fee                  | DECIMAL(18,2)| DEFAULT 0         | Processing fee amount or percentage   |
| requiresVerification | BOOLEAN      | DEFAULT false     | Whether verification is required      |
| isActive             | BOOLEAN      | DEFAULT true      | Whether this method is active         |
| createdAt            | TIMESTAMP    | DEFAULT now()     | Record creation timestamp             |
| updatedAt            | TIMESTAMP    | DEFAULT now()     | Record update timestamp               |
| tenantId             | VARCHAR(36)  | FK, NOT NULL      | Reference to tenant/branch            |
| currencyId           | VARCHAR(36)  | FK, NOT NULL      | Reference to currency for fees        |

**Indexes:**
- Primary Key: `id`
- Foreign Key: `tenantId` references `Tenant(id)`
- Foreign Key: `currencyId` references `Currency(id)`

**Notes:**
- Payment methods can be activated/deactivated rather than deleted
- Verification requirement is for methods like bank transfers that need confirmation

### FinanceLedgerEntry

The FinanceLedgerEntry table serves as the central financial journal, recording all transactions.

| Column         | Type          | Constraints       | Description                           |
|----------------|---------------|-------------------|---------------------------------------|
| id             | VARCHAR(36)   | PK, NOT NULL      | Unique identifier (e.g., "le_001")    |
| description    | VARCHAR(255)  | NOT NULL          | Description of the entry              |
| amount         | DECIMAL(18,2) | NOT NULL          | Transaction amount                    |
| date           | TIMESTAMP     | NOT NULL          | Date of the transaction               |
| category       | VARCHAR(20)   | NOT NULL          | Category (income, expense, transfer)  |
| transactionId  | VARCHAR(36)   | FK, NULL          | Reference to related transaction      |
| paymentMethodId| VARCHAR(36)   | FK, NOT NULL      | Reference to payment method           |
| currencyId     | VARCHAR(36)   | FK, NOT NULL      | Reference to currency                 |
| createdAt      | TIMESTAMP     | DEFAULT now()     | Record creation timestamp             |
| updatedAt      | TIMESTAMP     | DEFAULT now()     | Record update timestamp               |
| tenantId       | VARCHAR(36)   | FK, NOT NULL      | Reference to tenant/branch            |

**Indexes:**
- Primary Key: `id`
- Foreign Key: `transactionId` references `Transaction(id)`
- Foreign Key: `paymentMethodId` references `PaymentMethod(id)`
- Foreign Key: `currencyId` references `Currency(id)`
- Foreign Key: `tenantId` references `Tenant(id)`
- Index: `(date)` for date range queries
- Index: `(category)` for filtering by type

**Notes:**
- The ledger is the central financial record
- Each entry is linked to a payment method and currency
- Optional link to a transaction for traceability
- Categories provide high-level classification

### Transaction

The Transaction table stores high-level transaction records that may encompass multiple ledger entries.

| Column      | Type          | Constraints       | Description                           |
|-------------|---------------|-------------------|---------------------------------------|
| id          | VARCHAR(36)   | PK, NOT NULL      | Unique identifier (e.g., "tx_001")    |
| type        | VARCHAR(20)   | NOT NULL          | Transaction type                      |
| date        | TIMESTAMP     | NOT NULL          | Date of the transaction               |
| status      | VARCHAR(20)   | NOT NULL          | Status (pending, completed, etc)      |
| description | VARCHAR(255)  | NOT NULL          | Description of the transaction        |
| totalAmount | DECIMAL(18,2) | NOT NULL          | Total transaction amount              |
| createdAt   | TIMESTAMP     | DEFAULT now()     | Record creation timestamp             |
| updatedAt   | TIMESTAMP     | DEFAULT now()     | Record update timestamp               |
| userId      | VARCHAR(36)   | FK, NOT NULL      | Reference to user who created it      |
| tenantId    | VARCHAR(36)   | FK, NOT NULL      | Reference to tenant/branch            |

**Indexes:**
- Primary Key: `id`
- Foreign Key: `userId` references `User(id)`
- Foreign Key: `tenantId` references `Tenant(id)`

**Notes:**
- Transactions represent high-level financial activities
- Each transaction can have multiple ledger entries
- Status tracking allows for workflow processes

### ExpenseCategory

The ExpenseCategory table classifies different types of expenses.

| Column      | Type         | Constraints       | Description                           |
|-------------|--------------|-------------------|---------------------------------------|
| id          | VARCHAR(36)  | PK, NOT NULL      | Unique identifier                      |
| name        | VARCHAR(50)  | NOT NULL          | Category name                          |
| description | VARCHAR(255) | NULL              | Description of the category            |
| createdAt   | TIMESTAMP    | DEFAULT now()     | Record creation timestamp              |
| updatedAt   | TIMESTAMP    | DEFAULT now()     | Record update timestamp                |
| tenantId    | VARCHAR(36)  | FK, NOT NULL      | Reference to tenant/branch             |

**Indexes:**
- Primary Key: `id`
- Foreign Key: `tenantId` references `Tenant(id)`

**Notes:**
- Provides a standardized way to categorize expenses
- Essential for financial reporting and analysis

### Expense

The Expense table stores detailed expense records linked to ledger entries.

| Column        | Type          | Constraints       | Description                           |
|---------------|---------------|-------------------|---------------------------------------|
| id            | VARCHAR(36)   | PK, NOT NULL      | Unique identifier                      |
| amount        | DECIMAL(18,2) | NOT NULL          | Expense amount                         |
| date          | TIMESTAMP     | NOT NULL          | Date of the expense                    |
| description   | VARCHAR(255)  | NOT NULL          | Description of the expense             |
| categoryId    | VARCHAR(36)   | FK, NOT NULL      | Reference to expense category          |
| receiptUrl    | VARCHAR(255)  | NULL              | URL to uploaded receipt                |
| ledgerEntryId | VARCHAR(36)   | FK, NOT NULL      | Reference to ledger entry              |
| createdAt     | TIMESTAMP     | DEFAULT now()     | Record creation timestamp              |
| updatedAt     | TIMESTAMP     | DEFAULT now()     | Record update timestamp                |
| tenantId      | VARCHAR(36)   | FK, NOT NULL      | Reference to tenant/branch             |

**Indexes:**
- Primary Key: `id`
- Foreign Key: `categoryId` references `ExpenseCategory(id)`
- Foreign Key: `ledgerEntryId` references `FinanceLedgerEntry(id)`
- Foreign Key: `tenantId` references `Tenant(id)`

**Notes:**
- Detailed expense tracking beyond the ledger
- Includes receipt attachments for documentation
- Categorized for reporting and analysis

## Database Migration Notes

As part of the ongoing migration from Prisma to Sequelize, the database schema has been maintained while changing the ORM layer. This approach ensures:

1. Data integrity during the migration
2. Consistent API interfaces
3. Minimal disruption to frontend components

The Sequelize models closely match the Prisma models in structure, with adaptations for Sequelize-specific features and syntax.

## Model Relationships

The following relationships are defined between models:

1. **Currency → PaymentMethod**: One-to-Many (A currency can be used by many payment methods)
2. **Currency → FinanceLedgerEntry**: One-to-Many (A currency can be used in many ledger entries)
3. **PaymentMethod → FinanceLedgerEntry**: One-to-Many (A payment method can be used in many ledger entries)
4. **Transaction → FinanceLedgerEntry**: One-to-Many (A transaction can have multiple ledger entries)
5. **ExpenseCategory → Expense**: One-to-Many (A category can have many expenses)
6. **FinanceLedgerEntry → Expense**: One-to-One (An expense is linked to exactly one ledger entry)
7. **Tenant → All Entities**: One-to-Many (Multi-tenant system where all records belong to a tenant)

## Multi-tenancy

All tables include a `tenantId` field, implementing a multi-tenant architecture that allows:
- Separation of data between different pharmacy branches
- Consolidated reporting across all branches
- Tenant-specific configuration options

## Audit Trail

Most tables include:
- `createdAt`: Timestamp of record creation
- `updatedAt`: Timestamp of last update

For a more comprehensive audit trail, consider implementing a separate audit log table or using database triggers to record changes.
