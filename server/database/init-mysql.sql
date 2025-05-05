-- Create databases for approvals and billing modules
CREATE DATABASE IF NOT EXISTS farmanesia_approvals;
CREATE DATABASE IF NOT EXISTS farmanesia_billing;

-- Use approvals database
USE farmanesia_approvals;

-- Create tables for approvals
CREATE TABLE IF NOT EXISTS approval_types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS approvals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  type_id INT NOT NULL,
  request_id VARCHAR(100) NOT NULL,
  requester_id VARCHAR(100) NOT NULL,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  request_data JSON,
  response_data JSON,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (type_id) REFERENCES approval_types(id)
);

CREATE TABLE IF NOT EXISTS approval_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  approval_id INT NOT NULL,
  actor_id VARCHAR(100) NOT NULL,
  action ENUM('created', 'updated', 'approved', 'rejected') NOT NULL,
  details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (approval_id) REFERENCES approvals(id)
);

-- Insert default approval types
INSERT INTO approval_types (name, description) VALUES
('purchase_order', 'Purchase order approval'),
('price_change', 'Product price change approval'),
('inventory_adjustment', 'Inventory quantity adjustment approval'),
('refund', 'Refund transaction approval'),
('credit_limit', 'Customer credit limit approval');

-- Use billing database
USE farmanesia_billing;

-- Create tables for billing
CREATE TABLE IF NOT EXISTS invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  invoice_number VARCHAR(100) UNIQUE NOT NULL,
  customer_id VARCHAR(100),
  amount DECIMAL(15,2) NOT NULL,
  tax_amount DECIMAL(15,2) DEFAULT 0,
  discount_amount DECIMAL(15,2) DEFAULT 0,
  total_amount DECIMAL(15,2) NOT NULL,
  status ENUM('draft', 'sent', 'paid', 'overdue', 'canceled') DEFAULT 'draft',
  due_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL,
  description VARCHAR(255) NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(15,2) NOT NULL,
  tax_rate DECIMAL(5,2) DEFAULT 0,
  discount_rate DECIMAL(5,2) DEFAULT 0,
  total_price DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  invoice_id INT,
  payment_number VARCHAR(100) UNIQUE NOT NULL,
  payment_method VARCHAR(100) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  payment_date DATE NOT NULL,
  status ENUM('completed', 'pending', 'failed', 'refunded') DEFAULT 'completed',
  transaction_id VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id)
);

-- Create schedules database objects
CREATE DATABASE IF NOT EXISTS schedules;
USE schedules;

CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  role ENUM('PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF') NOT NULL,
  email VARCHAR(100),
  phone VARCHAR(20) NOT NULL,
  address TEXT,
  user_id INT,
  status ENUM('active', 'inactive', 'on_leave') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_employees_tenant_id (tenant_id),
  INDEX idx_employees_role (role),
  INDEX idx_employees_status (status)
);

CREATE TABLE IF NOT EXISTS employee_schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  date DATE NOT NULL,
  shift ENUM('Pagi', 'Siang', 'Malam', 'Libur') NOT NULL,
  start_time TIME,
  end_time TIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unq_employee_date (employee_id, date),
  INDEX idx_employee_schedules_date (date),
  CONSTRAINT fk_employee_schedules_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  duration INT NOT NULL DEFAULT 30,
  price DECIMAL(15, 2),
  required_role ENUM('PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF', 'ANY') DEFAULT 'ANY',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_services_tenant_id (tenant_id),
  INDEX idx_services_required_role (required_role)
);

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  customer_id INT NOT NULL,
  employee_id INT NOT NULL,
  service_id INT NOT NULL,
  scheduled_date DATETIME NOT NULL,
  duration INT NOT NULL DEFAULT 30,
  status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
  notes TEXT,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_appointments_tenant_id (tenant_id),
  INDEX idx_appointments_customer_id (customer_id),
  INDEX idx_appointments_employee_id (employee_id),
  INDEX idx_appointments_service_id (service_id),
  INDEX idx_appointments_scheduled_date (scheduled_date),
  INDEX idx_appointments_status (status),
  CONSTRAINT fk_appointments_employee FOREIGN KEY (employee_id) REFERENCES employees(id),
  CONSTRAINT fk_appointments_service FOREIGN KEY (service_id) REFERENCES services(id)
);

CREATE TABLE IF NOT EXISTS schedule_exchanges (
  id INT AUTO_INCREMENT PRIMARY KEY,
  requester_id INT NOT NULL,
  requested_id INT NOT NULL,
  requester_schedule_id INT NOT NULL,
  requested_schedule_id INT NOT NULL,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  reason TEXT,
  response_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_schedule_exchanges_requester_id (requester_id),
  INDEX idx_schedule_exchanges_requested_id (requested_id),
  INDEX idx_schedule_exchanges_status (status),
  CONSTRAINT fk_schedule_exchanges_requester FOREIGN KEY (requester_id) REFERENCES employees(id),
  CONSTRAINT fk_schedule_exchanges_requested FOREIGN KEY (requested_id) REFERENCES employees(id),
  CONSTRAINT fk_schedule_exchanges_requester_schedule FOREIGN KEY (requester_schedule_id) REFERENCES employee_schedules(id),
  CONSTRAINT fk_schedule_exchanges_requested_schedule FOREIGN KEY (requested_schedule_id) REFERENCES employee_schedules(id)
);

-- Create customers database objects
CREATE DATABASE IF NOT EXISTS customers;
USE customers;

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  phone VARCHAR(20) NOT NULL,
  address TEXT,
  birth_date DATE,
  gender ENUM('male', 'female', 'other'),
  notes TEXT,
  credit_limit DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_customers_tenant_id (tenant_id),
  INDEX idx_customers_name (name),
  INDEX idx_customers_phone (phone)
);

CREATE TABLE IF NOT EXISTS customer_notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  user_id INT NOT NULL,
  note TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_customer_notes_customer_id (customer_id),
  CONSTRAINT fk_customer_notes_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS segments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  criteria TEXT,
  auto_assign BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_segments_tenant_id (tenant_id)
);

CREATE TABLE IF NOT EXISTS customer_segments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  segment_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unq_customer_segment (customer_id, segment_id),
  INDEX idx_customer_segments_customer_id (customer_id),
  INDEX idx_customer_segments_segment_id (segment_id),
  CONSTRAINT fk_customer_segments_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  CONSTRAINT fk_customer_segments_segment FOREIGN KEY (segment_id) REFERENCES segments(id) ON DELETE CASCADE
);

-- Grant privileges
GRANT ALL PRIVILEGES ON farmanesia_approvals.* TO 'user'@'%';
GRANT ALL PRIVILEGES ON farmanesia_billing.* TO 'user'@'%';
GRANT ALL PRIVILEGES ON schedules.* TO 'user'@'%';
GRANT ALL PRIVILEGES ON customers.* TO 'user'@'%';
