# Finance Module - Database Schema & ERD

## Database Schema Overview

Modul Finance FARMANESIA-EVO menggunakan arsitektur database yang robust dengan Sequelize ORM sebagai primary adapter dan Prisma sebagai secondary support untuk operasi kompleks.

## Core Tables

### 1. Transactions Table
```sql
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE', 'TRANSFER')),
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    description TEXT NOT NULL,
    date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    category_id UUID REFERENCES transaction_categories(id),
    account_id UUID REFERENCES bank_accounts(id),
    destination_account_id UUID REFERENCES bank_accounts(id), -- For transfers
    reference_number VARCHAR(100),
    reference_id UUID, -- Link to other modules (POS, Purchasing, etc.)
    reference_type VARCHAR(50), -- 'pos_transaction', 'purchase_order', etc.
    notes TEXT,
    is_recurring BOOLEAN DEFAULT FALSE,
    recurring_rule JSONB,
    attachments JSONB,
    metadata JSONB,
    created_by UUID NOT NULL,
    updated_by UUID,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Indexes
CREATE INDEX idx_transactions_tenant_id ON transactions(tenant_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_transactions_category_id ON transactions(category_id);
CREATE INDEX idx_transactions_account_id ON transactions(account_id);
CREATE INDEX idx_transactions_reference ON transactions(reference_type, reference_id);
```

### 2. Transaction Categories Table
```sql
CREATE TABLE transaction_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE', 'BOTH')),
    parent_id UUID REFERENCES transaction_categories(id),
    color VARCHAR(7) DEFAULT '#f97316', -- Orange theme
    icon VARCHAR(50),
    is_system BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(tenant_id, name)
);

-- Default categories
INSERT INTO transaction_categories (name, type, is_system, color) VALUES
('Penjualan', 'INCOME', TRUE, '#10b981'),
('Layanan', 'INCOME', TRUE, '#3b82f6'),
('Kemitraan', 'INCOME', TRUE, '#8b5cf6'),
('Investasi', 'INCOME', TRUE, '#f59e0b'),
('Pembelian Produk', 'EXPENSE', TRUE, '#ef4444'),
('Gaji Karyawan', 'EXPENSE', TRUE, '#f97316'),
('Operasional', 'EXPENSE', TRUE, '#6b7280'),
('Marketing', 'EXPENSE', TRUE, '#ec4899'),
('Maintenance', 'EXPENSE', TRUE, '#14b8a6'),
('Pajak', 'EXPENSE', TRUE, '#f59e0b');
```

### 3. Bank Accounts Table
```sql
CREATE TABLE bank_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('CASH', 'BANK', 'EWALLET', 'INVESTMENT')),
    account_number VARCHAR(50),
    bank_name VARCHAR(100),
    balance DECIMAL(15,2) DEFAULT 0,
    initial_balance DECIMAL(15,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'IDR',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(tenant_id, account_number)
);

-- Default accounts
INSERT INTO bank_accounts (name, type, balance, initial_balance) VALUES
('Kas Utama', 'CASH', 5000000, 5000000),
('Bank BCA - Operasional', 'BANK', 25000000, 25000000),
('Bank Mandiri - Payroll', 'BANK', 15000000, 15000000),
('Dana - E-Wallet', 'EWALLET', 2000000, 2000000);
```

### 4. Finance Ledger Entries Table
```sql
CREATE TABLE finance_ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    transaction_id UUID REFERENCES transactions(id),
    account_code VARCHAR(20) NOT NULL,
    account_name VARCHAR(100) NOT NULL,
    debit_amount DECIMAL(15,2) DEFAULT 0,
    credit_amount DECIMAL(15,2) DEFAULT 0,
    description TEXT NOT NULL,
    reference_number VARCHAR(100),
    journal_date DATE NOT NULL,
    created_by UUID NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CHECK (debit_amount >= 0 AND credit_amount >= 0),
    CHECK (debit_amount > 0 OR credit_amount > 0)
);

-- Indexes
CREATE INDEX idx_ledger_tenant_id ON finance_ledger_entries(tenant_id);
CREATE INDEX idx_ledger_transaction_id ON finance_ledger_entries(transaction_id);
CREATE INDEX idx_ledger_account_code ON finance_ledger_entries(account_code);
CREATE INDEX idx_ledger_journal_date ON finance_ledger_entries(journal_date);
```

### 5. Invoices Table
```sql
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    invoice_number VARCHAR(50) NOT NULL,
    supplier_id UUID,
    supplier_name VARCHAR(100) NOT NULL,
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'confirmed', 'overdue', 'processing')),
    type VARCHAR(20) NOT NULL CHECK (type IN ('supplier', 'customer')),
    payment_status VARCHAR(20) NOT NULL CHECK (payment_status IN ('pending', 'partial', 'paid')),
    total_paid DECIMAL(15,2) DEFAULT 0,
    remaining_amount DECIMAL(15,2) GENERATED ALWAYS AS (amount - total_paid) STORED,
    purchase_order VARCHAR(50),
    inventory_status VARCHAR(20) DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(tenant_id, invoice_number)
);
```

### 6. Invoice Items Table
```sql
CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    product_id UUID,
    product_name VARCHAR(100) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
    total_amount DECIMAL(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    received_quantity INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 7. Payment History Table
```sql
CREATE TABLE payment_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES invoices(id),
    payment_date DATE NOT NULL,
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    payment_method VARCHAR(20) NOT NULL,
    received_by VARCHAR(100) NOT NULL,
    reference_number VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    TRANSACTIONS {
        uuid id PK
        uuid tenant_id FK
        varchar type
        decimal amount
        text description
        timestamp date
        uuid category_id FK
        uuid account_id FK
        uuid destination_account_id FK
        varchar reference_number
        uuid reference_id
        varchar reference_type
        text notes
        boolean is_recurring
        jsonb recurring_rule
        jsonb attachments
        jsonb metadata
        uuid created_by
        uuid updated_by
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    TRANSACTION_CATEGORIES {
        uuid id PK
        uuid tenant_id FK
        varchar name
        varchar type
        uuid parent_id FK
        varchar color
        varchar icon
        boolean is_system
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    
    BANK_ACCOUNTS {
        uuid id PK
        uuid tenant_id FK
        varchar name
        varchar type
        varchar account_number
        varchar bank_name
        decimal balance
        decimal initial_balance
        varchar currency
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    
    FINANCE_LEDGER_ENTRIES {
        uuid id PK
        uuid tenant_id FK
        uuid transaction_id FK
        varchar account_code
        varchar account_name
        decimal debit_amount
        decimal credit_amount
        text description
        varchar reference_number
        date journal_date
        uuid created_by
        timestamp created_at
    }
    
    INVOICES {
        uuid id PK
        uuid tenant_id FK
        varchar invoice_number
        uuid supplier_id
        varchar supplier_name
        date invoice_date
        date due_date
        decimal amount
        varchar status
        varchar type
        varchar payment_status
        decimal total_paid
        decimal remaining_amount
        varchar purchase_order
        varchar inventory_status
        text notes
        timestamp created_at
        timestamp updated_at
    }
    
    INVOICE_ITEMS {
        uuid id PK
        uuid invoice_id FK
        uuid product_id
        varchar product_name
        integer quantity
        decimal unit_price
        decimal total_amount
        integer received_quantity
        timestamp created_at
    }
    
    PAYMENT_HISTORY {
        uuid id PK
        uuid invoice_id FK
        date payment_date
        decimal amount
        varchar payment_method
        varchar received_by
        varchar reference_number
        text notes
        timestamp created_at
    }
    
    INVENTORY_RECEIPTS {
        uuid id PK
        uuid invoice_id FK
        varchar receipt_number
        date receipt_date
        varchar received_by
        text notes
        timestamp created_at
    }

    %% Relationships
    TRANSACTIONS ||--o{ TRANSACTION_CATEGORIES : "belongs_to"
    TRANSACTIONS ||--o{ BANK_ACCOUNTS : "from_account"
    TRANSACTIONS ||--o{ BANK_ACCOUNTS : "to_account"
    TRANSACTIONS ||--o{ FINANCE_LEDGER_ENTRIES : "generates"
    
    TRANSACTION_CATEGORIES ||--o{ TRANSACTION_CATEGORIES : "parent_child"
    
    INVOICES ||--o{ INVOICE_ITEMS : "contains"
    INVOICES ||--o{ PAYMENT_HISTORY : "has_payments"
    INVOICES ||--o{ INVENTORY_RECEIPTS : "has_receipts"
    
    FINANCE_LEDGER_ENTRIES }o--|| TRANSACTIONS : "references"
```

## Database Constraints & Business Rules

### 1. Data Integrity Rules
- **Balance Validation**: Bank account balance tidak boleh negatif untuk tipe CASH
- **Transaction Validation**: Amount harus positif, type harus valid
- **Double Entry**: Setiap transaction harus menghasilkan balanced ledger entries
- **Tenant Isolation**: Semua data harus terisolasi per tenant_id

### 2. Referential Integrity
- **Soft Delete**: Transactions menggunakan soft delete (deleted_at)
- **Cascade Rules**: Invoice items akan terhapus jika invoice dihapus
- **Foreign Key Constraints**: Semua relasi menggunakan foreign key constraints

### 3. Performance Optimizations
- **Indexing Strategy**: Index pada kolom yang sering di-query
- **Partitioning**: Transactions table dapat di-partition berdasarkan date
- **Materialized Views**: Untuk reporting yang kompleks

## Migration Scripts

### Initial Migration
```sql
-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create sequences for reference numbers
CREATE SEQUENCE transaction_ref_seq START 1000;
CREATE SEQUENCE invoice_ref_seq START 1000;

-- Create functions for auto-generating reference numbers
CREATE OR REPLACE FUNCTION generate_transaction_ref()
RETURNS VARCHAR(20) AS $$
BEGIN
    RETURN 'TRX-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || 
           LPAD(nextval('transaction_ref_seq')::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_invoice_ref()
RETURNS VARCHAR(20) AS $$
BEGIN
    RETURN 'INV-' || TO_CHAR(CURRENT_DATE, 'YYYY') || '-' || 
           LPAD(nextval('invoice_ref_seq')::TEXT, 3, '0');
END;
$$ LANGUAGE plpgsql;
```

### Triggers for Auto-Updates
```sql
-- Auto-update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_transactions_updated_at 
    BEFORE UPDATE ON transactions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bank_accounts_updated_at 
    BEFORE UPDATE ON bank_accounts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## Data Seeding

### Sample Data for Development
```sql
-- Insert sample transaction categories
INSERT INTO transaction_categories (tenant_id, name, type, color, icon) VALUES
('tenant-1', 'Penjualan Obat', 'INCOME', '#10b981', 'FaPills'),
('tenant-1', 'Konsultasi Dokter', 'INCOME', '#3b82f6', 'FaUserMd'),
('tenant-1', 'Pembelian Stok', 'EXPENSE', '#ef4444', 'FaShoppingCart'),
('tenant-1', 'Gaji Karyawan', 'EXPENSE', '#f97316', 'FaUsers');

-- Insert sample bank accounts
INSERT INTO bank_accounts (tenant_id, name, type, account_number, bank_name, balance) VALUES
('tenant-1', 'Kas Utama', 'CASH', 'CASH-001', 'Cash', 5000000),
('tenant-1', 'BCA Operasional', 'BANK', '1234567890', 'Bank Central Asia', 25000000),
('tenant-1', 'Mandiri Payroll', 'BANK', '0987654321', 'Bank Mandiri', 15000000);
```

## Backup & Recovery Strategy

### 1. Backup Schedule
- **Daily**: Full database backup
- **Hourly**: Transaction log backup
- **Real-time**: Streaming replication untuk disaster recovery

### 2. Data Retention Policy
- **Transactions**: Permanent retention dengan archiving setelah 5 tahun
- **Ledger Entries**: Permanent retention (audit requirement)
- **Invoices**: 7 tahun retention (tax compliance)
- **Payment History**: 7 tahun retention

### 3. Recovery Procedures
- **Point-in-time recovery**: Untuk data corruption
- **Failover procedures**: Untuk high availability
- **Data validation**: Post-recovery integrity checks
