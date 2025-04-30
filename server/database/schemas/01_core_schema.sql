-- Schema dasar untuk aplikasi Farmanesia EVO
-- Core tables yang dibutuhkan oleh modul lain

-- Tabel Pengguna
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  role ENUM('admin', 'manager', 'cashier', 'pharmacist', 'staff') NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  branch_id VARCHAR(36) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Cabang
CREATE TABLE IF NOT EXISTS branches (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  address TEXT NULL,
  phone VARCHAR(20) NULL,
  email VARCHAR(100) NULL,
  is_head_office BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Kategori Produk
CREATE TABLE IF NOT EXISTS product_categories (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT NULL,
  parent_id VARCHAR(36) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (parent_id) REFERENCES product_categories(id) ON DELETE SET NULL
);

-- Tabel Brand/Merek
CREATE TABLE IF NOT EXISTS brands (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  manufacturer VARCHAR(100) NULL,
  description TEXT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Produk
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  sku VARCHAR(50) NOT NULL UNIQUE,
  description TEXT NULL,
  category_id VARCHAR(36) NULL,
  brand_id VARCHAR(36) NULL,
  unit_measure VARCHAR(20) NOT NULL,
  purchase_price DECIMAL(15, 2) NOT NULL DEFAULT 0,
  selling_price DECIMAL(15, 2) NOT NULL DEFAULT 0,
  suggested_selling_price DECIMAL(15, 2) NULL,
  reorder_level INT NOT NULL DEFAULT 10,
  is_prescription BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_sku (sku),
  INDEX idx_name (name),
  INDEX idx_category (category_id),
  INDEX idx_brand (brand_id),
  
  FOREIGN KEY (category_id) REFERENCES product_categories(id) ON DELETE SET NULL,
  FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE SET NULL
);

-- Tabel Supplier
CREATE TABLE IF NOT EXISTS suppliers (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  contact_person VARCHAR(100) NULL,
  phone VARCHAR(20) NULL,
  email VARCHAR(100) NULL,
  address TEXT NULL,
  tax_id VARCHAR(50) NULL,
  payment_terms VARCHAR(100) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Purchase Order
CREATE TABLE IF NOT EXISTS purchase_orders (
  id VARCHAR(36) PRIMARY KEY,
  po_number VARCHAR(50) NOT NULL UNIQUE,
  supplier_id VARCHAR(36) NOT NULL,
  supplier_name VARCHAR(100) NOT NULL,
  order_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expected_delivery_date TIMESTAMP NULL,
  status ENUM('draft', 'pending', 'approved', 'ordered', 'received', 'cancelled') NOT NULL DEFAULT 'draft',
  subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0,
  tax DECIMAL(15, 2) NOT NULL DEFAULT 0,
  discount DECIMAL(15, 2) NOT NULL DEFAULT 0,
  total DECIMAL(15, 2) NOT NULL DEFAULT 0,
  notes TEXT NULL,
  approved_by VARCHAR(36) NULL,
  approved_at TIMESTAMP NULL,
  created_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  term VARCHAR(100) NULL,
  branch_id VARCHAR(36) NULL,
  
  INDEX idx_po_number (po_number),
  INDEX idx_supplier_id (supplier_id),
  INDEX idx_status (status),
  INDEX idx_order_date (order_date),
  INDEX idx_branch_id (branch_id),
  
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
);

-- Tabel Purchase Order Items
CREATE TABLE IF NOT EXISTS purchase_order_items (
  id VARCHAR(36) PRIMARY KEY,
  purchase_order_id VARCHAR(36) NOT NULL,
  product_id VARCHAR(36) NOT NULL,
  product_name VARCHAR(100) NOT NULL,
  product_sku VARCHAR(50) NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(15, 2) NOT NULL,
  subtotal DECIMAL(15, 2) NOT NULL,
  tax DECIMAL(15, 2) NULL DEFAULT 0,
  discount DECIMAL(15, 2) NULL DEFAULT 0,
  total DECIMAL(15, 2) NOT NULL,
  
  INDEX idx_purchase_order_id (purchase_order_id),
  INDEX idx_product_id (product_id),
  
  FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Tabel Finance Invoices
CREATE TABLE IF NOT EXISTS finance_invoices (
  id VARCHAR(36) PRIMARY KEY,
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  reference_id VARCHAR(36) NOT NULL,
  reference_type VARCHAR(50) NOT NULL,
  invoice_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  due_date TIMESTAMP NULL,
  supplier_id VARCHAR(36) NULL,
  supplier_name VARCHAR(100) NULL,
  customer_id VARCHAR(36) NULL,
  customer_name VARCHAR(100) NULL,
  amount DECIMAL(15, 2) NOT NULL,
  tax DECIMAL(15, 2) NOT NULL DEFAULT 0,
  discount DECIMAL(15, 2) NOT NULL DEFAULT 0,
  total DECIMAL(15, 2) NOT NULL,
  status ENUM('pending', 'partial', 'paid', 'overdue', 'cancelled') NOT NULL DEFAULT 'pending',
  payment_method VARCHAR(50) NULL,
  payment_reference VARCHAR(100) NULL,
  payment_date TIMESTAMP NULL,
  notes TEXT NULL,
  created_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  branch_id VARCHAR(36) NULL,
  
  INDEX idx_invoice_number (invoice_number),
  INDEX idx_reference_id (reference_id),
  INDEX idx_reference_type (reference_type),
  INDEX idx_supplier_id (supplier_id),
  INDEX idx_customer_id (customer_id),
  INDEX idx_status (status),
  INDEX idx_branch_id (branch_id),
  
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
);

-- Tabel System Audit Logs
CREATE TABLE IF NOT EXISTS system_audit_logs (
  id VARCHAR(36) PRIMARY KEY,
  timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  user_id VARCHAR(36) NOT NULL,
  username VARCHAR(100) NOT NULL,
  action VARCHAR(50) NOT NULL,
  entity VARCHAR(50) NOT NULL,
  entity_id VARCHAR(36) NOT NULL,
  details TEXT NOT NULL,
  metadata JSON NULL,
  ip_address VARCHAR(50) NULL,
  branch_id VARCHAR(36) NULL,
  
  INDEX idx_entity_id (entity_id),
  INDEX idx_action (action),
  INDEX idx_timestamp (timestamp),
  INDEX idx_user_id (user_id),
  
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
);
