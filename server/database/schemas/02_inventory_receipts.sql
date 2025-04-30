-- Skema untuk modul penerimaan barang (Inventory Receipt)
-- Farmanesia EVO - Schema Version 1.0

-- Tabel utama penerimaan barang
CREATE TABLE IF NOT EXISTS inventory_goods_receipts (
  id VARCHAR(36) PRIMARY KEY,
  receipt_number VARCHAR(50) NOT NULL UNIQUE,
  purchase_order_id VARCHAR(36) NULL,
  supplier_id VARCHAR(36) NOT NULL,
  supplier_name VARCHAR(100) NOT NULL,
  invoice_number VARCHAR(50) NULL,
  receipt_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  due_date TIMESTAMP NULL,
  notes TEXT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'draft', -- draft, pending, approved, rejected, complete
  subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0,
  tax DECIMAL(15, 2) NOT NULL DEFAULT 0,
  discount DECIMAL(15, 2) NOT NULL DEFAULT 0,
  total DECIMAL(15, 2) NOT NULL DEFAULT 0,
  approved_by VARCHAR(36) NULL,
  approved_at TIMESTAMP NULL,
  created_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finance_status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, partial, paid, overdue, cancelled
  payment_method VARCHAR(50) NULL,
  payment_reference VARCHAR(100) NULL,
  payment_date TIMESTAMP NULL,
  branch_id VARCHAR(36) NULL,
  branch_name VARCHAR(100) NULL,
  
  -- Indeks untuk pencarian dan relasi
  INDEX idx_receipt_number (receipt_number),
  INDEX idx_purchase_order_id (purchase_order_id),
  INDEX idx_supplier_id (supplier_id),
  INDEX idx_status (status),
  INDEX idx_finance_status (finance_status),
  INDEX idx_created_at (created_at),
  INDEX idx_branch_id (branch_id)
);

-- Tabel detail item penerimaan barang
CREATE TABLE IF NOT EXISTS inventory_receipt_items (
  id VARCHAR(36) PRIMARY KEY,
  receipt_id VARCHAR(36) NOT NULL,
  product_id VARCHAR(36) NOT NULL,
  product_name VARCHAR(100) NOT NULL,
  product_sku VARCHAR(50) NULL,
  batch VARCHAR(50) NOT NULL,
  expiry_date DATE NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(15, 2) NOT NULL,
  subtotal DECIMAL(15, 2) NOT NULL,
  tax_percentage DECIMAL(5, 2) NULL,
  tax_amount DECIMAL(15, 2) NULL,
  discount_percentage DECIMAL(5, 2) NULL,
  discount_amount DECIMAL(15, 2) NULL,
  total DECIMAL(15, 2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  -- Indeks dan foreign key
  INDEX idx_receipt_id (receipt_id),
  INDEX idx_product_id (product_id),
  INDEX idx_batch (batch),
  INDEX idx_expiry_date (expiry_date),
  FOREIGN KEY (receipt_id) REFERENCES inventory_goods_receipts(id) ON DELETE CASCADE
);

-- Tabel pergerakan stok
CREATE TABLE IF NOT EXISTS inventory_stock_movements (
  id VARCHAR(36) PRIMARY KEY,
  product_id VARCHAR(36) NOT NULL,
  movement_type ENUM('in', 'out', 'adjustment') NOT NULL,
  quantity INT NOT NULL,
  balance INT NOT NULL,
  source_id VARCHAR(36) NOT NULL,
  source_type VARCHAR(50) NOT NULL, -- receipt, return, stocktake, sales, transfer
  reference_number VARCHAR(50) NOT NULL,
  notes TEXT NULL,
  batch VARCHAR(50) NULL,
  expiry_date DATE NULL,
  created_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  branch_id VARCHAR(36) NULL,
  
  -- Indeks untuk pencarian
  INDEX idx_product_id (product_id),
  INDEX idx_movement_type (movement_type),
  INDEX idx_source_id (source_id),
  INDEX idx_source_type (source_type),
  INDEX idx_batch (batch),
  INDEX idx_expiry_date (expiry_date),
  INDEX idx_created_at (created_at),
  INDEX idx_branch_id (branch_id)
);

-- Tabel stok batch produk
CREATE TABLE IF NOT EXISTS inventory_product_batches (
  id VARCHAR(36) PRIMARY KEY,
  product_id VARCHAR(36) NOT NULL,
  batch_number VARCHAR(50) NOT NULL,
  expiry_date DATE NOT NULL,
  initial_quantity INT NOT NULL,
  current_quantity INT NOT NULL,
  unit_price DECIMAL(15, 2) NOT NULL,
  location VARCHAR(50) NULL,
  receipt_id VARCHAR(36) NOT NULL,
  receipt_date TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  branch_id VARCHAR(36) NULL,
  
  -- Indeks untuk pencarian
  UNIQUE INDEX idx_product_batch (product_id, batch_number, branch_id),
  INDEX idx_product_id (product_id),
  INDEX idx_expiry_date (expiry_date),
  INDEX idx_batch_number (batch_number),
  INDEX idx_branch_id (branch_id)
);

-- Tabel audit log untuk penerimaan barang
CREATE TABLE IF NOT EXISTS inventory_receipt_audit_logs (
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
  
  -- Indeks untuk pencarian
  INDEX idx_entity_id (entity_id),
  INDEX idx_action (action),
  INDEX idx_timestamp (timestamp),
  INDEX idx_user_id (user_id)
);
