# FARMANESIA-EVO Database Documentation

## 🗄️ Complete Database Structure & Query Documentation

Comprehensive database documentation for the FARMANESIA-EVO platform covering schema design, relationships, queries, and optimization strategies.

## 📋 Table of Contents

1. [Database Overview](#database-overview)
2. [Schema Architecture](#schema-architecture)
3. [Core Tables](#core-tables)
4. [Module-Specific Tables](#module-specific-tables)
5. [Relationships & Constraints](#relationships--constraints)
6. [Indexes & Performance](#indexes--performance)
7. [Query Patterns](#query-patterns)
8. [Data Migration](#data-migration)

## Database Overview

### Database Technology Stack
```
Primary Database: PostgreSQL 15+
├── ACID Compliance
├── JSON/JSONB Support
├── Full-text Search
├── Partitioning Support
├── Advanced Indexing
└── Multi-tenant Architecture

ORM Layer: Sequelize 6+
├── Model Definitions
├── Migration Management
├── Query Builder
├── Connection Pooling
├── Transaction Support
└── Validation Layer

Caching Layer: Redis 7+
├── Session Storage
├── Query Caching
├── Real-time Data
├── Message Queuing
└── Rate Limiting
```

### Multi-Tenant Architecture
```sql
-- Tenant isolation strategy
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    subdomain VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- All tables include tenant_id for isolation
CREATE TABLE example_table (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    -- other columns
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Schema Architecture

### Database Schema Diagram

```mermaid
erDiagram
    TENANTS {
        uuid id PK
        varchar name
        varchar subdomain UK
        varchar status
        timestamp created_at
    }
    
    USERS {
        uuid id PK
        uuid tenant_id FK
        varchar email UK
        varchar password_hash
        varchar first_name
        varchar last_name
        boolean is_active
        timestamp created_at
    }
    
    PRODUCTS {
        uuid id PK
        uuid tenant_id FK
        varchar name
        varchar sku UK
        varchar category
        decimal price
        boolean is_active
        timestamp created_at
    }
    
    TRANSACTIONS {
        uuid id PK
        uuid tenant_id FK
        uuid customer_id FK
        varchar transaction_number UK
        decimal subtotal
        decimal tax_amount
        decimal total_amount
        varchar status
        timestamp created_at
    }
    
    CUSTOMERS {
        uuid id PK
        uuid tenant_id FK
        varchar customer_number UK
        varchar first_name
        varchar last_name
        varchar email
        varchar phone
        timestamp created_at
    }

    TENANTS ||--o{ USERS : contains
    TENANTS ||--o{ PRODUCTS : owns
    TENANTS ||--o{ TRANSACTIONS : processes
    TENANTS ||--o{ CUSTOMERS : serves
    CUSTOMERS ||--o{ TRANSACTIONS : makes
```

## Core Tables

### Tenants & Users
```sql
-- Tenants table
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    subdomain VARCHAR(100) UNIQUE NOT NULL,
    configuration JSONB DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'active',
    subscription_plan VARCHAR(50) DEFAULT 'basic',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    last_login_at TIMESTAMP,
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Roles and permissions
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    permissions TEXT[] DEFAULT '{}',
    is_system_role BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Products & Inventory
```sql
-- Products table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL,
    barcode VARCHAR(100),
    description TEXT,
    category VARCHAR(100),
    brand VARCHAR(100),
    unit VARCHAR(50) DEFAULT 'pcs',
    price DECIMAL(15,2) NOT NULL DEFAULT 0,
    cost_price DECIMAL(15,2) DEFAULT 0,
    tax_rate DECIMAL(5,2) DEFAULT 11.00,
    is_prescription BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, sku)
);

-- Inventory stock tracking
CREATE TABLE inventory_stock (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    location_id UUID REFERENCES locations(id),
    quantity INTEGER NOT NULL DEFAULT 0,
    reserved_quantity INTEGER NOT NULL DEFAULT 0,
    available_quantity INTEGER GENERATED ALWAYS AS (quantity - reserved_quantity) STORED,
    reorder_level INTEGER DEFAULT 10,
    max_stock_level INTEGER DEFAULT 1000,
    cost_price DECIMAL(15,2) DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, product_id, location_id)
);
```

### Transactions & Sales
```sql
-- Transactions table
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    transaction_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id UUID REFERENCES customers(id),
    cashier_id UUID REFERENCES users(id),
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
    discount_amount DECIMAL(15,2) DEFAULT 0,
    tax_amount DECIMAL(15,2) DEFAULT 0,
    total_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    payment_method VARCHAR(50) DEFAULT 'cash',
    payment_status VARCHAR(20) DEFAULT 'completed',
    status VARCHAR(20) DEFAULT 'completed',
    notes TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transaction items
CREATE TABLE transaction_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    product_name VARCHAR(255) NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(15,2) NOT NULL,
    discount_amount DECIMAL(15,2) DEFAULT 0,
    tax_rate DECIMAL(5,2) DEFAULT 11.00,
    tax_amount DECIMAL(15,2) DEFAULT 0,
    total_price DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Module-Specific Tables

### Finance Module
```sql
-- Chart of accounts
CREATE TABLE chart_of_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    account_code VARCHAR(20) NOT NULL,
    account_name VARCHAR(255) NOT NULL,
    account_type VARCHAR(50) NOT NULL,
    parent_account_id UUID REFERENCES chart_of_accounts(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, account_code)
);

-- General ledger entries
CREATE TABLE ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    entry_number VARCHAR(50) NOT NULL,
    entry_date DATE NOT NULL,
    account_id UUID NOT NULL REFERENCES chart_of_accounts(id),
    debit_amount DECIMAL(15,2) DEFAULT 0,
    credit_amount DECIMAL(15,2) DEFAULT 0,
    description TEXT,
    reference_type VARCHAR(50),
    reference_id UUID,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, entry_number)
);
```

### Customer Module
```sql
-- Customers
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    customer_number VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    gender VARCHAR(10),
    phone VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    insurance_provider VARCHAR(100),
    insurance_number VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Prescriptions
CREATE TABLE prescriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    prescription_number VARCHAR(50) UNIQUE NOT NULL,
    doctor_id UUID REFERENCES users(id),
    product_id UUID REFERENCES products(id),
    medication VARCHAR(255) NOT NULL,
    dosage VARCHAR(100),
    frequency VARCHAR(100),
    quantity INTEGER NOT NULL,
    refills_remaining INTEGER DEFAULT 0,
    prescribed_date DATE NOT NULL,
    expiry_date DATE,
    status VARCHAR(20) DEFAULT 'active',
    instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Loyalty accounts
CREATE TABLE loyalty_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID UNIQUE NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    membership_number VARCHAR(20) UNIQUE NOT NULL,
    tier VARCHAR(20) DEFAULT 'bronze',
    total_points INTEGER DEFAULT 0,
    available_points INTEGER DEFAULT 0,
    lifetime_points INTEGER DEFAULT 0,
    lifetime_spend DECIMAL(15,2) DEFAULT 0,
    join_date DATE DEFAULT CURRENT_DATE,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);
```

## Indexes & Performance

### Primary Indexes
```sql
-- Performance-critical indexes
CREATE INDEX idx_users_tenant_email ON users(tenant_id, email);
CREATE INDEX idx_users_active ON users(is_active) WHERE is_active = true;

CREATE INDEX idx_products_tenant_category ON products(tenant_id, category);
CREATE INDEX idx_products_tenant_active ON products(tenant_id, is_active) WHERE is_active = true;
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_barcode ON products(barcode) WHERE barcode IS NOT NULL;

CREATE INDEX idx_transactions_tenant_date ON transactions(tenant_id, transaction_date);
CREATE INDEX idx_transactions_customer ON transactions(customer_id);
CREATE INDEX idx_transactions_cashier ON transactions(cashier_id);
CREATE INDEX idx_transactions_status ON transactions(status);

CREATE INDEX idx_inventory_stock_tenant_product ON inventory_stock(tenant_id, product_id);
CREATE INDEX idx_inventory_stock_low_stock ON inventory_stock(tenant_id) 
    WHERE available_quantity <= reorder_level;

CREATE INDEX idx_customers_tenant_name ON customers(tenant_id, last_name, first_name);
CREATE INDEX idx_customers_phone ON customers(phone) WHERE phone IS NOT NULL;

CREATE INDEX idx_prescriptions_customer_status ON prescriptions(customer_id, status);
CREATE INDEX idx_prescriptions_expiry ON prescriptions(expiry_date) WHERE status = 'active';
```

## Query Patterns

### Common Query Patterns
```sql
-- 1. Daily sales summary
SELECT 
    DATE(created_at) as sale_date,
    COUNT(*) as transaction_count,
    SUM(total_amount) as total_sales,
    AVG(total_amount) as average_transaction
FROM transactions 
WHERE tenant_id = $1 
    AND status = 'completed'
    AND created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE(created_at)
ORDER BY sale_date DESC;

-- 2. Low stock products
SELECT 
    p.name,
    p.sku,
    s.available_quantity,
    s.reorder_level,
    (s.reorder_level - s.available_quantity) as shortage
FROM products p
JOIN inventory_stock s ON p.id = s.product_id
WHERE p.tenant_id = $1
    AND p.is_active = true
    AND s.available_quantity <= s.reorder_level
ORDER BY shortage DESC;

-- 3. Customer purchase history
SELECT 
    t.transaction_date,
    t.transaction_number,
    t.total_amount,
    STRING_AGG(ti.product_name, ', ') as products
FROM transactions t
JOIN transaction_items ti ON t.id = ti.transaction_id
WHERE t.customer_id = $1
    AND t.status = 'completed'
GROUP BY t.id, t.transaction_date, t.transaction_number, t.total_amount
ORDER BY t.transaction_date DESC
LIMIT 20;

-- 4. Monthly revenue by category
SELECT 
    p.category,
    DATE_TRUNC('month', t.created_at) as month,
    SUM(ti.total_price) as category_revenue,
    COUNT(DISTINCT t.id) as transaction_count
FROM transactions t
JOIN transaction_items ti ON t.id = ti.transaction_id
JOIN products p ON ti.product_id = p.id
WHERE t.tenant_id = $1
    AND t.status = 'completed'
    AND t.created_at >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY p.category, DATE_TRUNC('month', t.created_at)
ORDER BY month DESC, category_revenue DESC;

-- 5. Inventory valuation
SELECT 
    p.category,
    SUM(s.quantity) as total_quantity,
    SUM(s.quantity * s.cost_price) as category_value,
    AVG(s.cost_price) as avg_cost_price
FROM products p
JOIN inventory_stock s ON p.id = s.product_id
WHERE p.tenant_id = $1 AND p.is_active = true
GROUP BY p.category
ORDER BY category_value DESC;
```

## Data Migration

### Sequelize Migration Example
```javascript
// Migration: Add product batches table
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('product_batches', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      tenant_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'tenants',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      product_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'products',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      batch_number: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      expiry_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      quantity: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      cost_price: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });

    await queryInterface.addIndex('product_batches', 
      ['tenant_id', 'product_id', 'batch_number'], {
      unique: true,
      name: 'uk_product_batches_tenant_product_batch'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('product_batches');
  }
};
```

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Database Status**: ✅ Production Ready

This database documentation provides comprehensive coverage of the FARMANESIA-EVO data architecture, optimized for multi-tenant operations with robust performance and scalability features.
