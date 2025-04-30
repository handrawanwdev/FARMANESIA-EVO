-- View untuk modul penerimaan barang
-- Farmanesia EVO - Schema Version 1.0

-- View untuk rangkuman stok produk
CREATE OR REPLACE VIEW vw_inventory_product_stock_summary AS
SELECT 
  p.id AS product_id,
  p.name AS product_name,
  p.sku AS product_sku,
  COALESCE(SUM(pb.current_quantity), 0) AS total_stock,
  COALESCE(AVG(pb.unit_price), p.purchase_price) AS avg_unit_price,
  COALESCE(SUM(pb.current_quantity * pb.unit_price), 0) AS total_value,
  COUNT(DISTINCT pb.batch_number) AS batch_count,
  MIN(pb.expiry_date) AS nearest_expiry,
  p.category_id,
  p.brand_id,
  p.unit_measure,
  p.is_active,
  p.reorder_level,
  CASE WHEN COALESCE(SUM(pb.current_quantity), 0) <= p.reorder_level THEN TRUE ELSE FALSE END AS needs_reorder,
  pb.branch_id
FROM 
  products p
LEFT JOIN 
  inventory_product_batches pb ON p.id = pb.product_id
GROUP BY 
  p.id, p.name, p.sku, p.category_id, p.brand_id, p.unit_measure, 
  p.is_active, p.reorder_level, pb.branch_id;

-- View untuk daftar produk yang akan kedaluwarsa
CREATE OR REPLACE VIEW vw_inventory_expiring_products AS
SELECT 
  p.id AS product_id,
  p.name AS product_name,
  p.sku AS product_sku,
  pb.batch_number,
  pb.expiry_date,
  pb.current_quantity,
  pb.unit_price,
  pb.location,
  pb.receipt_id,
  DATEDIFF(pb.expiry_date, CURDATE()) AS days_to_expiry,
  pb.branch_id,
  b.name AS branch_name
FROM 
  inventory_product_batches pb
JOIN 
  products p ON pb.product_id = p.id
LEFT JOIN
  branches b ON pb.branch_id = b.id
WHERE 
  pb.current_quantity > 0
  AND pb.expiry_date IS NOT NULL
  AND pb.expiry_date > CURDATE()
  AND DATEDIFF(pb.expiry_date, CURDATE()) <= 180 -- Produk yang akan kedaluwarsa dalam 180 hari
ORDER BY 
  pb.expiry_date ASC;
