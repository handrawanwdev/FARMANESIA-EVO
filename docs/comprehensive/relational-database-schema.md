# FARMANESIA-EVO Relational Database Schema (RDS)

This document details the complete Relational Database Schema for the FARMANESIA-EVO system, showing table structures, columns, data types, and relationships.

## Database Systems

FARMANESIA-EVO uses two primary database systems:

1. **PostgreSQL** - Main database for most services (inventory, POS, purchasing, customers, etc.)
2. **MySQL** - Used specifically for approvals and billing services

## Table Definitions

### Core Tables

#### tenants

```sql
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  logo TEXT,
  address TEXT,
  phone VARCHAR(50),
  email VARCHAR(255),
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenants_slug ON tenants(slug);
```

#### users

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  role VARCHAR(50) NOT NULL,
  tenant_id UUID NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_role ON users(role);
```

#### branches

```sql
CREATE TABLE branches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  address TEXT,
  phone VARCHAR(50),
  is_active BOOLEAN DEFAULT TRUE,
  tenant_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE INDEX idx_branches_tenant ON branches(tenant_id);
```

#### settings

```sql
CREATE TABLE settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key VARCHAR(255) NOT NULL,
  value TEXT,
  description TEXT,
  tenant_id UUID NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  UNIQUE (key, tenant_id)
);

CREATE INDEX idx_settings_tenant_key ON settings(tenant_id, key);
```

### Inventory Module Tables

#### categories

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  tenant_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  UNIQUE (name, tenant_id)
);

CREATE INDEX idx_categories_tenant ON categories(tenant_id);
```

#### products

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(15, 2) NOT NULL,
  cost_price DECIMAL(15, 2) NOT NULL,
  barcode VARCHAR(100),
  category UUID,
  stock INTEGER DEFAULT 0,
  min_stock INTEGER DEFAULT 10,
  is_active BOOLEAN DEFAULT TRUE,
  tenant_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  FOREIGN KEY (category) REFERENCES categories(id)
);

CREATE INDEX idx_products_tenant ON products(tenant_id);
CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_products_category ON products(category);
```

#### inventory

```sql
CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL,
  batch VARCHAR(100),
  expiry_date DATE,
  location VARCHAR(100),
  stock INTEGER NOT NULL DEFAULT 0,
  min_stock INTEGER,
  tenant_id UUID NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE INDEX idx_inventory_product ON inventory(product_id);
CREATE INDEX idx_inventory_tenant ON inventory(tenant_id);
CREATE INDEX idx_inventory_expiry ON inventory(expiry_date);
```

#### stock_movements

```sql
CREATE TABLE stock_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL,
  quantity INTEGER NOT NULL,
  type VARCHAR(50) NOT NULL,
  reference VARCHAR(100),
  created_by UUID,
  note TEXT,
  tenant_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE INDEX idx_stock_movements_product ON stock_movements(product_id);
CREATE INDEX idx_stock_movements_tenant ON stock_movements(tenant_id);
CREATE INDEX idx_stock_movements_type ON stock_movements(type);
CREATE INDEX idx_stock_movements_created_at ON stock_movements(created_at);
```

### POS Module Tables

#### customers

```sql
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  email VARCHAR(255),
  address TEXT,
  tenant_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE INDEX idx_customers_tenant ON customers(tenant_id);
CREATE INDEX idx_customers_phone ON customers(phone);
```

#### transactions

```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID,
  cashier_id UUID NOT NULL,
  total DECIMAL(15, 2) NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  payment_details JSONB,
  receipt_number VARCHAR(100) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'completed',
  tenant_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (cashier_id) REFERENCES users(id),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE INDEX idx_transactions_tenant ON transactions(tenant_id);
CREATE INDEX idx_transactions_customer ON transactions(customer_id);
CREATE INDEX idx_transactions_cashier ON transactions(cashier_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_transactions_receipt ON transactions(receipt_number);
```

#### transaction_items

```sql
CREATE TABLE transaction_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transaction_id UUID NOT NULL,
  product_id UUID NOT NULL,
  quantity INTEGER NOT NULL,
  price DECIMAL(15, 2) NOT NULL,
  discount DECIMAL(15, 2) DEFAULT 0,
  FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE INDEX idx_transaction_items_transaction ON transaction_items(transaction_id);
CREATE INDEX idx_transaction_items_product ON transaction_items(product_id);
```

### Purchasing Module Tables

#### suppliers

```sql
CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  contact VARCHAR(100),
  email VARCHAR(255),
  address TEXT,
  phone VARCHAR(50),
  tenant_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE INDEX idx_suppliers_tenant ON suppliers(tenant_id);
```

#### purchases

```sql
CREATE TABLE purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id UUID NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'draft',
  total DECIMAL(15, 2) NOT NULL,
  approved_by UUID,
  purchase_number VARCHAR(100) NOT NULL,
  tenant_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
  FOREIGN KEY (approved_by) REFERENCES users(id),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE INDEX idx_purchases_tenant ON purchases(tenant_id);
CREATE INDEX idx_purchases_supplier ON purchases(supplier_id);
CREATE INDEX idx_purchases_status ON purchases(status);
CREATE INDEX idx_purchases_created_at ON purchases(created_at);
```

#### purchase_items

```sql
CREATE TABLE purchase_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  purchase_id UUID NOT NULL,
  product_id UUID NOT NULL,
  quantity INTEGER NOT NULL,
  price DECIMAL(15, 2) NOT NULL,
  FOREIGN KEY (purchase_id) REFERENCES purchases(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE INDEX idx_purchase_items_purchase ON purchase_items(purchase_id);
CREATE INDEX idx_purchase_items_product ON purchase_items(product_id);
```

### Finance Module Tables (MySQL)

#### bank_accounts

```sql
CREATE TABLE bank_accounts (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  account_number VARCHAR(100) NOT NULL,
  bank_name VARCHAR(255) NOT NULL,
  balance DECIMAL(15, 2) DEFAULT 0,
  tenant_id CHAR(36) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_bank_accounts_tenant (tenant_id)
);
```

#### expenses

```sql
CREATE TABLE expenses (
  id CHAR(36) PRIMARY KEY,
  category VARCHAR(100) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  date DATE NOT NULL,
  description TEXT,
  tenant_id CHAR(36) NOT NULL,
  created_by CHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_expenses_tenant (tenant_id),
  INDEX idx_expenses_date (date),
  INDEX idx_expenses_category (category)
);
```

#### revenues

```sql
CREATE TABLE revenues (
  id CHAR(36) PRIMARY KEY,
  source VARCHAR(100) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  date DATE NOT NULL,
  description TEXT,
  tenant_id CHAR(36) NOT NULL,
  recorded_by CHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_revenues_tenant (tenant_id),
  INDEX idx_revenues_date (date),
  INDEX idx_revenues_source (source)
);
```

#### payment_methods

```sql
CREATE TABLE payment_methods (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  type VARCHAR(50) NOT NULL,
  tenant_id CHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_payment_methods_tenant (tenant_id),
  UNIQUE INDEX idx_payment_methods_name_tenant (name, tenant_id)
);
```

### Billing Module Tables (MySQL)

#### invoices

```sql
CREATE TABLE invoices (
  id CHAR(36) PRIMARY KEY,
  transaction_id CHAR(36),
  amount DECIMAL(15, 2) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  due_date DATE NOT NULL,
  tenant_id CHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  paid_at TIMESTAMP NULL,
  INDEX idx_invoices_tenant (tenant_id),
  INDEX idx_invoices_transaction (transaction_id),
  INDEX idx_invoices_status (status),
  INDEX idx_invoices_due_date (due_date)
);
```

## Database Relationships

### One-to-Many Relationships

1. Tenant → Users (One tenant has many users)
2. Tenant → Products (One tenant has many products)
3. Tenant → Customers (One tenant has many customers)
4. Tenant → Transactions (One tenant has many transactions)
5. Tenant → Suppliers (One tenant has many suppliers)
6. Tenant → Purchases (One tenant has many purchases)
7. Product → Inventory (One product has many inventory records)
8. Product → StockMovements (One product has many stock movements)
9. User → StockMovements (One user creates many stock movements)
10. User → Transactions (One user processes many transactions as cashier)
11. Customer → Transactions (One customer makes many transactions)
12. Supplier → Purchases (One supplier provides many purchases)
13. Category → Products (One category contains many products)

### Many-to-Many Relationships (via Junction Tables)

1. Transaction ↔ Product (via transaction_items)
2. Purchase ↔ Product (via purchase_items)

## Database Schema Migration Strategy

FARMANESIA-EVO uses a combination of Sequelize and native SQL migrations for database schema management:

1. **Migration Files** - Located in `/database/migrations/` and `/migrations/`
2. **Versioned Approach** - Migrations are numbered sequentially (e.g., `20250501000001-create-partner-tables.js`)
3. **Migration Runner** - Custom migration script in `/database/migration-runner.ts` handles executing migrations in order
4. **Multi-DB Support** - Supports both PostgreSQL and MySQL migrations

## Database Connection Configuration

Database connection parameters are configured in `/config/database.ts` with environment-specific settings:

```typescript
// Example from database.ts
const databaseConfig = {
  development: {
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'farmanesia_dev',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    logging: false,
  },
  test: {
    // Test environment config
  },
  production: {
    // Production environment config
  },
};
```

## Multi-Tenant Data Isolation

The database schema implements multi-tenancy through the `tenant_id` foreign key pattern, where almost all tables include a tenant_id column that:

1. References the tenants table
2. Has an index for query optimization
3. Has a cascade delete constraint
4. Is used in all queries to isolate data between tenants
