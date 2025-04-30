-- Skema untuk modul pengembalian barang (Inventory Return)
-- Farmanesia EVO - Schema Version 1.0

-- Tabel utama pengembalian barang
CREATE TABLE IF NOT EXISTS inventory_goods_returns (
  id VARCHAR(36) PRIMARY KEY,
  return_number VARCHAR(50) NOT NULL UNIQUE,
  receipt_id VARCHAR(36) NULL,
  supplier_id VARCHAR(36) NOT NULL,
  supplier_name VARCHAR(100) NOT NULL,
  return_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(20) NOT NULL DEFAULT 'draft', -- draft, pending, approved, rejected, complete
  subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0,
  tax DECIMAL(15, 2) NOT NULL DEFAULT 0,
  total DECIMAL(15, 2) NOT NULL DEFAULT 0,
  reason TEXT NULL,
  notes TEXT NULL,
  approved_by VARCHAR(36) NULL,
  approved_at TIMESTAMP NULL,
  created_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  branch_id VARCHAR(36) NULL,
  branch_name VARCHAR(100) NULL,
  
  -- Indeks untuk pencarian dan relasi
  INDEX idx_return_number (return_number),
  INDEX idx_receipt_id (receipt_id),
  INDEX idx_supplier_id (supplier_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_branch_id (branch_id),
  
  -- Foreign keys
  FOREIGN KEY (receipt_id) REFERENCES inventory_goods_receipts(id) ON DELETE SET NULL,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
);

-- Tabel detail item pengembalian barang
CREATE TABLE IF NOT EXISTS inventory_return_items (
  id VARCHAR(36) PRIMARY KEY,
  return_id VARCHAR(36) NOT NULL,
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
  total DECIMAL(15, 2) NOT NULL,
  reason VARCHAR(100) NULL,
  receipt_item_id VARCHAR(36) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  -- Indeks dan foreign key
  INDEX idx_return_id (return_id),
  INDEX idx_product_id (product_id),
  INDEX idx_batch (batch),
  INDEX idx_receipt_item_id (receipt_item_id),
  
  FOREIGN KEY (return_id) REFERENCES inventory_goods_returns(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (receipt_item_id) REFERENCES inventory_receipt_items(id) ON DELETE SET NULL
);

-- Tabel audit log untuk pengembalian barang
CREATE TABLE IF NOT EXISTS inventory_return_audit_logs (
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
  INDEX idx_user_id (user_id),
  
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
);

-- View untuk ringkasan retur per supplier
CREATE OR REPLACE VIEW vw_inventory_supplier_return_summary AS
SELECT 
  s.id AS supplier_id,
  s.name AS supplier_name,
  COUNT(r.id) AS total_returns,
  SUM(r.total) AS total_amount,
  MAX(r.return_date) AS last_return_date,
  SUM(CASE WHEN r.status = 'complete' THEN 1 ELSE 0 END) AS completed_returns,
  SUM(CASE WHEN r.status = 'pending' THEN 1 ELSE 0 END) AS pending_returns,
  SUM(CASE WHEN r.status = 'draft' THEN 1 ELSE 0 END) AS draft_returns
FROM 
  suppliers s
LEFT JOIN 
  inventory_goods_returns r ON s.id = r.supplier_id
GROUP BY 
  s.id, s.name;
