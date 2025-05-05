-- Schema definition for CUSTOMERS service
-- Created: 2025-05-05

-- Create schema if not exists
CREATE SCHEMA IF NOT EXISTS customers;

-- Set search path
SET search_path TO customers, public;

-- Customers table
CREATE TABLE IF NOT EXISTS customers.customers (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20) NOT NULL,
    address TEXT,
    birth_date DATE,
    gender VARCHAR(10),
    notes TEXT,
    credit_limit DECIMAL(15, 2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index on customers table
CREATE INDEX IF NOT EXISTS idx_customers_tenant_id ON customers.customers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_customers_name ON customers.customers(name);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers.customers(phone);

-- Customer notes table
CREATE TABLE IF NOT EXISTS customers.customer_notes (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers.customers(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL,
    note TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index on customer_notes table
CREATE INDEX IF NOT EXISTS idx_customer_notes_customer_id ON customers.customer_notes(customer_id);

-- Segments table
CREATE TABLE IF NOT EXISTS customers.segments (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    criteria TEXT,
    auto_assign BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index on segments table
CREATE INDEX IF NOT EXISTS idx_segments_tenant_id ON customers.segments(tenant_id);

-- Customer segments (junction table)
CREATE TABLE IF NOT EXISTS customers.customer_segments (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers.customers(id) ON DELETE CASCADE,
    segment_id INTEGER NOT NULL REFERENCES customers.segments(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(customer_id, segment_id)
);

-- Index on customer_segments table
CREATE INDEX IF NOT EXISTS idx_customer_segments_customer_id ON customers.customer_segments(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_segments_segment_id ON customers.customer_segments(segment_id);

-- Insert sample data
INSERT INTO customers.segments (tenant_id, name, description, criteria, auto_assign)
VALUES 
    (1, 'VIP', 'Pelanggan dengan total transaksi di atas Rp 1.500.000', 'total_spent > 1500000', true),
    (1, 'Reguler', 'Pelanggan yang melakukan transaksi rutin', 'total_transactions > 0', true),
    (1, 'Program Khusus', 'Pelanggan yang ikut program kesehatan khusus', 'enrolled_in_special_program = true', false),
    (1, 'Baru', 'Pelanggan yang baru bergabung dalam 30 hari terakhir', 'created_at > current_date - interval \'30 day\'', true),
    (1, 'Tidak Aktif', 'Pelanggan yang tidak bertransaksi dalam 90 hari terakhir', 'last_transaction < current_date - interval \'90 day\'', true)
ON CONFLICT (id) DO NOTHING;

-- Insert sample customers
INSERT INTO customers.customers (tenant_id, name, email, phone, address, gender, credit_limit)
VALUES 
    (1, 'Budi Santoso', 'budi.santoso@example.com', '081234567890', 'Jl. Sudirman No. 123, Jakarta', 'male', 2500000),
    (1, 'Siti Rahayu', 'siti.rahayu@example.com', '081234567891', 'Jl. Thamrin No. 45, Jakarta', 'female', 1000000),
    (1, 'Ahmad Hidayat', 'ahmad.hidayat@example.com', '081234567892', 'Jl. Gatot Subroto No. 67, Jakarta', 'male', 3000000),
    (1, 'Rina Wijaya', 'rina.wijaya@example.com', '081234567893', 'Jl. Asia Afrika No. 89, Bandung', 'female', 750000),
    (1, 'Doni Kurniawan', 'doni.kurniawan@example.com', '081234567894', 'Jl. Diponegoro No. 32, Surabaya', 'male', 1500000)
ON CONFLICT (id) DO NOTHING;

-- Add customers to segments
INSERT INTO customers.customer_segments (customer_id, segment_id)
VALUES 
    (1, 1), -- Budi VIP
    (1, 2), -- Budi Reguler
    (2, 2), -- Siti Reguler
    (3, 1), -- Ahmad VIP
    (3, 3), -- Ahmad Program Khusus
    (4, 2), -- Rina Reguler
    (5, 1)  -- Doni VIP
ON CONFLICT (customer_id, segment_id) DO NOTHING;
